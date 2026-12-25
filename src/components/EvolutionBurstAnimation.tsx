import React, { useEffect, useRef } from 'react';
import { GRAPHICS_PRESET_MAP, type GraphicsQuality } from '../utils/graphics';

interface EvolutionBurstAnimationProps {
  tier: number;
  graphicsQuality: GraphicsQuality;
  onComplete: () => void;
}

interface BioCell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  wobblePhase: number;
  wobbleSpeed: number;
  hue: string;
  nucleusColor: string;
  alpha: number;
  splitAt: number;
  hasSplit: boolean;
  organelles: Array<{ angle: number; dist: number; size: number }>;
}

interface Spore {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  twinklePhase: number;
}

const DURATION_MS = 2800;

const CELL_PALETTES = [
  { hull: 'rgba(134, 239, 172, 0.55)', nucleus: '#4ade80' },
  { hull: 'rgba(190, 242, 100, 0.58)', nucleus: '#a3e635' },
  { hull: 'rgba(52, 211, 153, 0.52)', nucleus: '#10b981' },
  { hull: 'rgba(253, 224, 71, 0.48)', nucleus: '#eab308' },
  { hull: 'rgba(167, 243, 208, 0.5)', nucleus: '#6ee7b7' },
] as const;

const SPORE_COLORS = [
  '#bef264',
  '#86efac',
  '#4ade80',
  '#fde047',
  '#d9f99d',
  '#f59e0b',
] as const;

function createCell(
  x: number,
  y: number,
  angle: number,
  speed: number,
  radius: number,
  allowSplit: boolean
): BioCell {
  const palette = CELL_PALETTES[Math.floor(Math.random() * CELL_PALETTES.length)];
  const orgCount = 2 + Math.floor(Math.random() * 3);
  const organelles = Array.from({ length: orgCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: 0.25 + Math.random() * 0.42,
    size: 0.1 + Math.random() * 0.1,
  }));

  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: radius * 0.45,
    maxRadius: radius,
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSpeed: 4 + Math.random() * 3.5,
    hue: palette.hull,
    nucleusColor: palette.nucleus,
    alpha: 0.96,
    splitAt: allowSplit ? 0.24 + Math.random() * 0.24 : 99,
    hasSplit: false,
    organelles,
  };
}

