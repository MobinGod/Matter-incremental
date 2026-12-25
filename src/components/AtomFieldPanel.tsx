import React, { useEffect, useRef, useState } from 'react';
import { type BigNum } from '../utils/bignum';
import { GRAPHICS_PRESET_MAP, type GraphicsQuality } from '../utils/graphics';
import { formatMatter, type NotationMode } from '../utils/notation';

interface AtomFieldPanelProps {
  atoms: BigNum;
  notation: NotationMode;
  atomPulse: number;
  timeWarp: number;
  atomCap?: number;
  spawnIntervalSeconds?: number;
  autoCollectIntervalSeconds?: number | null;
  graphicsQuality?: GraphicsQuality;
  onCollectAtom: (clientX: number, clientY: number, count?: number) => void;
}

interface AtomParticle {
  id: number;
  nx: number;
  ny: number;
  phase: number;
  orbitTilt: number;
  spawnProgress: number;
}

const DEFAULT_MAX_ACTIVE_ATOMS = 10;
const DEFAULT_SPAWN_INTERVAL_SECONDS = 2;
const HOVER_RADIUS_PX = 22;

function createAtomPosition(): { nx: number; ny: number } {
  for (let attempt = 0; attempt < 20; attempt++) {
    const nx = 0.08 + Math.random() * 0.84;
    const ny = 0.16 + Math.random() * 0.7;
    // Keep clear of the top-left "atoms" readout box
    if (nx < 0.36 && ny < 0.38) continue;
    return { nx, ny };
  }
  return {
    nx: 0.44 + Math.random() * 0.46,
    ny: 0.25 + Math.random() * 0.6,
  };
}

