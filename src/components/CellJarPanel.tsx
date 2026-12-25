import React, { useEffect, useRef } from 'react';
import { type BigNum } from '../utils/bignum';
import { type SingleCellUpgradeLevels } from '../utils/chapter2';
import { GRAPHICS_PRESET_MAP, type GraphicsQuality } from '../utils/graphics';
import { formatMatter, type NotationMode } from '../utils/notation';
import { CellCreatureAudio } from '../utils/sound';

interface CellJarPanelProps {
  singleCellOrganisms: BigNum;
  singleCellRatePerSec: BigNum;
  upgrades: SingleCellUpgradeLevels;
  notation: NotationMode;
  graphicsQuality: GraphicsQuality;
  isVisible?: boolean;
}

interface Bubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  wobble: number;
}

interface CompanionCell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  depth: number; // 0 = back, 1 = front
  hue: string;
}

interface GlassRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface SamplePoint {
  x: number;
  y: number;
  t: number;
}

const CANVAS_W = 228;
const CANVAS_H = 264;

// Outer & inner cylindrical glass geometry (single source of truth for rendering + physics + pointer clamping)
const JAR_CX = CANVAS_W / 2;
const OUTER_LEFT = 32;
const OUTER_RIGHT = CANVAS_W - 32;
const GLASS_WALL = 6;
const INNER_LEFT = OUTER_LEFT + GLASS_WALL;
const INNER_RIGHT = OUTER_RIGHT - GLASS_WALL;
const NECK_TOP_Y = 44;
const SHOULDER_Y = 66;
const BODY_TOP_Y = 92;
const LIQUID_BASE_Y = 104;
const BODY_BOTTOM_Y = 230;
const INNER_BOTTOM_Y = BODY_BOTTOM_Y - 10;
const NECK_HALF_W = 40;
const WAVE_NODES = 21;