export const EvolutionBurstAnimation: React.FC<EvolutionBurstAnimationProps> = ({
  tier,
  graphicsQuality,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const graphicsRef = useRef<GraphicsQuality>(graphicsQuality);
  graphicsRef.current = graphicsQuality;

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) {
      const timer = window.setTimeout(() => onCompleteRef.current(), 1300);
      return () => window.clearTimeout(timer);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initialPreset = GRAPHICS_PRESET_MAP[graphicsRef.current];
    let lastMaxDpr = initialPreset.maxDpr;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, lastMaxDpr);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    const cellCount =
      initialPreset.id === 'low'
        ? 14
        : initialPreset.id === 'medium'
          ? 24
          : initialPreset.id === 'high'
            ? 38
            : initialPreset.id === 'ultra'
              ? 54
              : initialPreset.id === 'insane'
                ? 74
                : initialPreset.id === 'realistic'
                  ? 88
                  : initialPreset.id === 'ultra-realistic'
                    ? 104
                    : 120;
    const maxCellsAfterSplit = Math.max(140, Math.round(cellCount * 1.45));
    const sporeCount =
      initialPreset.id === 'low'
        ? 18
        : initialPreset.id === 'medium'
          ? 42
          : initialPreset.id === 'high'
            ? 78
            : initialPreset.id === 'ultra'
              ? 115
              : initialPreset.id === 'insane'
                ? 165
                : initialPreset.id === 'realistic'
                  ? 195
                  : initialPreset.id === 'ultra-realistic'
                    ? 235
                    : 280;

    const cells: BioCell[] = [];
    for (let i = 0; i < cellCount; i++) {
      const angle = (Math.PI * 2 * i) / cellCount + (Math.random() - 0.5) * 0.45;
      const speed = 2.6 + Math.random() * 8.2;
      const radius = 9 + Math.random() * 19;
      cells.push(
        createCell(
          cx,
          cy,
          angle,
          speed,
          radius,
          initialPreset.id !== 'low' && i % 3 === 0
        )
      );
    }

    const spores: Spore[] = [];
    for (let i = 0; i < sporeCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 11.5;
      spores.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.4 + Math.random() * 3.4,
        alpha: 0.95,
        decay: 0.006 + Math.random() * 0.011,
        color: SPORE_COLORS[i % SPORE_COLORS.length],
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }

    const startTime = performance.now();
    let rafId = 0;

    const drawFrame = (now: number) => {
      const preset = GRAPHICS_PRESET_MAP[graphicsRef.current];
      if (preset.maxDpr !== lastMaxDpr) {
        lastMaxDpr = preset.maxDpr;
        resize();
      }

      const elapsedMs = now - startTime;
      const t = Math.min(1, elapsedMs / DURATION_MS);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const centerX = width / 2;
      const centerY = height / 2;
      const maxDim = Math.hypot(width, height);

      ctx.clearRect(0, 0, width, height);

      // Soft emerald-lime-amber central flash at ignition
      const flashAlpha = Math.max(0, 1 - t * 2.2) * (preset.id === 'low' ? 0.35 : 0.65);
      if (flashAlpha > 0.01) {
        const flashR = maxDim * (0.14 + t * 0.65);
        const flashGrad = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          flashR
        );
        flashGrad.addColorStop(0, `rgba(236, 252, 203, ${flashAlpha})`);
        flashGrad.addColorStop(0.28, `rgba(132, 204, 22, ${flashAlpha * 0.65})`);
        flashGrad.addColorStop(0.62, `rgba(22, 101, 52, ${flashAlpha * 0.28})`);
        flashGrad.addColorStop(1, 'rgba(20, 83, 45, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Organic wobbly membrane shockwave rings
      const ringCount = preset.id === 'low' ? 1 : 3;
      for (let r = 0; r < ringCount; r++) {
        const delay = r * 0.08;
        const rt = Math.max(0, Math.min(1, (t - delay) / (0.68 - r * 0.06)));
        if (rt <= 0 || rt >= 1) continue;
        const eased = 1 - Math.pow(1 - rt, 3);
        const baseRadius = 18 + eased * maxDim * (0.48 - r * 0.08);
        const ringAlpha = (1 - rt) * (0.72 - r * 0.14);

        ctx.save();
        ctx.globalAlpha = ringAlpha;
        ctx.beginPath();
        const segs = preset.id === 'low' ? 40 : 72;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const wobble =
            Math.sin(a * (7 + r * 2) + elapsedMs * 0.008) * (5 + r * 3) +
            Math.cos(a * 4 - elapsedMs * 0.006) * 4;
          const rr = baseRadius + wobble;
          const px = centerX + Math.cos(a) * rr;
          const py = centerY + Math.sin(a) * rr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle =
          r === 0 ? '#bef264' : r === 1 ? '#4ade80' : '#fbbf24';
        ctx.lineWidth = Math.max(1.2, (1 - rt) * (4.5 - r));
        if (preset.enableCanvasGlow) {
          ctx.shadowBlur = Math.round(14 * preset.shadowBlurScale);
          ctx.shadowColor = ctx.strokeStyle;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Spores & life pollen motes
      for (const s of spores) {
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.972;
        s.vy = s.vy * 0.972 - 0.015;
        s.alpha -= s.decay;
        if (s.alpha <= 0.02 || t > 0.96) continue;
        const twinkle = 0.6 + 0.4 * Math.sin(elapsedMs * 0.012 + s.twinklePhase);
        ctx.save();
        ctx.globalAlpha = s.alpha * twinkle * (1 - Math.max(0, (t - 0.72) / 0.28));
        ctx.fillStyle = s.color;
        if (preset.enableCanvasGlow) {
          ctx.shadowBlur = Math.round(9 * preset.shadowBlurScale);
          ctx.shadowColor = s.color;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Exploding & dividing living cells
      const newborn: BioCell[] = [];
      for (const c of cells) {
        c.x += c.vx;
        c.y += c.vy;
        c.vx *= 0.968;
        c.vy *= 0.968;
        c.radius += (c.maxRadius - c.radius) * 0.14;
        c.alpha = Math.max(0, 1 - Math.pow(t, 2.2));

        // Mitosis split mid-flight
        if (
          !c.hasSplit &&
          t >= c.splitAt &&
          cells.length + newborn.length < maxCellsAfterSplit
        ) {
          c.hasSplit = true;
          const baseAngle = Math.atan2(c.vy, c.vx);
          const speed = Math.hypot(c.vx, c.vy) * 0.85;
          newborn.push(
            createCell(
              c.x,
              c.y,
              baseAngle + 0.55,
              speed,
              Math.max(6, c.maxRadius * 0.68),
              false
            )
          );
          c.maxRadius = Math.max(6, c.maxRadius * 0.76);
        }

        if (c.alpha <= 0.02) continue;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.globalAlpha = c.alpha;

        // Outer translucent cell membrane with slight organic pulse
        const wobX = 1 + Math.sin(elapsedMs * 0.001 * c.wobbleSpeed + c.wobblePhase) * 0.09;
        const wobY = 1 + Math.cos(elapsedMs * 0.001 * c.wobbleSpeed + c.wobblePhase) * 0.09;
        ctx.scale(wobX, wobY);

        if (preset.enableCanvasGlow) {
          ctx.shadowBlur = Math.round(12 * preset.shadowBlurScale);
          ctx.shadowColor = c.nucleusColor;
        }

        ctx.fillStyle = c.hue;
        ctx.strokeStyle = 'rgba(236, 252, 203, 0.72)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny drifting organelles inside cell
        if (preset.id !== 'low') {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(254, 249, 195, 0.75)';
          for (const org of c.organelles) {
            const oa = org.angle + elapsedMs * 0.002;
            const ox = Math.cos(oa) * c.radius * org.dist;
            const oy = Math.sin(oa) * c.radius * org.dist;
            ctx.beginPath();
            ctx.arc(ox, oy, c.radius * org.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Glowing central nucleus
        ctx.fillStyle = c.nucleusColor;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius * 0.36, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glossy highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(-c.radius * 0.3, -c.radius * 0.3, c.radius * 0.16, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
      if (newborn.length > 0) {
        cells.push(...newborn);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        onCompleteRef.current();
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="evolution-burst-banner relative z-10 flex flex-col items-center px-4 text-center">
        <span className="font-['JetBrains_Mono'] text-xs font-bold tracking-[0.28em] text-[#d9f99d] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          Tier {tier}
        </span>
        <span className="mt-1 text-3xl font-black tracking-[0.22em] text-[#ecfccb] drop-shadow-[0_4px_24px_rgba(101,163,13,0.9)] sm:text-5xl">
          EVOLVED
        </span>
        <span className="mt-2 text-xs font-medium tracking-wide text-amber-100/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-sm">
          {tier === 1
            ? 'Glitch stabilized · Life begins'
            : 'Glitch stabilized · Life adapts'}
        </span>
      </div>
    </div>
  );
};