export const AtomFieldPanel: React.FC<AtomFieldPanelProps> = ({
  atoms,
  notation,
  atomPulse,
  timeWarp,
  atomCap = DEFAULT_MAX_ACTIVE_ATOMS,
  spawnIntervalSeconds = DEFAULT_SPAWN_INTERVAL_SECONDS,
  autoCollectIntervalSeconds = null,
  graphicsQuality = 'high',
  onCollectAtom,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 540,
    height: 208,
  });
  const atomsListRef = useRef<AtomParticle[]>([]);
  const nextIdRef = useRef<number>(1);
  const mousePosRef = useRef<{ x: number; y: number } | null>(null);
  const timeWarpRef = useRef<number>(timeWarp);
  const atomCapRef = useRef<number>(atomCap);
  const spawnIntervalRef = useRef<number>(spawnIntervalSeconds);
  const autoCollectIntervalRef = useRef<number | null>(
    autoCollectIntervalSeconds
  );
  const graphicsQualityRef = useRef<GraphicsQuality>(graphicsQuality);
  const starsRef = useRef<
    Array<{ nx: number; ny: number; size: number; phase: number; speed: number }>
  >([]);
  const bokehRef = useRef<
    Array<{
      nx: number;
      ny: number;
      radius: number;
      phase: number;
      driftX: number;
      driftY: number;
      tint: string;
    }>
  >([]);
  const onCollectRef = useRef(onCollectAtom);
  const hoveringAtomRef = useRef<boolean>(false);

  const [isHoveringAtom, setIsHoveringAtom] = useState<boolean>(false);

  timeWarpRef.current = timeWarp;
  atomCapRef.current = Math.max(1, Math.floor(atomCap));
  spawnIntervalRef.current = Math.max(0.01, spawnIntervalSeconds);
  autoCollectIntervalRef.current = autoCollectIntervalSeconds;
  graphicsQualityRef.current = graphicsQuality;
  onCollectRef.current = onCollectAtom;

  useEffect(() => {
    const initialAtoms: AtomParticle[] = [];
    for (let i = 0; i < 3; i++) {
      const pos = createAtomPosition();
      initialAtoms.push({
        id: nextIdRef.current++,
        nx: pos.nx,
        ny: pos.ny,
        phase: Math.random() * Math.PI * 2,
        orbitTilt: (Math.random() - 0.5) * 1.1,
        spawnProgress: 0,
      });
    }
    atomsListRef.current = initialAtoms;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let resizeRafId = 0;

    const stars: Array<{
      nx: number;
      ny: number;
      size: number;
      phase: number;
      speed: number;
    }> = [];
    for (let i = 0; i < 120; i++) {
      stars.push({
        nx: Math.random(),
        ny: Math.random(),
        size: 0.65 + Math.random() * 1.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2.4,
      });
    }
    starsRef.current = stars;

    const bokehTints = [
      'rgba(226, 232, 240, 0.1)',
      'rgba(254, 243, 199, 0.09)',
      'rgba(186, 230, 253, 0.09)',
      'rgba(199, 210, 254, 0.08)',
    ];
    bokehRef.current = Array.from({ length: 20 }, (_, i) => ({
      nx: Math.random(),
      ny: Math.random(),
      radius: 16 + Math.random() * 34,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 14,
      driftY: (Math.random() - 0.5) * 9,
      tint: bokehTints[i % bokehTints.length],
    }));

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const preset = GRAPHICS_PRESET_MAP[graphicsQualityRef.current];
      const dpr = Math.min(window.devicePixelRatio || 1, preset.maxDpr);
      const nextWidth = Math.floor(rect.width * dpr);
      const nextHeight = Math.floor(rect.height * dpr);
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width: rect.width, height: rect.height };
    };

    const scheduleSizeUpdate = () => {
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        updateSize();
      });
    };

    updateSize();
    const targetElement = canvas.parentElement ?? canvas;
    const resizeObserver = new ResizeObserver(scheduleSizeUpdate);
    resizeObserver.observe(targetElement);
    window.addEventListener('resize', scheduleSizeUpdate);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let spawnAccumulator = 0;
    let autoCollectAccumulator = 0;
    let pendingAutoSpawns = 0;
    let lastMaxDpr = GRAPHICS_PRESET_MAP[graphicsQualityRef.current].maxDpr;

    const collectAtomAt = (px: number, py: number, collectCount = 1) => {
      const rect = canvas.getBoundingClientRect();
      onCollectRef.current(rect.left + px, rect.top + py, collectCount);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (!reducedMotion) {
        elapsed += dt;
      }

      const warpFactor = Math.min(1_000_000, Math.max(1, timeWarpRef.current));
      let activeCount = atomsListRef.current.length;
      const cap = atomCapRef.current;
      const autoInterval = autoCollectIntervalRef.current;
      const spawnInterval = spawnIntervalRef.current;

      if (autoInterval !== null && autoInterval > 0) {
        spawnAccumulator += dt * warpFactor;
        const readySpawns = Math.floor(spawnAccumulator / spawnInterval);
        if (readySpawns > 0) {
          spawnAccumulator -= readySpawns * spawnInterval;
          const visualToAdd = Math.min(readySpawns, Math.max(0, cap - activeCount));
          for (let i = 0; i < visualToAdd; i++) {
            const pos = createAtomPosition();
            atomsListRef.current.push({
              id: nextIdRef.current++,
              nx: pos.nx,
              ny: pos.ny,
              phase: Math.random() * Math.PI * 2,
              orbitTilt: (Math.random() - 0.5) * 1.1,
              spawnProgress: 0,
            });
            activeCount += 1;
          }
          const overflow = readySpawns - visualToAdd;
          if (overflow > 0) {
            pendingAutoSpawns += overflow;
          }
        }
      } else {
        pendingAutoSpawns = 0;
        if (activeCount < cap) {
          spawnAccumulator += dt * warpFactor;
          while (spawnAccumulator >= spawnInterval && activeCount < cap) {
            spawnAccumulator -= spawnInterval;
            const pos = createAtomPosition();
            atomsListRef.current.push({
              id: nextIdRef.current++,
              nx: pos.nx,
              ny: pos.ny,
              phase: Math.random() * Math.PI * 2,
              orbitTilt: (Math.random() - 0.5) * 1.1,
              spawnProgress: 0,
            });
            activeCount += 1;
          }
          if (activeCount >= cap) {
            spawnAccumulator = 0;
          }
        } else {
          spawnAccumulator = 0;
        }
      }

      if (autoInterval !== null && autoInterval > 0) {
        autoCollectAccumulator += dt * warpFactor;
        if (autoCollectAccumulator >= autoInterval) {
          autoCollectAccumulator = autoCollectAccumulator % autoInterval;
          const { width: fieldW, height: fieldH } = sizeRef.current;
          const activeAtoms = atomsListRef.current;
          if (activeAtoms.length > 0) {
            const extra = pendingAutoSpawns;
            pendingAutoSpawns = 0;
            const totalCollected = activeAtoms.length + extra;
            atomsListRef.current = [];
            collectAtomAt(fieldW * 0.55, fieldH * 0.5, totalCollected);
          } else if (pendingAutoSpawns > 0) {
            const extra = pendingAutoSpawns;
            pendingAutoSpawns = 0;
            collectAtomAt(fieldW * 0.55, fieldH * 0.5, extra);
          }
        }
      } else {
        autoCollectAccumulator = 0;
      }

      const preset = GRAPHICS_PRESET_MAP[graphicsQualityRef.current];
      if (preset.maxDpr !== lastMaxDpr) {
        lastMaxDpr = preset.maxDpr;
        updateSize();
      }
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      if (!preset.enableRadialBgShades) {
        ctx.fillStyle = '#151721';
        ctx.fillRect(0, 0, width, height);
      } else {
        // Shifting multi-tone dark grey / smoky slate base gradient
        const shadeShift = Math.sin(elapsed * 0.55) * 0.5 + 0.5;
        const bgGrad = ctx.createLinearGradient(
          width * (0.1 + shadeShift * 0.2),
          0,
          width * (0.9 - shadeShift * 0.2),
          height
        );
        const isInsanePlus =
          preset.id === 'insane' ||
          preset.id === 'realistic' ||
          preset.id === 'ultra-realistic' ||
          preset.id === 'real-life';
        bgGrad.addColorStop(0, isInsanePlus ? '#0d0f1a' : '#13151d');
        bgGrad.addColorStop(0.32, shadeShift > 0.5 ? '#262936' : '#1e212c');
        bgGrad.addColorStop(0.68, shadeShift > 0.5 ? '#2d3140' : '#232631');
        bgGrad.addColorStop(1, isInsanePlus ? '#0b0c15' : '#121319');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // Soft waving shade halo drifting close to the top-left small "atoms" panel
        const badgeWaveX = width * (0.18 + Math.sin(elapsed * 0.9) * 0.08);
        const badgeWaveY = height * (0.2 + Math.cos(elapsed * 0.72) * 0.07);
        const badgeShade = ctx.createRadialGradient(
          badgeWaveX,
          badgeWaveY,
          8,
          badgeWaveX,
          badgeWaveY,
          Math.max(width, height) * (isInsanePlus ? 0.54 : 0.42)
        );
        badgeShade.addColorStop(
          0,
          preset.id === 'real-life'
            ? 'rgba(226, 232, 240, 0.38)'
            : preset.id === 'ultra-realistic'
              ? 'rgba(226, 232, 240, 0.36)'
              : preset.id === 'realistic' || preset.id === 'insane'
                ? 'rgba(203, 213, 225, 0.34)'
                : preset.id === 'ultra'
                  ? 'rgba(180, 194, 214, 0.27)'
                  : 'rgba(148, 163, 184, 0.22)'
        );
        badgeShade.addColorStop(0.45, 'rgba(71, 85, 105, 0.14)');
        badgeShade.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = badgeShade;
        ctx.fillRect(0, 0, width, height);

        // Secondary deep-shade drift sweeping across the panel
        const driftX = width * (0.52 + Math.cos(elapsed * 0.65) * 0.28);
        const driftY = height * (0.45 + Math.sin(elapsed * 0.5) * 0.18);
        const darkShade = ctx.createRadialGradient(
          driftX,
          driftY,
          12,
          driftX,
          driftY,
          Math.max(width, height) * 0.46
        );
        darkShade.addColorStop(0, 'rgba(10, 11, 18, 0.42)');
        darkShade.addColorStop(0.55, 'rgba(30, 32, 46, 0.2)');
        darkShade.addColorStop(1, 'rgba(10, 11, 18, 0)');
        ctx.fillStyle = darkShade;
        ctx.fillRect(0, 0, width, height);
      }

      // Volumetric diagonal light shafts on ULTRA-REALISTIC & REAL LIFE
      if (preset.lightShafts) {
        const shaftCount = preset.id === 'real-life' ? 3 : 2;
        for (let s = 0; s < shaftCount; s++) {
          const sx = width * (0.14 + s * 0.28 + Math.sin(elapsed * 0.28 + s * 1.7) * 0.05);
          const shaftGrad = ctx.createLinearGradient(sx, 0, sx + width * 0.18, height);
          const baseAlpha = preset.id === 'real-life' ? 0.11 : 0.075;
          shaftGrad.addColorStop(0, `rgba(241, 245, 249, ${baseAlpha})`);
          shaftGrad.addColorStop(0.55, `rgba(203, 213, 225, ${baseAlpha * 0.45})`);
          shaftGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = shaftGrad;
          ctx.beginPath();
          ctx.moveTo(sx - 24, 0);
          ctx.lineTo(sx + 58, 0);
          ctx.lineTo(sx + width * 0.22 + 90, height);
          ctx.lineTo(sx + width * 0.22 - 42, height);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Soft depth-of-field bokeh orbs on REALISTIC, ULTRA-REALISTIC, and REAL LIFE
      if (preset.bokehCount > 0) {
        const bokehList = bokehRef.current;
        const limit = Math.min(preset.bokehCount, bokehList.length);
        for (let i = 0; i < limit; i++) {
          const b = bokehList[i];
          const bx =
            b.nx * width +
            (reducedMotion ? 0 : Math.sin(elapsed * 0.35 + b.phase) * b.driftX);
          const by =
            b.ny * height +
            (reducedMotion ? 0 : Math.cos(elapsed * 0.28 + b.phase) * b.driftY);
          const bGrad = ctx.createRadialGradient(bx, by, b.radius * 0.12, bx, by, b.radius);
          bGrad.addColorStop(0, b.tint);
          bGrad.addColorStop(0.75, b.tint.replace(/[\d.]+\)$/, '0.03)'));
          bGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Twinkling starfield dust on ULTRA through REAL LIFE
      if (preset.starCount > 0) {
        const starList = starsRef.current;
        const limit = Math.min(preset.starCount, starList.length);
        const isHighReal =
          preset.id === 'realistic' ||
          preset.id === 'ultra-realistic' ||
          preset.id === 'real-life';
        for (let i = 0; i < limit; i++) {
          const s = starList[i];
          const twinkle = reducedMotion
            ? 0.65
            : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
          const sx = s.nx * width;
          const safeHeight = Math.max(1, height);
          const sy = (s.ny * safeHeight + elapsed * 3.2 * (s.size * 0.45)) % safeHeight;
          ctx.globalAlpha =
            twinkle *
            (preset.id === 'real-life'
              ? 0.94
              : isHighReal
                ? 0.88
                : preset.id === 'insane'
                  ? 0.85
                  : 0.58);
          ctx.fillStyle =
            isHighReal && i % 5 === 0
              ? '#fef3c7'
              : isHighReal && i % 7 === 0
                ? '#bae6fd'
                : '#f1f5f9';
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Layered waving shades flowing from near the small "atoms" panel down across the field
      const waveConfigs = [
        {
          baseY: height * 0.18,
          amp: 10,
          freq: 0.017,
          speed: 0.92,
          fillTop: 'rgba(148, 163, 184, 0.16)',
          fillBottom: 'rgba(15, 23, 42, 0.06)',
          stroke: 'rgba(226, 232, 240, 0.2)',
        },
        {
          baseY: height * 0.31,
          amp: 12,
          freq: 0.013,
          speed: -0.78,
          fillTop: 'rgba(71, 85, 105, 0.2)',
          fillBottom: 'rgba(15, 17, 26, 0.12)',
          stroke: 'rgba(203, 213, 225, 0.18)',
        },
        {
          baseY: height * 0.46,
          amp: 13,
          freq: 0.015,
          speed: 1.05,
          fillTop: 'rgba(148, 163, 184, 0.14)',
          fillBottom: 'rgba(23, 25, 36, 0.1)',
          stroke: 'rgba(226, 232, 240, 0.15)',
        },
        {
          baseY: height * 0.62,
          amp: 15,
          freq: 0.011,
          speed: -0.82,
          fillTop: 'rgba(203, 213, 225, 0.1)',
          fillBottom: 'rgba(15, 17, 26, 0.16)',
          stroke: 'rgba(241, 245, 249, 0.16)',
        },
        {
          baseY: height * 0.77,
          amp: 10,
          freq: 0.02,
          speed: 1.32,
          fillTop: 'rgba(100, 116, 139, 0.14)',
          fillBottom: 'rgba(10, 11, 16, 0.24)',
          stroke: 'rgba(255, 255, 255, 0.14)',
        },
      ];

      const activeWaves =
        preset.waveLayers > 0 ? waveConfigs.slice(0, preset.waveLayers) : [];
      const waveStep = preset.waveStepPx;

      for (const wave of activeWaves) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += waveStep) {
          const y =
            wave.baseY +
            Math.sin(x * wave.freq + elapsed * wave.speed) * wave.amp +
            Math.cos(x * wave.freq * 0.55 - elapsed * wave.speed * 0.6) *
              (wave.amp * 0.42);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        const waveGrad = ctx.createLinearGradient(0, wave.baseY - wave.amp, 0, height);
        waveGrad.addColorStop(0, wave.fillTop);
        waveGrad.addColorStop(0.5, wave.fillBottom);
        waveGrad.addColorStop(1, 'rgba(12, 13, 19, 0.04)');
        ctx.fillStyle = waveGrad;
        ctx.fill();

        ctx.beginPath();
        for (let x = 0; x <= width; x += waveStep) {
          const y =
            wave.baseY +
            Math.sin(x * wave.freq + elapsed * wave.speed) * wave.amp +
            Math.cos(x * wave.freq * 0.55 - elapsed * wave.speed * 0.6) *
              (wave.amp * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave.stroke;
        ctx.lineWidth =
          preset.id === 'real-life'
            ? 1.5
            : preset.id === 'ultra-realistic'
              ? 1.45
              : preset.id === 'realistic' || preset.id === 'insane'
                ? 1.35
                : 1;
        ctx.stroke();
      }

      const mouse = mousePosRef.current;
      let hoveredAny = false;
      const survivingAtoms: AtomParticle[] = [];

      for (const atom of atomsListRef.current) {
        const floatX = reducedMotion
          ? 0
          : Math.cos(elapsed * 1.1 + atom.phase) * 4;
        const floatY = reducedMotion
          ? 0
          : Math.sin(elapsed * 1.7 + atom.phase) * 5;
        const px = atom.nx * width + floatX;
        const py = atom.ny * height + floatY;

        atom.spawnProgress = Math.min(1, atom.spawnProgress + dt * 3.8);

        if (mouse) {
          const dx = mouse.x - px;
          const dy = mouse.y - py;
          if (dx * dx + dy * dy <= HOVER_RADIUS_PX * HOVER_RADIUS_PX) {
            hoveredAny = true;
            collectAtomAt(px, py);
            continue;
          }
        }

        const t = atom.spawnProgress;
        const appearScale = t < 1 ? 0.3 + 0.7 * (1 - Math.pow(1 - t, 3)) : 1;
        const pulse = reducedMotion
          ? 1
          : 0.92 + 0.1 * Math.sin(elapsed * 3.4 + atom.phase);
        const scale = appearScale * pulse;

        ctx.save();
        ctx.translate(px, py);

        // Soft white radial glow (skipped on LOW for max FPS)
        const isAtomRich =
          preset.id === 'insane' ||
          preset.id === 'realistic' ||
          preset.id === 'ultra-realistic' ||
          preset.id === 'real-life';
        if (preset.enableRadialBgShades) {
          const glowRadius =
            (preset.id === 'real-life'
              ? 24
              : preset.id === 'ultra-realistic'
                ? 23
                : preset.id === 'realistic'
                  ? 22
                  : preset.id === 'insane'
                    ? 21
                    : preset.id === 'ultra'
                      ? 18
                      : 15) * scale;
          const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, glowRadius);
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          glow.addColorStop(
            0.35,
            isAtomRich
              ? 'rgba(226, 232, 240, 0.64)'
              : 'rgba(241, 245, 249, 0.45)'
          );
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Orbiting electron ring
        ctx.save();
        ctx.rotate(atom.orbitTilt);
        ctx.strokeStyle = isAtomRich
          ? 'rgba(255, 255, 255, 0.72)'
          : 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = isAtomRich ? 1.18 : 0.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9.5 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();

        const orbitAngle = elapsed * 3.2 + atom.phase;
        const ex = Math.cos(orbitAngle) * 9.5 * scale;
        const ey = Math.sin(orbitAngle) * 4.2 * scale;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.arc(ex, ey, 1.3 * scale, 0, Math.PI * 2);
        ctx.fill();

        // Dual crossed ring on INSANE preset
        if (preset.extraAtomRing) {
          ctx.rotate(Math.PI * 0.55);
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(0, 0, 11.5 * scale, 4.4 * scale, 0, 0, Math.PI * 2);
          ctx.stroke();

          const angle2 = -elapsed * 2.6 + atom.phase * 1.4;
          const e2x = Math.cos(angle2) * 11.5 * scale;
          const e2y = Math.sin(angle2) * 4.4 * scale;
          ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
          ctx.beginPath();
          ctx.arc(e2x, e2y, 1.15 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Bright glowing white atom core
        if (preset.enableCanvasGlow) {
          ctx.shadowBlur = Math.round(12 * preset.shadowBlurScale);
          ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 3.6 * scale, 0, Math.PI * 2);
        ctx.fill();

        // Optical cross lens-flare glint on ULTRA-REALISTIC & REAL LIFE
        if (preset.coreFlare) {
          ctx.shadowBlur = 0;
          const flareLen = (preset.id === 'real-life' ? 17 : 13) * scale;
          const flareGradH = ctx.createLinearGradient(-flareLen, 0, flareLen, 0);
          flareGradH.addColorStop(0, 'rgba(255, 255, 255, 0)');
          flareGradH.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
          flareGradH.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.strokeStyle = flareGradH;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(-flareLen, 0);
          ctx.lineTo(flareLen, 0);
          ctx.stroke();

          const flareGradV = ctx.createLinearGradient(0, -flareLen * 0.72, 0, flareLen * 0.72);
          flareGradV.addColorStop(0, 'rgba(255, 255, 255, 0)');
          flareGradV.addColorStop(0.5, 'rgba(224, 242, 254, 0.65)');
          flareGradV.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.strokeStyle = flareGradV;
          ctx.beginPath();
          ctx.moveTo(0, -flareLen * 0.72);
          ctx.lineTo(0, flareLen * 0.72);
          ctx.stroke();
        }

        ctx.restore();
        survivingAtoms.push(atom);
      }

      atomsListRef.current = survivingAtoms;

      if (hoveredAny !== hoveringAtomRef.current) {
        hoveringAtomRef.current = hoveredAny;
        setIsHoveringAtom(hoveredAny);
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', scheduleSizeUpdate);
    };
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mousePosRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handleMouseLeave = () => {
    mousePosRef.current = null;
    if (hoveringAtomRef.current) {
      hoveringAtomRef.current = false;
      setIsHoveringAtom(false);
    }
  };

  return (
    <div className="relative h-full min-h-[215px] w-full overflow-hidden rounded-xl border border-slate-300/25 bg-[#202229] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_32px_rgba(0,0,0,0.58)]">
      {/* Small "atoms" counter UI inside the small greyish waving panel */}
      <div
        aria-label="Atoms balance"
        className="atom-badge-shade-wave pointer-events-none absolute top-2.5 left-2.5 z-10 overflow-hidden rounded-lg border border-slate-300/25 px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_20px_rgba(0,0,0,0.62)] backdrop-blur-xs"
      >
        <div className="relative flex items-baseline gap-2.5">
          <span className="text-[11px] font-medium tracking-wide text-slate-300/85">
            atoms
          </span>
          <span className="font-['JetBrains_Mono'] text-sm font-semibold tabular-nums text-white sm:text-base">
            {formatMatter(atoms, notation)}
          </span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onMouseEnter={handleMouseMove}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label="Greyish waving atom field. Hover your mouse over glowing white atoms to collect them."
        className={`absolute inset-0 block h-full w-full ${
          isHoveringAtom ? 'cursor-pointer' : 'cursor-crosshair'
        }`}
      />
    </div>
  );
};