export const CellJarPanel: React.FC<CellJarPanelProps> = React.memo(({
  singleCellOrganisms,
  singleCellRatePerSec,
  upgrades,
  notation,
  graphicsQuality,
  isVisible = true,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const graphicsRef = useRef<GraphicsQuality>(graphicsQuality);
  graphicsRef.current = graphicsQuality;
  const upgradesRef = useRef<SingleCellUpgradeLevels>(upgrades);
  upgradesRef.current = upgrades;
  const isVisiblePropRef = useRef<boolean>(isVisible);
  isVisiblePropRef.current = isVisible;
  const audioRef = useRef<CellCreatureAudio | null>(null);
  if (!audioRef.current) {
    audioRef.current = new CellCreatureAudio();
  }
  const idleTimerRef = useRef<number | null>(null);
  const isInViewportRef = useRef<boolean>(true);
  const isDocVisibleRef = useRef<boolean>(
    typeof document === 'undefined'
      ? true
      : document.visibilityState === 'visible'
  );
  const scheduleNoiseRef = useRef<() => void>(() => {});
  const clearNoiseTimerRef = useRef<() => void>(() => {});
  const syncLoopRef = useRef<() => void>(() => {});

  const cellRef = useRef({
    x: JAR_CX,
    y: (LIQUID_BASE_Y + INNER_BOTTOM_Y) / 2,
    vx: 1.15,
    vy: -0.45,
    r: 25,
    squashX: 1,
    squashY: 1,
    squashAngle: 0,
    wallFlatLeft: 0,
    wallFlatRight: 0,
    wallFlatTop: 0,
    wallFlatBottom: 0,
    dragging: false,
    hovered: false,
    pointerX: JAR_CX,
    pointerY: (LIQUID_BASE_Y + INNER_BOTTOM_Y) / 2,
    samples: [] as SamplePoint[],
    blinkTimer: 2.6,
    blinkAmount: 0,
    surprisedTimer: 0,
    happyBounce: 0,
    mouthOpen: 0,
    targetCenterTimer: 0,
    wanderX: JAR_CX,
    wanderY: (LIQUID_BASE_Y + INNER_BOTTOM_Y) / 2,
    pointerId: -1,
  });

  const jarShakeRef = useRef({
    angle: 0,
    vel: 0,
    ox: 0,
    oy: 0,
    tagAngle: 0,
    tagVel: 0,
  });

  const waveRef = useRef<{ h: number[]; v: number[] }>({
    h: new Array(WAVE_NODES).fill(0),
    v: new Array(WAVE_NODES).fill(0),
  });

  const bubblesRef = useRef<Bubble[]>([]);
  const companionsRef = useRef<CompanionCell[]>([]);
  const ripplesRef = useRef<GlassRipple[]>([]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.preload();

    const clearTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const isActuallyVisible = () =>
      isVisiblePropRef.current &&
      isInViewportRef.current &&
      isDocVisibleRef.current;

    const scheduleNextNoise = () => {
      clearTimer();
      if (!isActuallyVisible() || cellRef.current.dragging) return;
      const delayMs = 5000 + Math.random() * 5000;
      idleTimerRef.current = window.setTimeout(() => {
        idleTimerRef.current = null;
        if (!isActuallyVisible() || cellRef.current.dragging) return;
        let ended = false;
        const started = audio.playRandomNoise(() => {
          ended = true;
          if (isActuallyVisible() && !cellRef.current.dragging) {
            scheduleNextNoise();
          }
        });
        if (!started || ended) {
          scheduleNextNoise();
        }
      }, delayMs);
    };

    clearNoiseTimerRef.current = clearTimer;
    scheduleNoiseRef.current = scheduleNextNoise;

    const syncVisibility = () => {
      if (isActuallyVisible()) {
        if (idleTimerRef.current === null && !cellRef.current.dragging) {
          scheduleNextNoise();
        }
      } else {
        clearTimer();
        audio.stopAll();
        cellRef.current.dragging = false;
        cellRef.current.pointerId = -1;
      }
      syncLoopRef.current();
    };

    const handleDocVisibility = () => {
      isDocVisibleRef.current = document.visibilityState === 'visible';
      syncVisibility();
    };
    document.addEventListener('visibilitychange', handleDocVisibility);

    let observer: IntersectionObserver | null = null;
    if (sectionRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInViewportRef.current = entry ? entry.isIntersecting : true;
          syncVisibility();
        },
        { threshold: 0.05 }
      );
      observer.observe(sectionRef.current);
    }

    syncVisibility();

    return () => {
      clearTimer();
      audio.stopAll();
      document.removeEventListener('visibilitychange', handleDocVisibility);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      if (isVisible && isInViewportRef.current && isDocVisibleRef.current) {
        if (idleTimerRef.current === null && !cellRef.current.dragging) {
          scheduleNoiseRef.current();
        }
      } else {
        clearNoiseTimerRef.current();
        audio.stopAll();
        cellRef.current.dragging = false;
        cellRef.current.pointerId = -1;
      }
    }
    syncLoopRef.current();
  }, [isVisible]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    bubblesRef.current = Array.from({ length: 18 }, () => ({
      x: INNER_LEFT + 10 + Math.random() * (INNER_RIGHT - INNER_LEFT - 20),
      y: LIQUID_BASE_Y + 12 + Math.random() * (INNER_BOTTOM_Y - LIQUID_BASE_Y - 20),
      vx: 0,
      vy: 0.2 + Math.random() * 0.45,
      r: 1.1 + Math.random() * 2.9,
      alpha: 0.22 + Math.random() * 0.45,
      wobble: Math.random() * Math.PI * 2,
    }));

    // Pre-seeded deterministic natural river pebbles + moss mounds + cork pores
    const pebbles = [
      { x: 54, rx: 14, ry: 7.5, c1: '#595046', c2: '#2d261f' },
      { x: 76, rx: 11, ry: 6.5, c1: '#6a6258', c2: '#352f28' },
      { x: 96, rx: 15, ry: 7.8, c1: '#4d4740', c2: '#241f1a' },
      { x: 118, rx: 13, ry: 6.8, c1: '#706558', c2: '#362e26' },
      { x: 142, rx: 16, ry: 8.2, c1: '#564d43', c2: '#2a241d' },
      { x: 168, rx: 13, ry: 7.0, c1: '#63594f', c2: '#302922' },
    ];

    const corkPores = Array.from({ length: 28 }, (_, i) => ({
      x: -31 + ((i * 37) % 62),
      y: NECK_TOP_Y - 24 + ((i * 19) % 21),
      r: 0.7 + (i % 3) * 0.45,
      a: 0.16 + (i % 4) * 0.06,
    }));

    const organelles = [
      { angle: 0.2, dist: 0.5, size: 0.12, depth: -0.7, type: 'mito' as const },
      { angle: 1.5, dist: 0.44, size: 0.11, depth: 0.8, type: 'dot' as const },
      { angle: 2.6, dist: 0.54, size: 0.14, depth: 0.3, type: 'vacuole' as const },
      { angle: 3.9, dist: 0.48, size: 0.12, depth: -0.5, type: 'mito' as const },
      { angle: 5.1, dist: 0.42, size: 0.1, depth: 0.65, type: 'dot' as const },
      { angle: 5.8, dist: 0.56, size: 0.09, depth: -0.85, type: 'dot' as const },
    ];

    const fireflies = Array.from({ length: 10 }, (_, i) => ({
      x: INNER_LEFT + 14 + ((i * 43) % (INNER_RIGHT - INNER_LEFT - 28)),
      y: LIQUID_BASE_Y + 18 + ((i * 29) % (INNER_BOTTOM_Y - LIQUID_BASE_Y - 34)),
      phase: i * 1.37,
      speed: 0.55 + (i % 4) * 0.18,
      r: 1.2 + (i % 3) * 0.55,
    }));

    let lastMaxDpr = GRAPHICS_PRESET_MAP[graphicsRef.current].maxDpr;
    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, lastMaxDpr);
      canvas.width = Math.floor(CANVAS_W * dpr);
      canvas.height = Math.floor(CANVAS_H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const disturbWave = (worldX: number, strength: number) => {
      const frac = (worldX - INNER_LEFT) / (INNER_RIGHT - INNER_LEFT);
      const center = Math.max(0, Math.min(WAVE_NODES - 1, Math.round(frac * (WAVE_NODES - 1))));
      const wave = waveRef.current;
      for (let i = 0; i < WAVE_NODES; i++) {
        const d = Math.abs(i - center);
        if (d < 5) {
          const w = Math.cos((d / 5) * Math.PI * 0.5);
          wave.v[i] += strength * w;
        }
      }
    };

    const spawnBubbles = (x: number, y: number, count: number, burstSpeed = 0.7) => {
      for (let i = 0; i < count; i++) {
        if (bubblesRef.current.length > 42) break;
        bubblesRef.current.push({
          x: Math.max(INNER_LEFT + 8, Math.min(INNER_RIGHT - 8, x + (Math.random() - 0.5) * 18)),
          y: Math.max(LIQUID_BASE_Y + 8, Math.min(INNER_BOTTOM_Y - 6, y + (Math.random() - 0.5) * 16)),
          vx: (Math.random() - 0.5) * burstSpeed * 1.4,
          vy: 0.45 + Math.random() * burstSpeed,
          r: 1.0 + Math.random() * 2.6,
          alpha: 0.78,
          wobble: Math.random() * Math.PI * 2,
        });
      }
    };

    const syncCompanions = (soManyLv: number) => {
      const targetCount = Math.min(8, Math.floor(soManyLv / 6));
      const comps = companionsRef.current;
      const palette = ['#bef264', '#86efac', '#6ee7b7', '#d9f99d'];
      while (comps.length < targetCount) {
        comps.push({
          x: JAR_CX + (Math.random() - 0.5) * 70,
          y: LIQUID_BASE_Y + 34 + Math.random() * (INNER_BOTTOM_Y - LIQUID_BASE_Y - 60),
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.6,
          r: 4.5 + Math.random() * 3.8,
          phase: Math.random() * Math.PI * 2,
          depth: Math.random(),
          hue: palette[comps.length % palette.length],
        });
      }
      if (comps.length > targetCount) {
        comps.length = targetCount;
      }
    };

    // Exact outer glass silhouette path (neck -> curved shoulder -> cylindrical body -> dome base)
    const traceJarPath = (inset: number) => {
      const l = OUTER_LEFT + inset;
      const r = OUTER_RIGHT - inset;
      const neckL = JAR_CX - NECK_HALF_W + inset * 0.55;
      const neckR = JAR_CX + NECK_HALF_W - inset * 0.55;
      const bY = BODY_BOTTOM_Y - inset;
      const shY = SHOULDER_Y + inset * 0.4;
      const btY = BODY_TOP_Y + inset * 0.35;

      ctx.beginPath();
      ctx.moveTo(neckL, NECK_TOP_Y);
      ctx.lineTo(neckL, shY);
      ctx.bezierCurveTo(neckL, shY + 14, l, btY - 14, l, btY);
      ctx.lineTo(l, bY - 16);
      ctx.quadraticCurveTo(l, bY + 6, l + 24, bY + 9);
      ctx.quadraticCurveTo(JAR_CX, bY + 13, r - 24, bY + 9);
      ctx.quadraticCurveTo(r, bY + 6, r, bY - 16);
      ctx.lineTo(r, btY);
      ctx.bezierCurveTo(r, btY - 14, neckR, shY + 14, neckR, shY);
      ctx.lineTo(neckR, NECK_TOP_Y);
      ctx.closePath();
    };

    const drawCompanion = (comp: CompanionCell, elapsed: number, happyRatio: number, highDetail: boolean) => {
      ctx.save();
      ctx.translate(comp.x, comp.y);
      const pulse = 1 + Math.sin(elapsed * 4.2 + comp.phase) * 0.08;
      ctx.scale(pulse, 2 - pulse);
      const alpha = 0.38 + comp.depth * 0.4;
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(-comp.r * 0.3, -comp.r * 0.3, 0.5, 0, 0, comp.r);
      g.addColorStop(0, happyRatio > 0.3 ? '#fef9c3' : '#ecfccb');
      g.addColorStop(0.55, comp.hue);
      g.addColorStop(1, '#14532d');
      ctx.fillStyle = g;
      ctx.strokeStyle = 'rgba(236, 252, 203, 0.65)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, comp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (highDetail) {
        ctx.fillStyle = happyRatio > 0.6 ? '#fde047' : '#22c55e';
        ctx.beginPath();
        ctx.arc(0, 0, comp.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.arc(-comp.r * 0.32, -comp.r * 0.32, comp.r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Pre-cache all static gradients once instead of allocating ~18 CanvasGradients every frame
    const plugGrad = ctx.createLinearGradient(JAR_CX - 30, 0, JAR_CX + 30, 0);
    plugGrad.addColorStop(0, '#3a2212');
    plugGrad.addColorStop(0.32, '#7d502d');
    plugGrad.addColorStop(0.75, '#4b2d18');
    plugGrad.addColorStop(1, '#2a170b');

    const airGrad = ctx.createLinearGradient(OUTER_LEFT, NECK_TOP_Y, OUTER_RIGHT, LIQUID_BASE_Y + 10);
    airGrad.addColorStop(0, 'rgba(30, 42, 34, 0.52)');
    airGrad.addColorStop(0.35, 'rgba(20, 30, 22, 0.34)');
    airGrad.addColorStop(1, 'rgba(12, 18, 12, 0.58)');

    const liqGradHappy = ctx.createLinearGradient(INNER_LEFT, LIQUID_BASE_Y, INNER_RIGHT, BODY_BOTTOM_Y);
    liqGradHappy.addColorStop(0, 'rgba(30, 56, 20, 0.88)');
    liqGradHappy.addColorStop(0.28, 'rgba(42, 78, 28, 0.74)');
    liqGradHappy.addColorStop(0.66, 'rgba(24, 50, 22, 0.84)');
    liqGradHappy.addColorStop(1, 'rgba(16, 28, 12, 0.94)');

    const liqGradCalm = ctx.createLinearGradient(INNER_LEFT, LIQUID_BASE_Y, INNER_RIGHT, BODY_BOTTOM_Y);
    liqGradCalm.addColorStop(0, 'rgba(18, 46, 26, 0.9)');
    liqGradCalm.addColorStop(0.3, 'rgba(26, 66, 36, 0.74)');
    liqGradCalm.addColorStop(0.68, 'rgba(15, 42, 24, 0.86)');
    liqGradCalm.addColorStop(1, 'rgba(10, 24, 14, 0.95)');

    const menGrad = ctx.createLinearGradient(INNER_LEFT, LIQUID_BASE_Y - 6, INNER_RIGHT, LIQUID_BASE_Y + 6);
    menGrad.addColorStop(0, 'rgba(217, 249, 157, 0.38)');
    menGrad.addColorStop(0.5, 'rgba(132, 204, 22, 0.18)');
    menGrad.addColorStop(1, 'rgba(190, 242, 100, 0.34)');

    const wallL = ctx.createLinearGradient(OUTER_LEFT, 0, INNER_LEFT + 2, 0);
    wallL.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
    wallL.addColorStop(0.45, 'rgba(203, 213, 225, 0.16)');
    wallL.addColorStop(1, 'rgba(255, 255, 255, 0)');

    const wallR = ctx.createLinearGradient(INNER_RIGHT - 2, 0, OUTER_RIGHT, 0);
    wallR.addColorStop(0, 'rgba(255, 255, 255, 0)');
    wallR.addColorStop(0.55, 'rgba(134, 239, 172, 0.16)');
    wallR.addColorStop(1, 'rgba(226, 232, 240, 0.38)');

    const puntGrad = ctx.createLinearGradient(0, BODY_BOTTOM_Y - 16, 0, BODY_BOTTOM_Y + 13);
    puntGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    puntGrad.addColorStop(0.48, 'rgba(226, 232, 240, 0.22)');
    puntGrad.addColorStop(0.76, 'rgba(255, 255, 255, 0.48)');
    puntGrad.addColorStop(1, 'rgba(148, 163, 184, 0.26)');

    const specRibbon = ctx.createLinearGradient(OUTER_LEFT + 11, 0, OUTER_LEFT + 28, 0);
    specRibbon.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
    specRibbon.addColorStop(0.42, 'rgba(255, 255, 255, 0.14)');
    specRibbon.addColorStop(1, 'rgba(255, 255, 255, 0)');

    const neckXStatic = JAR_CX - NECK_HALF_W - 4;
    const neckWStatic = (NECK_HALF_W + 4) * 2;
    const lipGrad = ctx.createLinearGradient(neckXStatic, 0, neckXStatic + neckWStatic, 0);
    lipGrad.addColorStop(0, 'rgba(148, 163, 184, 0.62)');
    lipGrad.addColorStop(0.24, 'rgba(255, 255, 255, 0.78)');
    lipGrad.addColorStop(0.55, 'rgba(203, 213, 225, 0.36)');
    lipGrad.addColorStop(0.84, 'rgba(226, 232, 240, 0.56)');
    lipGrad.addColorStop(1, 'rgba(71, 85, 105, 0.62)');

    const corkGrad = ctx.createLinearGradient(JAR_CX - 35, 0, JAR_CX + 35, 0);
    corkGrad.addColorStop(0, '#4f2f19');
    corkGrad.addColorStop(0.26, '#a97246');
    corkGrad.addColorStop(0.56, '#7c4e2c');
    corkGrad.addColorStop(0.84, '#5e391f');
    corkGrad.addColorStop(1, '#361f10');

    const capGrad = ctx.createRadialGradient(JAR_CX - 10, NECK_TOP_Y - 28, 3, JAR_CX, NECK_TOP_Y - 26, 38);
    capGrad.addColorStop(0, '#c68e5e');
    capGrad.addColorStop(0.6, '#966339');
    capGrad.addColorStop(1, '#684021');

    const tagGrad = ctx.createLinearGradient(-4, 13, 8, 25);
    tagGrad.addColorStop(0, '#fde68a');
    tagGrad.addColorStop(0.5, '#b45309');
    tagGrad.addColorStop(1, '#78350f');

    const bedGrad = ctx.createLinearGradient(0, INNER_BOTTOM_Y - 14, 0, BODY_BOTTOM_Y + 12);
    bedGrad.addColorStop(0, '#3e3322');
    bedGrad.addColorStop(0.55, '#2b2016');
    bedGrad.addColorStop(1, '#18100a');

    // Pre-cache fast local hero cell glow halo (replaces expensive per-frame Gaussian shadowBlur)
    const haloHappyGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 44);
    haloHappyGrad.addColorStop(0, 'rgba(217, 249, 157, 0.5)');
    haloHappyGrad.addColorStop(0.55, 'rgba(163, 230, 53, 0.16)');
    haloHappyGrad.addColorStop(1, 'rgba(163, 230, 53, 0)');
    const haloCalmGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 44);
    haloCalmGrad.addColorStop(0, 'rgba(132, 204, 22, 0.48)');
    haloCalmGrad.addColorStop(0.55, 'rgba(74, 222, 128, 0.14)');
    haloCalmGrad.addColorStop(1, 'rgba(74, 222, 128, 0)');

    const aoStaticGrad = ctx.createRadialGradient(JAR_CX, BODY_BOTTOM_Y + 18, 8, JAR_CX, BODY_BOTTOM_Y + 18, 78);
    aoStaticGrad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
    aoStaticGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
    aoStaticGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    // Cached local gradients for hero cell body & nucleus (drawn in cell-local coords!)
    const heroBodyHappyGrad = ctx.createRadialGradient(-8, -9, 2, 2, 2, 28);
    heroBodyHappyGrad.addColorStop(0, 'rgba(254, 252, 232, 0.96)');
    heroBodyHappyGrad.addColorStop(0.32, 'rgba(190, 242, 100, 0.84)');
    heroBodyHappyGrad.addColorStop(0.72, 'rgba(34, 197, 94, 0.72)');
    heroBodyHappyGrad.addColorStop(1, 'rgba(20, 83, 45, 0.94)');

    const heroBodyCalmGrad = ctx.createRadialGradient(-8, -9, 2, 2, 2, 28);
    heroBodyCalmGrad.addColorStop(0, 'rgba(236, 252, 203, 0.95)');
    heroBodyCalmGrad.addColorStop(0.36, 'rgba(132, 204, 22, 0.76)');
    heroBodyCalmGrad.addColorStop(0.78, 'rgba(21, 128, 61, 0.82)');
    heroBodyCalmGrad.addColorStop(1, 'rgba(14, 62, 34, 0.94)');

    const heroNucHappyGrad = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, 9);
    heroNucHappyGrad.addColorStop(0, '#fef9c3');
    heroNucHappyGrad.addColorStop(0.5, '#a3e635');
    heroNucHappyGrad.addColorStop(1, '#166534');

    const heroNucCalmGrad = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, 9);
    heroNucCalmGrad.addColorStop(0, '#fef9c3');
    heroNucCalmGrad.addColorStop(0.5, '#4ade80');
    heroNucCalmGrad.addColorStop(1, '#166534');

    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let elapsed = 0;

    const canAnimate = () =>
      !disposed &&
      isVisiblePropRef.current &&
      isInViewportRef.current &&
      isDocVisibleRef.current;

    const drawFrame = (now: number) => {
      rafId = 0;
      if (!canAnimate()) return;

      const preset = GRAPHICS_PRESET_MAP[graphicsRef.current];
      const cell = cellRef.current;
      const isActiveInteraction =
        cell.dragging || ripplesRef.current.length > 0 || Math.hypot(cell.vx, cell.vy) > 4.2;
      // Throttle passive idle frames (~30fps on normal, ~18fps on low) while keeping drag/taps at full 60fps
      const minIntervalMs = isActiveInteraction ? 16 : preset.id === 'low' ? 56 : 33;
      if (lastRenderTime > 0 && now - lastRenderTime < minIntervalMs) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastRenderTime = now;

      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      if (!reducedMotion) {
        elapsed += dt;
      }

      if (preset.maxDpr !== lastMaxDpr) {
        lastMaxDpr = preset.maxDpr;
        syncSize();
      }

      const up = upgradesRef.current;
      const happyRatio = Math.min(1, up.cellsBeHappy / 3);
      const houseRatio = Math.min(1, up.cellsHousehold / 10);
      const highDetail = preset.id !== 'low';
      const ultraGlass =
        preset.id === 'realistic' ||
        preset.id === 'ultra-realistic' ||
        preset.id === 'real-life';
      syncCompanions(up.soManyCells);

      const shake = jarShakeRef.current;
      const wave = waveRef.current;
      const floorY = INNER_BOTTOM_Y - houseRatio * 10;

      // Damped spring jar tilt & brass tag pendulum
      shake.vel += (-shake.angle * 190 - shake.vel * 11.5) * dt;
      shake.angle += shake.vel * dt;
      shake.ox *= Math.pow(0.05, dt);
      shake.oy *= Math.pow(0.05, dt);
      shake.tagVel += ((-shake.angle * 4.5 - shake.tagAngle) * 52 - shake.tagVel * 4.5) * dt;
      shake.tagAngle += shake.tagVel * dt;

      // 21-node spring wave liquid meniscus simulation
      const h = wave.h;
      const v = wave.v;
      const tension = 0.042;
      const damp = 0.945;
      const spread = 0.14;
      for (let i = 0; i < WAVE_NODES; i++) {
        v[i] += -tension * h[i];
        v[i] *= damp;
        h[i] += v[i];
      }
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < WAVE_NODES; i++) {
          if (i > 0) {
            const d = spread * (h[i] - h[i - 1]);
            v[i - 1] += d;
          }
          if (i < WAVE_NODES - 1) {
            const d = spread * (h[i] - h[i + 1]);
            v[i + 1] += d;
          }
        }
      }
      // Subtle ambient slosh
      if (!reducedMotion) {
        h[0] += Math.sin(elapsed * 1.9) * 0.08;
        h[WAVE_NODES - 1] += Math.cos(elapsed * 1.7) * 0.08;
      }

      // Hero cell physics
      if (!cell.dragging && !reducedMotion) {
        cell.targetCenterTimer -= dt;
        if (cell.targetCenterTimer <= 0) {
          cell.targetCenterTimer = 2.4 + Math.random() * 2.8;
          cell.wanderX = INNER_LEFT + cell.r + 14 + Math.random() * (INNER_RIGHT - INNER_LEFT - cell.r * 2 - 28);
          cell.wanderY = LIQUID_BASE_Y + cell.r + 16 + Math.random() * (floorY - LIQUID_BASE_Y - cell.r * 2 - 28);
        }

        // Gentle neutral-buoyancy swim toward wandering target so it explores the whole jar
        const dxW = cell.wanderX - cell.x;
        const dyW = cell.wanderY - cell.y;
        cell.vx += dxW * 0.0022 + Math.sin(elapsed * 1.15) * 0.018;
        cell.vy += dyW * 0.0022 + Math.cos(elapsed * 0.92) * 0.016;

        // Fluid drag
        const drag = Math.pow(0.982, dt * 60);
        cell.vx *= drag;
        cell.vy *= drag;

        const speed = Math.hypot(cell.vx, cell.vy);
        if (speed > 18) {
          cell.vx = (cell.vx / speed) * 18;
          cell.vy = (cell.vy / speed) * 18;
        }
        if (speed > 6.5) {
          cell.surprisedTimer = Math.max(cell.surprisedTimer, 0.35);
        }

        const prevY = cell.y;
        cell.x += cell.vx * (dt * 60);
        cell.y += cell.vy * (dt * 60);

        // Splash liquid meniscus if crossing surface
        if (
          (prevY > LIQUID_BASE_Y + 8 && cell.y <= LIQUID_BASE_Y + 18) ||
          (prevY < LIQUID_BASE_Y + 18 && cell.y >= LIQUID_BASE_Y + 18 && Math.abs(cell.vy) > 1.2)
        ) {
          disturbWave(cell.x, cell.vy * 0.75);
        }

        const minX = INNER_LEFT + cell.r + 3;
        const maxX = INNER_RIGHT - cell.r - 3;
        const minY = LIQUID_BASE_Y + cell.r + 4;
        const maxY = floorY - cell.r - 2;
        const bounce = 0.74;

        if (cell.x < minX) {
          const impact = Math.abs(cell.vx);
          cell.x = minX;
          cell.vx = impact * bounce;
          cell.wallFlatLeft = Math.min(1, 0.28 + impact * 0.065);
          cell.squashX = Math.max(0.68, 0.88 - impact * 0.02);
          cell.squashY = Math.min(1.36, 1.12 + impact * 0.022);
          cell.squashAngle = 0;
          if (impact > 2.2) {
            spawnBubbles(INNER_LEFT + 6, cell.y, Math.min(7, Math.ceil(impact * 0.55)), 1.0);
            disturbWave(INNER_LEFT + 14, impact * 0.65);
            shake.vel -= Math.min(2.2, impact * 0.14);
            shake.ox -= Math.min(3.5, impact * 0.22);
            cell.surprisedTimer = 0.45;
            audioRef.current?.playGlassHit(Math.min(1, impact / 10));
          }
        } else if (cell.x > maxX) {
          const impact = Math.abs(cell.vx);
          cell.x = maxX;
          cell.vx = -impact * bounce;
          cell.wallFlatRight = Math.min(1, 0.28 + impact * 0.065);
          cell.squashX = Math.max(0.68, 0.88 - impact * 0.02);
          cell.squashY = Math.min(1.36, 1.12 + impact * 0.022);
          cell.squashAngle = 0;
          if (impact > 2.2) {
            spawnBubbles(INNER_RIGHT - 6, cell.y, Math.min(7, Math.ceil(impact * 0.55)), 1.0);
            disturbWave(INNER_RIGHT - 14, impact * 0.65);
            shake.vel += Math.min(2.2, impact * 0.14);
            shake.ox += Math.min(3.5, impact * 0.22);
            cell.surprisedTimer = 0.45;
            audioRef.current?.playGlassHit(Math.min(1, impact / 10));
          }
        }

        if (cell.y < minY) {
          const impact = Math.abs(cell.vy);
          cell.y = minY;
          cell.vy = impact * bounce;
          cell.wallFlatTop = Math.min(1, 0.28 + impact * 0.06);
          cell.squashX = Math.min(1.34, 1.12 + impact * 0.02);
          cell.squashY = Math.max(0.7, 0.88 - impact * 0.018);
          cell.squashAngle = 0;
          if (impact > 1.8) {
            spawnBubbles(cell.x, LIQUID_BASE_Y + 6, Math.min(6, Math.ceil(impact * 0.5)), 0.9);
            disturbWave(cell.x, -impact * 1.1);
            shake.oy -= Math.min(2.4, impact * 0.18);
            audioRef.current?.playGlassHit(Math.min(1, impact / 10));
          }
        } else if (cell.y > maxY) {
          const impact = Math.abs(cell.vy);
          cell.y = maxY;
          cell.vy = -impact * bounce;
          cell.wallFlatBottom = Math.min(1, 0.28 + impact * 0.065);
          cell.squashX = Math.min(1.36, 1.14 + impact * 0.02);
          cell.squashY = Math.max(0.68, 0.86 - impact * 0.02);
          cell.squashAngle = 0;
          if (impact > 2.2) {
            spawnBubbles(cell.x, floorY - 4, Math.min(8, Math.ceil(impact * 0.65)), 1.1);
            disturbWave(cell.x, impact * 0.45);
            shake.oy += Math.min(3.2, impact * 0.22);
            cell.surprisedTimer = 0.35;
            audioRef.current?.playGlassHit(Math.min(1, impact / 10));
          }
        }
      }

      // Smoothly decay wall flattening & spring squash back
      const relax = Math.min(1, dt * 11);
      cell.squashX += (1 - cell.squashX) * relax;
      cell.squashY += (1 - cell.squashY) * relax;
      cell.wallFlatLeft *= Math.pow(0.02, dt);
      cell.wallFlatRight *= Math.pow(0.02, dt);
      cell.wallFlatTop *= Math.pow(0.02, dt);
      cell.wallFlatBottom *= Math.pow(0.02, dt);
      cell.surprisedTimer = Math.max(0, cell.surprisedTimer - dt);
      cell.happyBounce += (0 - cell.happyBounce) * Math.min(1, dt * 8);

      // Sample creature audio state for live mouth animation
      const audioState = audioRef.current
        ? audioRef.current.sampleState(dt)
        : { isSpeaking: false, isScreaming: false, level: 0 };
      const targetMouth = audioState.level;
      const mouthLerp = targetMouth > cell.mouthOpen ? 22 : 12;
      cell.mouthOpen += (targetMouth - cell.mouthOpen) * Math.min(1, dt * mouthLerp);

      // Natural blinking timer
      cell.blinkTimer -= dt;
      if (cell.blinkTimer <= 0) {
        if (cell.blinkAmount < 0.1) {
          cell.blinkAmount = 1;
          cell.blinkTimer = 0.14;
        } else {
          cell.blinkAmount = 0;
          cell.blinkTimer = 2.4 + Math.random() * 3.8;
        }
      }

      // Velocity-oriented subtle stretch when flying through liquid
      const speed = Math.hypot(cell.vx, cell.vy);
      const flightStretch = !cell.dragging && speed > 1.8 ? Math.min(0.14, (speed - 1.8) * 0.012) : 0;
      const moveAngle = speed > 0.2 ? Math.atan2(cell.vy, cell.vx) : 0;

      // Update companion micro-cells
      for (const comp of companionsRef.current) {
        if (!reducedMotion) {
          // Gentle loose orbit/drift around jar with slight repulsion from hero cell
          comp.vx += Math.sin(elapsed * 0.8 + comp.phase) * 0.02;
          comp.vy += Math.cos(elapsed * 0.7 + comp.phase) * 0.018;
          const dx = comp.x - cell.x;
          const dy = comp.y - cell.y;
          const d = Math.hypot(dx, dy);
          const minDist = cell.r + comp.r + 7;
          if (d > 0.01 && d < minDist) {
            const push = (minDist - d) * 0.08;
            comp.vx += (dx / d) * push;
            comp.vy += (dy / d) * push;
          }
          comp.vx *= 0.965;
          comp.vy *= 0.965;
          comp.x += comp.vx * (dt * 60);
          comp.y += comp.vy * (dt * 60);
          if (comp.x < INNER_LEFT + comp.r + 4) {
            comp.x = INNER_LEFT + comp.r + 4;
            comp.vx = Math.abs(comp.vx) * 0.7;
          } else if (comp.x > INNER_RIGHT - comp.r - 4) {
            comp.x = INNER_RIGHT - comp.r - 4;
            comp.vx = -Math.abs(comp.vx) * 0.7;
          }
          if (comp.y < LIQUID_BASE_Y + comp.r + 6) {
            comp.y = LIQUID_BASE_Y + comp.r + 6;
            comp.vy = Math.abs(comp.vy) * 0.7;
          } else if (comp.y > floorY - comp.r - 3) {
            comp.y = floorY - comp.r - 3;
            comp.vy = -Math.abs(comp.vy) * 0.7;
          }
        }
      }

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Ground contact shadow + transmitted green caustic light pool beneath the jar
      ctx.save();
      const shadowY = BODY_BOTTOM_Y + 18;
      ctx.save();
      ctx.translate(shake.ox, 0);
      ctx.fillStyle = aoStaticGrad;
      ctx.beginPath();
      ctx.ellipse(JAR_CX, shadowY, 78, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (preset.enableRadialBgShades) {
        const causticBoost =
          preset.id === 'real-life'
            ? 0.28
            : preset.id === 'ultra-realistic'
              ? 0.24
              : preset.id === 'medium'
                ? 0.14
                : 0.2;
        ctx.fillStyle =
          happyRatio > 0.45
            ? `rgba(190, 242, 100, ${causticBoost})`
            : `rgba(74, 222, 128, ${causticBoost})`;
        ctx.beginPath();
        ctx.ellipse(
          JAR_CX + 18 + (cell.x - JAR_CX) * 0.2,
          shadowY + 2,
          42,
          8.5,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();

      // Apply subtle jar shake tilt around its base center
      ctx.save();
      ctx.translate(JAR_CX + shake.ox, BODY_BOTTOM_Y + 6 + shake.oy);
      ctx.rotate(shake.angle * 0.06);
      ctx.translate(-JAR_CX, -(BODY_BOTTOM_Y + 6));

      // Recessed inner cork plug visible through the translucent thick glass neck
      ctx.fillStyle = plugGrad;
      ctx.beginPath();
      ctx.moveTo(JAR_CX - 30, NECK_TOP_Y - 2);
      ctx.lineTo(JAR_CX - 26, NECK_TOP_Y + 18);
      ctx.quadraticCurveTo(JAR_CX, NECK_TOP_Y + 22, JAR_CX + 26, NECK_TOP_Y + 18);
      ctx.lineTo(JAR_CX + 30, NECK_TOP_Y - 2);
      ctx.closePath();
      ctx.fill();

      // Back interior glass depth fill (upper air space above liquid)
      ctx.save();
      traceJarPath(GLASS_WALL * 0.72);
      ctx.clip();

      ctx.fillStyle = airGrad;
      ctx.fillRect(OUTER_LEFT, NECK_TOP_Y, OUTER_RIGHT - OUTER_LEFT, BODY_BOTTOM_Y - NECK_TOP_Y + 20);

      // Compute wavy liquid top contour
      const buildLiquidPolygon = () => {
        ctx.beginPath();
        for (let i = 0; i < WAVE_NODES; i++) {
          const px = INNER_LEFT - 4 + (i / (WAVE_NODES - 1)) * (INNER_RIGHT - INNER_LEFT + 8);
          const py = LIQUID_BASE_Y + h[i];
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineTo(OUTER_RIGHT, BODY_BOTTOM_Y + 16);
        ctx.lineTo(OUTER_LEFT, BODY_BOTTOM_Y + 16);
        ctx.closePath();
      };

      // Deep layered nutrient liquid body
      ctx.save();
      buildLiquidPolygon();
      ctx.clip();

      ctx.fillStyle = happyRatio > 0.3 ? liqGradHappy : liqGradCalm;
      ctx.fillRect(OUTER_LEFT, LIQUID_BASE_Y - 16, OUTER_RIGHT - OUTER_LEFT, BODY_BOTTOM_Y - LIQUID_BASE_Y + 40);

      // Subtle volumetric light rays slanting down from the upper-left glass shoulder (fast alpha blend)
      if (preset.enableRadialBgShades) {
        const rayCount = preset.id === 'real-life' ? 4 : preset.id === 'medium' ? 1 : 3;
        const rayAlpha = (0.055 + happyRatio * 0.03) * (preset.id === 'real-life' ? 1.2 : preset.id === 'medium' ? 0.65 : 1);
        ctx.fillStyle = `rgba(217, 249, 157, ${rayAlpha.toFixed(3)})`;
        for (let i = 0; i < rayCount; i++) {
          const rayX = INNER_LEFT + 12 + i * (rayCount === 4 ? 22 : 28) + Math.sin(elapsed * 0.55 + i) * 6;
          ctx.beginPath();
          ctx.moveTo(rayX, LIQUID_BASE_Y - 4);
          ctx.lineTo(rayX + 18, LIQUID_BASE_Y - 4);
          ctx.lineTo(rayX + 58, BODY_BOTTOM_Y);
          ctx.lineTo(rayX + 26, BODY_BOTTOM_Y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Fast bioluminescent ambient glow following the hero cell (uses cached local radial gradient)
      if (preset.enableRadialBgShades) {
        ctx.save();
        ctx.translate(cell.x, cell.y);
        ctx.scale(1.65, 1.65);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = happyRatio > 0.5 ? haloHappyGrad : haloCalmGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Household Terrarium Floor (evolves with `cells household` Lv 0-10!)
      if (houseRatio > 0) {
        // Curved earthen substrate bed (cached gradient)
        ctx.fillStyle = bedGrad;
        ctx.beginPath();
        ctx.moveTo(OUTER_LEFT, BODY_BOTTOM_Y + 12);
        ctx.lineTo(OUTER_LEFT, floorY + 2);
        ctx.quadraticCurveTo(JAR_CX, floorY - 6 - houseRatio * 4, OUTER_RIGHT, floorY + 2);
        ctx.lineTo(OUTER_RIGHT, BODY_BOTTOM_Y + 12);
        ctx.closePath();
        ctx.fill();

        // Lush moss carpet layer (grows richer each level)
        const mossAlpha = 0.25 + houseRatio * 0.65;
        ctx.fillStyle = `rgba(77, 124, 15, ${mossAlpha})`;
        ctx.beginPath();
        ctx.ellipse(JAR_CX, floorY + 1, 76, 6 + houseRatio * 5, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Smooth river pebbles (flat shaded + highlight cap; avoids 6 gradient allocations/frame)
        const visiblePebbles = Math.max(2, Math.ceil(houseRatio * pebbles.length));
        for (let i = 0; i < visiblePebbles; i++) {
          const p = pebbles[i];
          const py = p.ry * (0.65 + houseRatio * 0.35);
          ctx.fillStyle = p.c2;
          ctx.beginPath();
          ctx.ellipse(p.x, floorY + 3, p.rx, py, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.c1;
          ctx.beginPath();
          ctx.ellipse(p.x - 2, floorY + 1.4, p.rx * 0.68, py * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Swaying tiny aquatic fern/kelp fronds
        if (highDetail && up.cellsHousehold >= 2) {
          const frondCount = Math.min(7, Math.floor(up.cellsHousehold / 1.4));
          for (let i = 0; i < frondCount; i++) {
            const fx = INNER_LEFT + 14 + (i / Math.max(1, frondCount - 1)) * (INNER_RIGHT - INNER_LEFT - 28);
            const fh = 10 + (i % 3) * 8 + houseRatio * 12;
            const sway = Math.sin(elapsed * 1.8 + i * 1.4) * 5;
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(132, 204, 22, 0.72)' : 'rgba(74, 222, 128, 0.62)';
            ctx.lineWidth = 1.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(fx, floorY + 1);
            ctx.quadraticCurveTo(fx + sway * 0.5, floorY - fh * 0.55, fx + sway, floorY - fh);
            ctx.stroke();
            if (up.cellsHousehold >= 6) {
              ctx.fillStyle = 'rgba(217, 249, 157, 0.75)';
              ctx.beginPath();
              ctx.arc(fx + sway, floorY - fh, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Soft translucent shadow cast by the cell onto the jar floor
      const heightFrac = Math.max(0, Math.min(1, (floorY - cell.y) / (floorY - LIQUID_BASE_Y)));
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.34 * (1 - heightFrac * 0.58)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cell.x, floorY + 2, 24 + heightFrac * 14, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dancing caustic light ribbons across the bottom floor (fast alpha blend)
      if (highDetail) {
        ctx.strokeStyle = 'rgba(190, 242, 100, 0.2)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i++) {
          const cx = INNER_LEFT + 28 + i * 42 + Math.sin(elapsed * 1.4 + i * 2) * 14;
          ctx.beginPath();
          ctx.ellipse(cx, floorY + 1, 14 + Math.sin(elapsed * 2 + i) * 4, 2.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Back-layer companion micro-cells (`so many cells`)
      for (const comp of companionsRef.current) {
        if (comp.depth < 0.5) drawCompanion(comp, elapsed, happyRatio, highDetail);
      }

      // Rising carbonated micro-bubbles with fluid wake deflection
      const nextBubbles: Bubble[] = [];
      for (const b of bubblesRef.current) {
        if (!reducedMotion) {
          const dx = b.x - cell.x;
          const dy = b.y - cell.y;
          const d = Math.hypot(dx, dy);
          if (d < cell.r + 14 && d > 1) {
            b.vx += (dx / d) * 0.08 + cell.vx * 0.025;
          }
          b.vx *= 0.92;
          b.x += b.vx + Math.sin(elapsed * 2.2 + b.wobble) * 0.16;
          b.y -= b.vy * (dt * 60);
        }
        const localSurfaceY =
          LIQUID_BASE_Y +
          h[Math.max(0, Math.min(WAVE_NODES - 1, Math.round(((b.x - INNER_LEFT) / (INNER_RIGHT - INNER_LEFT)) * (WAVE_NODES - 1))))];
        if (b.y < localSurfaceY + 2) {
          if (nextBubbles.length < 18) {
            b.y = floorY - 2;
            b.x = INNER_LEFT + 10 + Math.random() * (INNER_RIGHT - INNER_LEFT - 20);
            b.vx = 0;
            b.alpha = 0.22 + Math.random() * 0.42;
            nextBubbles.push(b);
          }
          continue;
        }
        if (highDetail) {
          ctx.strokeStyle = `rgba(217, 249, 157, ${b.alpha * 0.8})`;
          ctx.lineWidth = 0.7;
          ctx.fillStyle = `rgba(190, 242, 100, ${b.alpha * 0.35})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.92})`;
          ctx.beginPath();
          ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
        nextBubbles.push(b);
      }
      bubblesRef.current = nextBubbles;

      // Golden happy fireflies (`cells be happy :D`)
      if (highDetail && happyRatio > 0) {
        const flyCount = Math.ceil(happyRatio * fireflies.length);
        for (let i = 0; i < flyCount; i++) {
          const f = fireflies[i];
          const fx = f.x + Math.sin(elapsed * f.speed + f.phase) * 14;
          const fy = f.y + Math.cos(elapsed * f.speed * 0.9 + f.phase) * 10;
          const fa = 0.35 + 0.45 * Math.sin(elapsed * 3.1 + f.phase);
          ctx.fillStyle = `rgba(254, 240, 138, ${fa})`;
          ctx.beginPath();
          ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ================================================================
      // Hero 3D Single-Cell Organism (soft-body membrane + parallax!)
      // ================================================================
      ctx.save();
      ctx.translate(cell.x, cell.y);

      // Subtle hover/grab ring feedback
      if (cell.hovered || cell.dragging) {
        ctx.save();
        ctx.strokeStyle = cell.dragging
          ? 'rgba(217, 249, 157, 0.52)'
          : 'rgba(190, 242, 100, 0.28)';
        ctx.lineWidth = cell.dragging ? 1.8 : 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, cell.r + 11, elapsed * 0.8, elapsed * 0.8 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Apply directional velocity stretch + wall impact squash
      ctx.rotate(flightStretch > 0.01 ? moveAngle : cell.squashAngle);
      const breath = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.9) * 0.032;
      const sx = (cell.squashX + flightStretch) * breath;
      const sy = (cell.squashY - flightStretch * 0.65) * (2 - breath);
      ctx.scale(sx, sy);
      ctx.rotate(-(flightStretch > 0.01 ? moveAngle : cell.squashAngle));

      const segs = 28;
      const getMembranePoint = (a: number, extraR = 0) => {
        const wob = reducedMotion
          ? 0
          : Math.sin(a * 4 + elapsed * 3.1) * 0.9 +
            Math.cos(a * 6 - elapsed * 2.3) * 0.55;
        let px = Math.cos(a) * (cell.r + extraR + wob);
        let py = Math.sin(a) * (cell.r + extraR + wob);
        // Real soft-body flattening against whichever wall was hit
        if (px < 0 && cell.wallFlatLeft > 0.01) {
          px *= 1 - cell.wallFlatLeft * 0.32;
        }
        if (px > 0 && cell.wallFlatRight > 0.01) {
          px *= 1 - cell.wallFlatRight * 0.32;
        }
        if (py < 0 && cell.wallFlatTop > 0.01) {
          py *= 1 - cell.wallFlatTop * 0.32;
        }
        if (py > 0 && cell.wallFlatBottom > 0.01) {
          py *= 1 - cell.wallFlatBottom * 0.32;
        }
        return { x: px, y: py };
      };

      // Tapered swaying cilia tendrils around membrane
      if (highDetail) {
        const ciliaCount = 16;
        const beatRate = 4.2 + Math.min(8, speed * 0.9);
        ctx.strokeStyle =
          happyRatio > 0.5
            ? 'rgba(253, 224, 71, 0.55)'
            : 'rgba(190, 242, 100, 0.56)';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        for (let i = 0; i < ciliaCount; i++) {
          const a = (Math.PI * 2 * i) / ciliaCount + elapsed * 0.18;
          const p0 = getMembranePoint(a, -0.8);
          const sway = Math.sin(elapsed * beatRate + i * 1.15) * (3.2 + Math.min(3.5, speed * 0.35));
          const mid = getMembranePoint(a, 3.8);
          const tip = getMembranePoint(a, 7.2);
          const nx = Math.cos(a + Math.PI / 2);
          const ny = Math.sin(a + Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(
            mid.x + nx * sway * 0.45,
            mid.y + ny * sway * 0.45,
            tip.x + nx * sway,
            tip.y + ny * sway
          );
          ctx.stroke();
        }
      }

      // Fast subsurface scattering halo (pre-cached radial gradient replaces expensive Gaussian shadowBlur)
      if (preset.enableCanvasGlow) {
        ctx.fillStyle = happyRatio > 0.5 ? haloHappyGrad : haloCalmGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // Build smooth closed organic membrane path
      const traceMembrane = (extraR = 0) => {
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const p = getMembranePoint(a, extraR);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
      };

      // Main translucent 3D jelly cytoplasm body (cached local gradient)
      ctx.fillStyle = happyRatio > 0.5 ? heroBodyHappyGrad : heroBodyCalmGrad;
      traceMembrane();
      ctx.fill();

      // Inner translucent double-membrane ring
      ctx.strokeStyle = 'rgba(236, 252, 203, 0.88)';
      ctx.lineWidth = 1.65;
      traceMembrane();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(21, 128, 61, 0.35)';
      ctx.lineWidth = 2.6;
      traceMembrane(-2.8);
      ctx.stroke();

      // Parallax look offset based on velocity / cursor
      const lookX = Math.max(-3.6, Math.min(3.6, (cell.hovered ? (cell.pointerX - cell.x) * 0.06 : cell.vx * 0.5)));
      const lookY = Math.max(-3.2, Math.min(3.2, (cell.hovered ? (cell.pointerY - cell.y) * 0.06 : cell.vy * 0.5)));

      // Back organelles (depth < 0)
      const drawOrganelle = (org: (typeof organelles)[number]) => {
        const oa = org.angle + elapsed * (org.depth > 0 ? 0.55 : -0.4);
        const ox = Math.cos(oa) * cell.r * org.dist - lookX * org.depth * 0.55;
        const oy = Math.sin(oa) * cell.r * org.dist - lookY * org.depth * 0.55;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(oa);
        if (org.type === 'mito') {
          ctx.fillStyle =
            org.depth > 0 ? 'rgba(253, 224, 71, 0.72)' : 'rgba(134, 239, 172, 0.38)';
          ctx.beginPath();
          ctx.ellipse(0, 0, cell.r * org.size * 1.45, cell.r * org.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (org.type === 'vacuole') {
          const vr = cell.r * org.size * (0.85 + Math.sin(elapsed * 2.2) * 0.16);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(0, 0, vr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle =
            org.depth > 0 ? 'rgba(254, 249, 195, 0.78)' : 'rgba(167, 243, 208, 0.42)';
          ctx.beginPath();
          ctx.arc(0, 0, cell.r * org.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      for (const org of organelles) {
        if (org.depth < 0) drawOrganelle(org);
      }

      // Glowing 3D nucleus + nucleolus shifted gently with depth parallax (cached gradient)
      const nx = -lookX * 0.25;
      const ny = -lookY * 0.25 + 1;
      const nucR = cell.r * 0.36;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.fillStyle = happyRatio > 0.5 ? heroNucHappyGrad : heroNucCalmGrad;
      ctx.beginPath();
      ctx.arc(0, 0, nucR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tiny inner nucleolus
      ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
      ctx.beginPath();
      ctx.arc(nx + 1.5, ny + 1, nucR * 0.34, 0, Math.PI * 2);
      ctx.fill();

      // Front organelles (depth >= 0)
      for (const org of organelles) {
        if (org.depth >= 0) drawOrganelle(org);
      }

      // Expressive blinking eyes, subtle blush, and cheerful/surprised/talking/screaming mouth!
      const isScreamingFace = audioState.isScreaming || cell.dragging;
      const isTalkingFace =
        !isScreamingFace && (audioState.isSpeaking || cell.mouthOpen > 0.14);
      const screamJitterX =
        isScreamingFace && !reducedMotion ? Math.sin(elapsed * 58) * 0.9 : 0;
      const screamJitterY =
        isScreamingFace && !reducedMotion ? Math.cos(elapsed * 64) * 0.7 : 0;
      const ex = lookX * 0.72 + screamJitterX;
      const ey = lookY * 0.62 - 2 + screamJitterY;
      const eyeOpen = isScreamingFace || cell.blinkAmount < 0.5;
      ctx.save();
      if (happyRatio > 0 || isScreamingFace) {
        ctx.fillStyle = isScreamingFace
          ? 'rgba(248, 113, 113, 0.34)'
          : `rgba(251, 146, 60, ${0.18 + happyRatio * 0.2})`;
        ctx.beginPath();
        ctx.ellipse(ex - 9, ey + 3.5, 3.2, 1.9, 0, 0, Math.PI * 2);
        ctx.ellipse(ex + 9, ey + 3.5, 3.2, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (eyeOpen) {
        const eyeR = isScreamingFace
          ? 2.75
          : cell.surprisedTimer > 0.08
            ? 2.45
            : 2.1;
        ctx.fillStyle = '#0a1f10';
        ctx.beginPath();
        ctx.arc(ex - 5.8, ey, eyeR, 0, Math.PI * 2);
        ctx.arc(ex + 5.8, ey, eyeR, 0, Math.PI * 2);
        ctx.fill();
        // Sparkling eye catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 6.4, ey - 0.8, 0.82, 0, Math.PI * 2);
        ctx.arc(ex + 5.2, ey - 0.8, 0.82, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#0a1f10';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 8, ey);
        ctx.lineTo(ex - 3.6, ey);
        ctx.moveTo(ex + 3.6, ey);
        ctx.lineTo(ex + 8, ey);
        ctx.stroke();
      }

      // Reactive mouth: wide screaming shout when grabbed, audio-synced open mouth on noise, O when tossed, :D smile when quiet!
      if (isScreamingFace) {
        const open = Math.max(0.76, cell.mouthOpen);
        const mx = ex;
        const my = ey + 6.4;
        const rx = 4.2 + open * 1.4;
        const ry = 4.2 + open * 2.5;
        ctx.save();
        ctx.fillStyle = '#24070e';
        ctx.strokeStyle = '#0a1f10';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tiny pink tongue peeking inside the screaming mouth
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(mx, my + ry * 0.72, rx * 0.72, ry * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (isTalkingFace) {
        const open = Math.min(1, Math.max(0.16, cell.mouthOpen));
        const mx = ex;
        const my = ey + 5.6;
        const rx = 2.6 + open * 2.0;
        const ry = 1.7 + open * 3.3;
        ctx.save();
        ctx.fillStyle = '#15311c';
        ctx.strokeStyle = '#0a1f10';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.ellipse(mx, my + ry * 0.75, rx * 0.68, ry * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (cell.surprisedTimer > 0.08) {
        ctx.strokeStyle = '#0a1f10';
        ctx.fillStyle = 'rgba(20, 83, 45, 0.72)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 5.5, 2.2, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(10, 31, 16, 0.8)';
        ctx.lineWidth = 1.45;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const smileDepth = 2.6 + happyRatio * 2.2;
        ctx.moveTo(ex - 3.8, ey + 4.4);
        ctx.quadraticCurveTo(ex, ey + 4.4 + smileDepth, ex + 3.8, ey + 4.4);
        ctx.stroke();
      }

      // Subtle animated sound-wave arcs next to the creature while vocalizing
      if (highDetail && (isScreamingFace || audioState.isSpeaking)) {
        const waveCount = isScreamingFace ? 3 : 2;
        const pulse = (elapsed * (isScreamingFace ? 6.5 : 3.6)) % 1;
        ctx.strokeStyle = isScreamingFace
          ? 'rgba(254, 202, 202, 0.72)'
          : 'rgba(217, 249, 157, 0.65)';
        ctx.lineWidth = isScreamingFace ? 1.5 : 1.15;
        ctx.lineCap = 'round';
        for (let i = 0; i < waveCount; i++) {
          const p = (pulse + i / waveCount) % 1;
          const rWave = cell.r + 6 + p * (isScreamingFace ? 16 : 10);
          ctx.globalAlpha = (1 - p) * (isScreamingFace ? 0.8 : 0.6);
          ctx.beginPath();
          ctx.arc(0, 0, rWave, -0.45, 0.45);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, rWave, Math.PI - 0.45, Math.PI + 0.45);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // Glossy 3D softbox specular highlights on cell membrane
      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.beginPath();
      ctx.ellipse(-cell.r * 0.36, -cell.r * 0.38, 6.2, 3.0, -0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath();
      ctx.arc(-cell.r * 0.56, -cell.r * 0.12, 2.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // end hero cell

      // Front-layer companion micro-cells
      for (const comp of companionsRef.current) {
        if (comp.depth >= 0.5) drawCompanion(comp, elapsed, happyRatio, highDetail);
      }

      ctx.restore(); // end liquid polygon clip

      // 3D Elliptical Liquid Meniscus Top Surface + Glowing Wavy Front Edge
      ctx.save();
      ctx.beginPath();
      const midWave = h[Math.floor(WAVE_NODES / 2)];
      ctx.ellipse(
        JAR_CX,
        LIQUID_BASE_Y + midWave * 0.45,
        (INNER_RIGHT - INNER_LEFT) / 2 + 1,
        7.5,
        (h[WAVE_NODES - 1] - h[0]) * 0.008,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = menGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 249, 157, 0.5)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Dynamic waving front crest highlight
      ctx.beginPath();
      for (let i = 0; i < WAVE_NODES; i++) {
        const px = INNER_LEFT + (i / (WAVE_NODES - 1)) * (INNER_RIGHT - INNER_LEFT);
        const py = LIQUID_BASE_Y + h[i] + 2.5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(236, 252, 203, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Tap-glass expanding refraction ripples
      const nextRipples: GlassRipple[] = [];
      for (const rp of ripplesRef.current) {
        rp.r += 110 * dt;
        rp.alpha -= 1.8 * dt;
        if (rp.alpha > 0.02 && rp.r < rp.maxR) {
          ctx.save();
          ctx.strokeStyle = `rgba(236, 252, 203, ${rp.alpha * 0.55})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          nextRipples.push(rp);
        }
      }
      ripplesRef.current = nextRipples;

      // ================================================================
      // 3D Glass Wall Thickness, Punt Base Lens & Studio Reflections
      // ================================================================
      // Thick left vertical glass wall band (cached)
      ctx.fillStyle = wallL;
      ctx.fillRect(OUTER_LEFT, BODY_TOP_Y - 10, GLASS_WALL + 4, BODY_BOTTOM_Y - BODY_TOP_Y + 20);

      // Thick right vertical glass wall Fresnel band (cached)
      ctx.fillStyle = wallR;
      ctx.fillRect(INNER_RIGHT - 2, BODY_TOP_Y - 10, GLASS_WALL + 4, BODY_BOTTOM_Y - BODY_TOP_Y + 20);

      // Thick curved glass dome base refraction (cached)
      ctx.fillStyle = puntGrad;
      ctx.fillRect(OUTER_LEFT, BODY_BOTTOM_Y - 16, OUTER_RIGHT - OUTER_LEFT, 32);

      // Inner bright glass lens arc at the base
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(JAR_CX, BODY_BOTTOM_Y - 46, 62, 0.28 * Math.PI, 0.72 * Math.PI);
      ctx.stroke();

      // Primary curved studio softbox highlight ribbon down left side (cached)
      ctx.fillStyle = specRibbon;
      ctx.beginPath();
      ctx.roundRect(OUTER_LEFT + 11, BODY_TOP_Y + 6, 15, BODY_BOTTOM_Y - BODY_TOP_Y - 26, 7);
      ctx.fill();

      // Secondary crisp thin highlight glint on right-front cylinder curve
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.roundRect(OUTER_RIGHT - 16, BODY_TOP_Y + 14, 4, BODY_BOTTOM_Y - BODY_TOP_Y - 38, 2);
      ctx.fill();

      // Curved shoulder window reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(OUTER_LEFT + 34, SHOULDER_Y + 16, 15, 5.5, -0.58, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // end glass interior clip

      // Crisp outer glass silhouette stroke (+ chromatic dispersion rim on realistic+)
      if (ultraGlass) {
        ctx.save();
        ctx.translate(-0.7, 0);
        traceJarPath(0);
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(0.7, 0);
        traceJarPath(0);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      traceJarPath(0);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.48)';
      ctx.lineWidth = 1.9;
      ctx.stroke();
      ctx.restore();

      // 3D Thick Glass Lip Collar + Subtle Threaded Rim Ridges (cached)
      ctx.save();
      ctx.fillStyle = lipGrad;
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.56)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(neckXStatic, NECK_TOP_Y - 5, neckWStatic, 11, 5);
      ctx.fill();
      ctx.stroke();

      // Secondary lower glass thread ring
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(JAR_CX, NECK_TOP_Y + 13, NECK_HALF_W + 0.5, 4.5, 0, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // Textured 3D Wooden Cork Stopper (cached)
      ctx.save();
      ctx.fillStyle = corkGrad;
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(JAR_CX - 31, NECK_TOP_Y - 3);
      ctx.lineTo(JAR_CX - 36, NECK_TOP_Y - 26);
      ctx.lineTo(JAR_CX + 36, NECK_TOP_Y - 26);
      ctx.lineTo(JAR_CX + 31, NECK_TOP_Y - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Natural cork grain pores
      for (const pore of corkPores) {
        ctx.fillStyle = `rgba(38, 20, 10, ${pore.a})`;
        ctx.beginPath();
        ctx.ellipse(JAR_CX + pore.x, pore.y, pore.r * 1.4, pore.r * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cork top beveled cap (cached)
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.ellipse(JAR_CX, NECK_TOP_Y - 26, 36, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 237, 213, 0.34)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      // Natural twine wrap & dangling brass specimen tag on the neck
      ctx.save();
      ctx.strokeStyle = '#9c7849';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(JAR_CX, NECK_TOP_Y + 19, NECK_HALF_W + 1, 5.2, 0, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#c8a36c';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(JAR_CX, NECK_TOP_Y + 18.2, NECK_HALF_W + 1, 5.2, 0, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      // Swinging brass tag charm on the right of the neck
      ctx.translate(JAR_CX + NECK_HALF_W - 2, NECK_TOP_Y + 21);
      ctx.rotate(shake.tagAngle + Math.sin(elapsed * 1.3) * 0.03);
      ctx.strokeStyle = '#b48a54';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(2, 13);
      ctx.stroke();

      ctx.fillStyle = tagGrad;
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.5)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(2, 19, 5.2, 6.8, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore(); // end jar shake transform

      if (canAnimate()) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const syncLoop = () => {
      if (canAnimate()) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(drawFrame);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    syncLoopRef.current = syncLoop;
    syncLoop();

    return () => {
      disposed = true;
      syncLoopRef.current = () => {};
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
  }, []);

  const toCanvasCoords = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const clampCellPos = (x: number, y: number) => {
    const r = cellRef.current.r;
    const houseRatio = Math.min(1, upgradesRef.current.cellsHousehold / 10);
    const floorY = INNER_BOTTOM_Y - houseRatio * 10;
    return {
      x: Math.max(INNER_LEFT + r + 3, Math.min(INNER_RIGHT - r - 3, x)),
      y: Math.max(LIQUID_BASE_Y + r + 4, Math.min(floorY - r - 2, y)),
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const p = toCanvasCoords(event);
    const cell = cellRef.current;
    const dist = Math.hypot(p.x - cell.x, p.y - cell.y);

    if (dist <= cell.r + 28) {
      cell.dragging = true;
      cell.pointerId = event.pointerId;
      cell.samples = [{ x: p.x, y: p.y, t: performance.now() }];
      const c = clampCellPos(p.x, p.y);
      cell.x = c.x;
      cell.y = c.y;
      cell.vx = 0;
      cell.vy = 0;
      clearNoiseTimerRef.current();
      audioRef.current?.startScream();
      event.currentTarget.setPointerCapture(event.pointerId);
    } else if (
      p.x >= OUTER_LEFT &&
      p.x <= OUTER_RIGHT &&
      p.y >= SHOULDER_Y &&
      p.y <= BODY_BOTTOM_Y
    ) {
      // Tap the glass! Send a ripple ring, shake the jar gently, slosh the liquid, and nudge the cell
      ripplesRef.current.push({ x: p.x, y: p.y, r: 4, maxR: 54, alpha: 0.95 });
      const dx = cell.x - p.x;
      const dy = cell.y - p.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      cell.vx += (dx / len) * 6.8;
      cell.vy += (dy / len) * 6.8;
      cell.surprisedTimer = 0.42;
      jarShakeRef.current.vel += p.x < JAR_CX ? -1.1 : 1.1;
      const idx = Math.max(0, Math.min(WAVE_NODES - 1, Math.round(((p.x - INNER_LEFT) / (INNER_RIGHT - INNER_LEFT)) * (WAVE_NODES - 1))));
      waveRef.current.v[idx] += 3.2;
      bubblesRef.current.push({
        x: Math.max(INNER_LEFT + 10, Math.min(INNER_RIGHT - 10, p.x)),
        y: Math.max(LIQUID_BASE_Y + 12, Math.min(INNER_BOTTOM_Y - 12, p.y)),
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.8 + Math.random() * 0.6,
        r: 2.2,
        alpha: 0.8,
        wobble: Math.random() * Math.PI * 2,
      });
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const p = toCanvasCoords(event);
    const cell = cellRef.current;
    cell.pointerX = p.x;
    cell.pointerY = p.y;
    cell.hovered = Math.hypot(p.x - cell.x, p.y - cell.y) <= cell.r + 28;

    if (!cell.dragging) return;
    const now = performance.now();
    const c = clampCellPos(p.x, p.y);
    const prevX = cell.x;
    const prevY = cell.y;
    const clampedX = p.x !== c.x;
    const clampedY = p.y !== c.y;
    cell.x = c.x;
    cell.y = c.y;
    cell.samples.push({ x: c.x, y: c.y, t: now });
    // Keep last 70ms for crisp, natural flick velocity
    while (cell.samples.length > 2 && now - cell.samples[0].t > 70) {
      cell.samples.shift();
    }
    // Stir liquid surface subtly while dragging
    const moveVx = c.x - prevX;
    const moveVy = c.y - prevY;
    if (Math.abs(moveVx) > 0.6) {
      const idx = Math.max(0, Math.min(WAVE_NODES - 1, Math.round(((c.x - INNER_LEFT) / (INNER_RIGHT - INNER_LEFT)) * (WAVE_NODES - 1))));
      waveRef.current.v[idx] += Math.max(-2.4, Math.min(2.4, moveVx * 0.14));
    }
    // Play glass-hitting sound when slamming the dragged creature into the jar wall
    const dragSpeed = Math.hypot(moveVx, moveVy);
    if ((clampedX || clampedY) && dragSpeed > 2.6) {
      const intensity = Math.min(1, dragSpeed / 12);
      audioRef.current?.playGlassHit(intensity);
      if (clampedX) {
        jarShakeRef.current.vel += p.x < c.x ? -intensity * 1.1 : intensity * 1.1;
        if (p.x < c.x) cell.wallFlatLeft = Math.max(cell.wallFlatLeft, 0.32 + intensity * 0.3);
        else cell.wallFlatRight = Math.max(cell.wallFlatRight, 0.32 + intensity * 0.3);
      }
      if (clampedY) {
        jarShakeRef.current.oy += p.y < c.y ? -intensity * 1.8 : intensity * 1.8;
        if (p.y < c.y) cell.wallFlatTop = Math.max(cell.wallFlatTop, 0.3 + intensity * 0.25);
        else cell.wallFlatBottom = Math.max(cell.wallFlatBottom, 0.32 + intensity * 0.3);
      }
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = cellRef.current;
    if (!cell.dragging) return;
    cell.dragging = false;
    audioRef.current?.stopScream();
    scheduleNoiseRef.current();
    try {
      if (cell.pointerId >= 0 && event.currentTarget.hasPointerCapture(cell.pointerId)) {
        event.currentTarget.releasePointerCapture(cell.pointerId);
      }
    } catch {
      // Safe guard for browsers releasing capture early
    }
    cell.pointerId = -1;

    const samples = cell.samples;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const elapsedSec = Math.max(0.012, (last.t - first.t) / 1000);
      const scale = 1 / (elapsedSec * 60);
      cell.vx = Math.max(-17, Math.min(17, (last.x - first.x) * scale * 1.15));
      cell.vy = Math.max(-17, Math.min(17, (last.y - first.y) * scale * 1.15));
      if (Math.hypot(cell.vx, cell.vy) > 4.5) {
        cell.surprisedTimer = 0.48;
      }
    }
    cell.samples = [];
  };

  const handlePointerLeave = () => {
    cellRef.current.hovered = false;
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Single cell organism jar"
      className="single-cell-jar-panel flex w-full max-w-[262px] flex-col items-center rounded-2xl border border-[#7fa84c]/45 px-3.5 pt-3.5 pb-3 text-center shadow-[inset_0_1px_0_rgba(217,249,157,0.18),0_20px_48px_rgba(0,0,0,0.78)] [contain:layout_paint]"
    >
      <div className="w-full border-b border-[#84a95a]/25 pb-2">
        <p className="text-[10px] font-bold tracking-[0.16em] text-[#c7e69b]/90 uppercase">
          Single Cell Organism
        </p>
        <p className="mt-0.5 font-['JetBrains_Mono'] text-xl font-bold tabular-nums text-[#ecfccb]">
          {formatMatter(singleCellOrganisms, notation)}
        </p>
        <p className="font-['JetBrains_Mono'] text-[11px] font-medium tabular-nums text-[#a3e635]/90">
          +{formatMatter(singleCellRatePerSec, notation)}/s
        </p>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        style={{ width: CANVAS_W, height: CANVAS_H }}
        className="mt-1 cursor-grab touch-none select-none active:cursor-grabbing"
        aria-label="Interactive 3D glass jar with a floating single cell — drag to toss or tap the glass"
      />
      <p className="text-[10px] tracking-wide text-amber-100/50">
        Drag to toss · Tap glass to ripple
      </p>
    </section>
  );
});
CellJarPanel.displayName = 'CellJarPanel';
