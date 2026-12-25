import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { type BigNum, gteBigNum } from '../utils/bignum';
import {
  HYPER_GROWTH_DEFINITIONS,
  HYPER_GROWTH_TIER5_GATE_LEVEL,
  type HyperGrowthDefinition,
  type HyperGrowthId,
  type HyperGrowthPrereqStatus,
  type HyperGrowthState,
  canChargeHyperGrowth,
  formatHyperDuration,
  formatHyperGrowthEffect,
  formatHyperGrowthLevel,
  getHyperGrowthBandInfo,
  getHyperGrowthBuyMax,
  getHyperGrowthLevelDurationSec,
  getHyperGrowthScCost,
  isHyperGrowthMilestoneMet,
} from '../utils/hyperGrowth';
import { type NotationMode, formatMatter } from '../utils/notation';

interface HyperGrowthPanelProps {
  hyperGrowth: HyperGrowthState;
  singleCellOrganisms: BigNum;
  prereqs: HyperGrowthPrereqStatus;
  notation: NotationMode;
  infiniteCurrencies: boolean;
  timeWarp: number;
  gameSpeedMult: number;
  onBuyHyperGrowth: (id: HyperGrowthId, buyMax?: boolean) => void;
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  vx: number;
  vy: number;
  color: string;
  cross: boolean;
}

interface EnergyStream {
  side: -1 | 1;
  y: number;
  t: number;
  speed: number;
  len: number;
  color: string;
}

/**
 * Lightweight, optimized Chapter 1 cosmic canvas (~30fps cap, auto-pauses when
 * tab is hidden or scrolled offscreen, single static frame under low FX / reduced motion).
 */
const CosmicBackdropCanvas = memo(function CosmicBackdropCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const palette = ['#f5d0fe', '#e9d5ff', '#ffffff', '#c084fc', '#7dd3fc', '#fde68a'];
    const stars: StarParticle[] = Array.from({ length: 48 }, (_, i) => {
      const r = i % 8 === 0 ? 1.6 + Math.random() * 0.7 : 0.6 + Math.random() * 1.0;
      return {
        x: Math.random(),
        y: Math.random(),
        r,
        alpha: 0.28 + Math.random() * 0.68,
        twinkleSpeed: 0.8 + Math.random() * 2.0,
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.007,
        vy: -0.003 - Math.random() * 0.006,
        color: palette[i % palette.length],
        cross: i % 10 === 0,
      };
    });

    const streams: EnergyStream[] = Array.from({ length: 12 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      y: 0.14 + Math.random() * 0.72,
      t: Math.random(),
      speed: 0.16 + Math.random() * 0.2,
      len: 26 + Math.random() * 40,
      color: i % 3 === 0 ? 'rgba(125, 211, 252, 0.55)' : 'rgba(216, 180, 254, 0.5)',
    }));

    const isLowFx = () =>
      document.documentElement.getAttribute('data-graphics') === 'low' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    let rafId = 0;
    let inView = true;
    let lastDraw = 0;
    const FRAME_INTERVAL_MS = 33; // ~30fps: silky smooth, half the CPU/GPU cost

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(canvas);

    const drawFrame = (nowMs: number, dt: number) => {
      const t = nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Swirling Chapter 1 cosmic nebula clouds
      const clouds: ReadonlyArray<{
        cx: number;
        cy: number;
        rad: number;
        c1: string;
        c2: string;
      }> = [
        {
          cx: width * (0.2 + Math.sin(t * 0.18) * 0.05),
          cy: height * (0.26 + Math.cos(t * 0.14) * 0.06),
          rad: width * 0.36,
          c1: 'rgba(147, 51, 234, 0.24)',
          c2: 'rgba(147, 51, 234, 0)',
        },
        {
          cx: width * (0.8 + Math.cos(t * 0.16) * 0.05),
          cy: height * (0.74 + Math.sin(t * 0.19) * 0.06),
          rad: width * 0.34,
          c1: 'rgba(56, 189, 248, 0.15)',
          c2: 'rgba(56, 189, 248, 0)',
        },
        {
          cx: width * (0.5 + Math.sin(t * 0.12 + 1.4) * 0.07),
          cy: height * (0.16 + Math.cos(t * 0.15) * 0.05),
          rad: width * 0.28,
          c1: 'rgba(217, 70, 239, 0.17)',
          c2: 'rgba(217, 70, 239, 0)',
        },
      ];
      for (const c of clouds) {
        const grad = ctx.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, c.rad);
        grad.addColorStop(0, c.c1);
        grad.addColorStop(1, c.c2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Faint pulsing concentric resonance ellipses
      const cx = width * 0.5;
      const cy = height * 0.48;
      for (let i = 0; i < 2; i++) {
        const progress = (t * 0.17 + i * 0.5) % 1;
        const r = 28 + progress * Math.max(width, height) * 0.55;
        const alpha = (1 - progress) * 0.15;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.18, r * 0.6, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          i === 1
            ? `rgba(125, 211, 252, ${alpha})`
            : `rgba(192, 132, 252, ${alpha})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Energy filaments streaming outward to both magnetic barriers
      for (const st of streams) {
        st.t = (st.t + dt * st.speed) % 1;
        const startX = width * 0.5 + st.side * (width * 0.04);
        const endX = st.side < 0 ? 0 : width;
        const x = startX + (endX - startX) * st.t;
        const curve = Math.sin(st.t * Math.PI) * 9 * (st.y < 0.5 ? -1 : 1);
        const y = height * st.y + curve;
        const tailX = x - st.side * st.len * Math.sin(st.t * Math.PI);
        ctx.strokeStyle = st.color;
        ctx.globalAlpha = Math.sin(st.t * Math.PI) * 0.48;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(tailX, y);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      // Multi-scale twinkling starfield
      for (const s of stars) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < 0) s.x += 1;
        if (s.x > 1) s.x -= 1;
        if (s.y < 0) s.y += 1;
        const px = s.x * width;
        const py = s.y * height;
        const twinkle = 0.45 + 0.55 * Math.sin(t * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.cross && twinkle > 0.68) {
          const arm = s.r * 3.6 * twinkle;
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = s.alpha * twinkle * 0.48;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(px - arm, py);
          ctx.lineTo(px + arm, py);
          ctx.moveTo(px, py - arm);
          ctx.lineTo(px, py + arm);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (nowMs: number) => {
      if (isLowFx()) {
        drawFrame(nowMs, 0);
        return;
      }
      if (!document.hidden && inView && nowMs - lastDraw >= FRAME_INTERVAL_MS) {
        const dt = Math.min(0.08, lastDraw === 0 ? 0.033 : (nowMs - lastDraw) * 0.001);
        lastDraw = nowMs;
        drawFrame(nowMs, dt);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    drawFrame(performance.now(), 0);
    if (!isLowFx()) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hyper-backdrop-canvas pointer-events-none absolute inset-0 h-full w-full"
    />
  );
});

/**
 * Unified, rock-solid flanking anomaly unit (Void Rift + Omniscient Hand + Magnetic Barrier)
 * designed ONCE pointing RIGHT toward the panel edge. The right-side unit mirrors cleanly
 * via a single STATIC outer wrapper (`scaleX(-1)`) — zero transform flips inside animations,
 * zero SVG blur filter clipping, pixel-perfect impact alignment at every screen size!
 */
const AnomalySideUnit = memo(function AnomalySideUnit({
  side,
}: {
  side: 'left' | 'right';
}) {
  const isRight = side === 'right';
  const uid = `hg-side-${side}`;
  return (
    <div
      aria-hidden="true"
      className={`hyper-side-unit pointer-events-none select-none ${
        isRight ? 'hyper-side-r' : 'hyper-side-l'
      }`}
    >
      {/* 1) Cracked Dimensional Void Rift tearing open the background */}
      <svg
        viewBox="0 0 210 340"
        className="hyper-void-rift"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id={`${uid}-halo`} cx="36%" cy="50%" r="58%">
            <stop offset="0%" stopColor="rgba(192, 132, 252, 0.56)" />
            <stop offset="38%" stopColor="rgba(107, 33, 168, 0.3)" />
            <stop offset="72%" stopColor="rgba(30, 10, 60, 0.1)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
          <radialGradient id={`${uid}-abyss`} cx="44%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#090013" />
            <stop offset="50%" stopColor="#020005" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>
          <linearGradient id={`${uid}-lip`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="30%" stopColor="#e879f9" />
            <stop offset="56%" stopColor="#ffffff" />
            <stop offset="82%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        <ellipse cx="76" cy="170" rx="88" ry="148" fill={`url(#${uid}-halo)`} />

        {/* Subtle spinning gravity lensing ring */}
        <ellipse
          cx="74"
          cy="170"
          rx="58"
          ry="132"
          fill="none"
          stroke="rgba(216, 180, 254, 0.25)"
          strokeWidth="1"
          strokeDasharray="10 12"
          className="hyper-svg-spin hyper-rift-lens"
        />

        {/* Deep jagged spacetime crack fractures */}
        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="rgba(216, 180, 254, 0.72)"
          strokeWidth="1.4"
        >
          <path d="M64 26 L42 12 L14 4" />
          <path d="M68 48 L32 36 L6 20" />
          <path d="M88 64 L132 40 L170 20" />
          <path d="M96 88 L146 78 L184 62" />
          <path d="M46 112 L12 100 L2 84" />
          <path d="M36 164 L4 166" />
          <path d="M44 214 L12 232 L2 254" />
          <path d="M98 232 L148 252 L188 278" />
          <path d="M78 268 L126 296 L156 326" />
          <path d="M52 292 L20 314 L6 334" />
        </g>

        {/* Flickering hairline crack lightning */}
        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#ffffff"
          strokeWidth="0.95"
          className="hyper-rift-lightning"
        >
          <path d="M78 46 L114 34 L142 24" />
          <path d="M56 98 L28 88 L10 78" />
          <path d="M96 150 L120 136 L128 120" />
          <path d="M88 208 L130 222 L156 240" />
          <path d="M56 256 L32 276 L18 294" />
        </g>

        {/* Pure pitch-black void cavity */}
        <path
          d="M62 10 L86 42 L76 64 L108 96 L94 122 L124 156 L98 190 L112 224 L84 260 L92 304 L66 330 L56 296 L34 262 L42 228 L18 194 L36 162 L14 128 L38 94 L26 62 L52 34 Z"
          fill={`url(#${uid}-abyss)`}
          stroke={`url(#${uid}-lip)`}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M64 32 L78 60 L98 98 L86 124 L108 156 L86 188 L98 220 L76 254 L74 292 L60 264 L44 228 L50 194 L30 162 L48 128 L34 96 L54 62 Z"
          fill="#000000"
          stroke="rgba(192, 132, 252, 0.42)"
          strokeWidth="1"
        />

        {/* Distant pinpoint stars inside the void */}
        <circle cx="66" cy="116" r="1.2" fill="#e9d5ff" opacity="0.72" />
        <circle cx="52" cy="172" r="1" fill="#7dd3fc" opacity="0.6" />
        <circle cx="78" cy="214" r="1.35" fill="#fde68a" opacity="0.55" />
        <circle cx="62" cy="248" r="0.95" fill="#f0abfc" opacity="0.68" />

        {/* Zero-gravity shattered reality shards */}
        <polygon
          points="122,74 142,66 134,86"
          fill="#05000b"
          stroke="#e879f9"
          strokeWidth="1.2"
          className="hyper-svg-spin hyper-rift-shard-a"
        />
        <polygon
          points="18,120 34,112 30,132"
          fill="#030008"
          stroke="#7dd3fc"
          strokeWidth="1.1"
          className="hyper-svg-spin hyper-rift-shard-b"
        />
        <polygon
          points="128,248 150,242 136,262"
          fill="#040009"
          stroke="#fde047"
          strokeWidth="1.1"
          className="hyper-svg-spin hyper-rift-shard-c"
        />
      </svg>

      {/* 2) Articulated Omniscient Multiversal Hand (NO SVG blur filter -> zero clipping/lag!) */}
      <svg
        viewBox="0 0 240 160"
        className={`hyper-hand-svg ${isRight ? 'hyper-phase-r' : 'hyper-phase-l'}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={`${uid}-hand`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#020006" stopOpacity="1" />
            <stop offset="30%" stopColor="#120528" stopOpacity="0.98" />
            <stop offset="70%" stopColor="#3b0764" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#7e22ce" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="36%" stopColor="#f0abfc" />
            <stop offset="70%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
          <radialGradient id={`${uid}-eye`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fde047" />
            <stop offset="62%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="rgba(168, 85, 247, 0)" />
          </radialGradient>
        </defs>

        {/* Trailing void-ribbon wisps peeling back into the rift */}
        <g fill="none" strokeLinecap="round" opacity="0.65">
          <path
            d="M0 64 C22 56, 44 60, 68 52"
            stroke="rgba(192, 132, 252, 0.58)"
            strokeWidth="2.2"
          />
          <path
            d="M0 98 C24 108, 46 98, 72 104"
            stroke="rgba(125, 211, 252, 0.48)"
            strokeWidth="1.8"
          />
        </g>

        {/* Spinning golden astrolabe wrist rings (true fill-box center!) */}
        <g className="hyper-svg-spin hyper-wrist-ring">
          <ellipse
            cx="62"
            cy="80"
            rx="11"
            ry="32"
            fill="none"
            stroke="rgba(253, 224, 71, 0.8)"
            strokeWidth="1.4"
            strokeDasharray="6 4"
          />
        </g>
        <g className="hyper-svg-spin hyper-wrist-ring-rev">
          <ellipse
            cx="62"
            cy="80"
            rx="7"
            ry="24"
            fill="none"
            stroke="rgba(125, 211, 252, 0.65)"
            strokeWidth="1.1"
            strokeDasharray="3 5"
          />
        </g>

        {/* Soft luminous outer aura stroke (zero GPU blur pass!) */}
        <g
          fill="none"
          stroke="rgba(192, 132, 252, 0.28)"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M-4 60 C26 57, 58 55, 88 52 C104 50, 120 42, 136 44 C148 45, 156 56, 148 66 L148 94 C154 106, 142 118, 126 118 C108 118, 92 110, 78 106 C50 102, 22 102, -4 98 Z" />
          <path d="M94 55 C110 32, 134 14, 164 10" />
          <path d="M132 54 C162 42, 192 34, 222 38" />
          <path d="M140 70 C172 66, 202 65, 228 73" />
          <path d="M138 88 C168 92, 196 97, 220 108" />
          <path d="M126 104 C150 116, 174 128, 196 142" />
        </g>

        {/* Solid sculpted cosmic hand body + gilded astral rim */}
        <g stroke={`url(#${uid}-rim)`} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-4 60 C26 57, 58 55, 88 52 C104 50, 120 42, 136 44 C148 45, 156 56, 148 66 L148 94 C154 106, 142 118, 126 118 C108 118, 92 110, 78 106 C50 102, 22 102, -4 98 Z"
            fill={`url(#${uid}-hand)`}
          />
          {/* Thumb */}
          <path
            d="M92 55 C108 32, 134 14, 164 10 C174 9, 179 18, 170 24 C150 36, 130 48, 120 62"
            fill={`url(#${uid}-hand)`}
          />
          {/* Index */}
          <path
            d="M132 54 C162 42, 192 34, 222 38 C230 40, 231 48, 222 50 C196 55, 166 60, 138 70"
            fill={`url(#${uid}-hand)`}
          />
          {/* Middle — longest reaching tip */}
          <path
            d="M140 70 C172 66, 202 65, 228 73 C235 76, 235 84, 226 85 C200 88, 170 86, 140 87"
            fill={`url(#${uid}-hand)`}
          />
          {/* Ring */}
          <path
            d="M138 88 C168 92, 196 97, 220 108 C227 112, 224 120, 214 119 C190 114, 164 106, 134 102"
            fill={`url(#${uid}-hand)`}
          />
          {/* Pinky */}
          <path
            d="M126 104 C150 116, 174 128, 196 142 C203 146, 197 154, 188 150 C166 140, 142 128, 118 118"
            fill={`url(#${uid}-hand)`}
          />
        </g>

        {/* Crescent starlight talons */}
        <path d="M168 11 L180 8 L173 19" fill="#fef08a" />
        <path d="M223 39 L235 37 L227 46" fill="#ffffff" />
        <path d="M228 74 L238 79 L228 84" fill="#e0f2fe" />
        <path d="M216 109 L228 116 L216 118" fill="#f0abfc" />
        <path d="M191 143 L201 151 L189 150" fill="#7dd3fc" />

        {/* Glowing constellation tendons & knuckle star nodes */}
        <g
          fill="none"
          stroke="rgba(245, 208, 254, 0.72)"
          strokeWidth="0.95"
          strokeLinecap="round"
        >
          <path d="M10 80 L48 75 L88 80 L108 79" />
          <path d="M22 68 L60 70 L90 66 L106 72" />
          <path d="M20 92 L58 90 L90 94 L106 88" />
          <path d="M124 79 L164 74 L198 76" />
          <path d="M122 69 L158 55 L190 46" />
          <path d="M120 90 L156 100 L186 107" />
        </g>
        <circle cx="48" cy="75" r="1.5" fill="#fde047" />
        <circle cx="60" cy="70" r="1.2" fill="#7dd3fc" />
        <circle cx="90" cy="94" r="1.4" fill="#ffffff" />
        <circle cx="164" cy="74" r="1.5" fill="#fde047" />
        <circle cx="158" cy="55" r="1.3" fill="#e9d5ff" />
        <circle cx="156" cy="100" r="1.3" fill="#7dd3fc" />
        <circle cx="198" cy="76" r="1.2" fill="#ffffff" />

        {/* Starry flecks scattered inside the cosmic arm */}
        <circle cx="28" cy="76" r="0.9" fill="#ffffff" opacity="0.85" />
        <circle cx="38" cy="86" r="0.8" fill="#7dd3fc" opacity="0.8" />
        <circle cx="72" cy="63" r="0.9" fill="#fde68a" opacity="0.75" />
        <circle cx="82" cy="97" r="0.85" fill="#f0abfc" opacity="0.8" />

        {/* All-Seeing Multiversal Palm Eye */}
        <circle cx="110" cy="80" r="19" fill={`url(#${uid}-eye)`} opacity="0.9" />
        <circle
          cx="110"
          cy="80"
          r="14"
          fill="none"
          stroke="rgba(254, 240, 138, 0.72)"
          strokeWidth="1"
          strokeDasharray="3 3"
          className="hyper-svg-spin hyper-eye-ring"
        />
        <path
          d="M93 80 Q110 64 127 80 Q110 96 93 80 Z"
          fill="#06010e"
          stroke="#fde047"
          strokeWidth="1.4"
        />
        <circle cx="110" cy="80" r="6" fill="#a855f7" stroke="#f0abfc" strokeWidth="1" />
        <circle cx="110" cy="80" r="3.2" fill="#38bdf8" opacity="0.65" />
        <ellipse cx="110" cy="80" rx="1.6" ry="5" fill="#000000" />
        <circle cx="111.8" cy="77.8" r="1.25" fill="#ffffff" />
      </svg>

      {/* 3) Magnetic Containment Arc anchored directly inside the same coordinate frame */}
      <svg
        viewBox="0 0 96 340"
        className="hyper-magnet-arc"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={`${uid}-beam`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0)" />
            <stop offset="16%" stopColor="rgba(192, 132, 252, 0.85)" />
            <stop offset="48%" stopColor="rgba(186, 230, 253, 1)" />
            <stop offset="52%" stopColor="#ffffff" />
            <stop offset="84%" stopColor="rgba(168, 85, 247, 0.85)" />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </linearGradient>
          <radialGradient id={`${uid}-flare`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="32%" stopColor="#7dd3fc" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#c084fc" stopOpacity="0.38" />
            <stop offset="100%" stopColor="rgba(168, 85, 247, 0)" />
          </radialGradient>
        </defs>

        {/* Primary magnetic repulsion dome beam */}
        <path
          d="M84 10 C22 80, 16 260, 84 330"
          fill="none"
          stroke={`url(#${uid}-beam)`}
          strokeWidth="3.6"
          strokeLinecap="round"
          className={`hyper-magnet-line ${isRight ? 'hyper-phase-r' : 'hyper-phase-l'}`}
        />
        <path
          d="M88 36 C38 100, 34 240, 88 304"
          fill="none"
          stroke="rgba(224, 242, 254, 0.8)"
          strokeWidth="1.5"
          strokeDasharray="10 7"
          strokeLinecap="round"
          className="hyper-magnet-flux"
        />
        <path
          d="M92 66 C58 118, 54 222, 92 274"
          fill="none"
          stroke="rgba(216, 180, 254, 0.58)"
          strokeWidth="1.2"
          strokeDasharray="5 8"
          className="hyper-magnet-flux-rev"
        />

        {/* Impact flare & dual shockwave rings at exact contact coordinate (34, 170) */}
        <circle
          cx="34"
          cy="170"
          r="30"
          fill={`url(#${uid}-flare)`}
          className={`hyper-svg-origin hyper-magnet-flare ${isRight ? 'hyper-phase-r' : 'hyper-phase-l'}`}
        />
        <ellipse
          cx="34"
          cy="170"
          rx="13"
          ry="38"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="2.2"
          className={`hyper-svg-origin hyper-magnet-ripple ${isRight ? 'hyper-phase-r' : 'hyper-phase-l'}`}
        />
        <ellipse
          cx="34"
          cy="170"
          rx="17"
          ry="54"
          fill="none"
          stroke="rgba(232, 121, 249, 0.85)"
          strokeWidth="1.4"
          className={`hyper-svg-origin hyper-magnet-ripple-2 ${isRight ? 'hyper-phase-r' : 'hyper-phase-l'}`}
        />
        <g
          stroke="#e0f2fe"
          strokeLinecap="round"
          strokeWidth="1.75"
          className={`hyper-svg-origin hyper-magnet-sparks ${isRight ? 'hyper-phase-r' : 'hyper-phase-l'}`}
        >
          <line x1="34" y1="158" x2="8" y2="128" />
          <line x1="30" y1="168" x2="2" y2="162" />
          <line x1="32" y1="180" x2="6" y2="206" />
          <line x1="38" y1="146" x2="22" y2="112" stroke="#fde68a" />
          <line x1="38" y1="194" x2="24" y2="228" stroke="#f0abfc" />
        </g>
      </svg>
    </div>
  );
});

const UpgradeCrest = memo(function UpgradeCrest({
  id,
  color,
}: {
  id: HyperGrowthId;
  color: string;
}) {
  if (id === 'exponent') {
    return (
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="hyper-crest-watermark hyper-svg-spin hyper-spin-slow pointer-events-none"
      >
        <circle cx="32" cy="32" r="24" fill="none" stroke={color} strokeWidth="1" strokeDasharray="5 4" />
        <circle cx="32" cy="32" r="15" fill="none" stroke={color} strokeWidth="1.2" />
        <path
          d="M32 8 C46 18, 48 42, 32 56 C16 42, 18 18, 32 8 Z"
          fill="none"
          stroke={color}
          strokeWidth="0.9"
          opacity="0.7"
        />
      </svg>
    );
  }
  if (id === 'tetration') {
    return (
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="hyper-crest-watermark hyper-tower-pulse pointer-events-none"
      >
        <rect x="24" y="46" width="16" height="8" rx="1.5" fill="none" stroke={color} strokeWidth="1.2" />
        <rect x="22" y="34" width="20" height="8" rx="1.5" fill="none" stroke={color} strokeWidth="1.2" />
        <rect x="20" y="22" width="24" height="8" rx="1.5" fill="none" stroke={color} strokeWidth="1.2" />
        <polygon points="32,6 42,18 22,18" fill="none" stroke={color} strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="hyper-crest-watermark hyper-svg-spin hyper-spin-reverse pointer-events-none"
    >
      <polygon
        points="32,4 39,25 60,32 39,39 32,60 25,39 4,32 25,25"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
      />
      <polygon
        points="32,12 46,18 52,32 46,46 32,52 18,46 12,32 18,18"
        fill="none"
        stroke={color}
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />
      <circle cx="32" cy="32" r="5" fill="none" stroke={color} strokeWidth="1.2" />
    </svg>
  );
});

const UpgradeIcon = memo(function UpgradeIcon({
  id,
  color,
}: {
  id: HyperGrowthId;
  color: string;
}) {
  if (id === 'exponent') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 shrink-0">
        <circle cx="10" cy="10" r="7.5" fill="none" stroke={color} strokeWidth="1.4" opacity="0.65" />
        <text
          x="10"
          y="13.5"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill={color}
          fontFamily="JetBrains Mono, monospace"
        >
          ^
        </text>
      </svg>
    );
  }
  if (id === 'tetration') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path
          d="M6.5 14.5 L6.5 5.5 M4 8 L6.5 5.5 L9 8 M13.5 14.5 L13.5 5.5 M11 8 L13.5 5.5 L16 8"
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path
        d="M4 14.5 L4 5.5 M2 7.8 L4 5.5 L6 7.8 M10 14.5 L10 5.5 M8 7.8 L10 5.5 L12 7.8 M16 14.5 L16 5.5 M14 7.8 L16 5.5 L18 7.8"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
});

export const HyperGrowthPanel: React.FC<HyperGrowthPanelProps> = memo(
  ({
    hyperGrowth,
    singleCellOrganisms,
    prereqs,
    notation,
    infiniteCurrencies,
    timeWarp,
    gameSpeedMult,
    onBuyHyperGrowth,
  }) => {
    const panelRef = useRef<HTMLDivElement | null>(null);
    const [burstMap, setBurstMap] = useState<Partial<Record<HyperGrowthId, number>>>({});

    const effectiveSpeed = useMemo(
      () => Math.max(1e-6, timeWarp * gameSpeedMult),
      [timeWarp, gameSpeedMult]
    );

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const el = panelRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };

    const handleBuyClick = (id: HyperGrowthId, buyMax = false) => {
      onBuyHyperGrowth(id, buyMax);
      setBurstMap((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    };

    const renderCard = (def: HyperGrowthDefinition) => {
      const level = hyperGrowth[def.id];
      const charged = hyperGrowth.chargeSec[def.id] ?? 0;
      const duration = getHyperGrowthLevelDurationSec(level);
      const scCost = getHyperGrowthScCost(def.id, level);
      const milestoneMet = isHyperGrowthMilestoneMet(def.id, prereqs);
      const hasSc = infiniteCurrencies || gteBigNum(singleCellOrganisms, scCost);
      const tier5Unlocked = Boolean(prereqs.tier5EverythingMaxed);
      const gatedAt1500 = level >= HYPER_GROWTH_TIER5_GATE_LEVEL && !tier5Unlocked;
      const band = getHyperGrowthBandInfo(level);
      const bandClampedCharge = Math.min(band.remainingSec, Math.max(0, charged));
      const charging = canChargeHyperGrowth(
        def.id,
        singleCellOrganisms,
        prereqs,
        infiniteCurrencies,
        level,
        bandClampedCharge
      );
      const maxInfo =
        milestoneMet && !gatedAt1500
          ? getHyperGrowthBuyMax(
              def.id,
              level,
              bandClampedCharge,
              singleCellOrganisms,
              infiniteCurrencies,
              25_000,
              tier5Unlocked
            )
          : {
              levels: 0,
              chargeUsed: 0,
              remainingChargeSec: bandClampedCharge,
              totalCost: scCost,
              nextLevelDurationSec: duration,
            };
      const isReady = milestoneMet && !gatedAt1500 && maxInfo.levels >= 1;
      const canBuyMax = milestoneMet && !gatedAt1500 && maxInfo.levels >= 1;
      const hitsBandCap = canBuyMax && level + maxInfo.levels >= band.end;
      const bandFull = bandClampedCharge + 0.05 >= band.remainingSec;
      const bandLevelsTotal = Math.max(1, band.end - band.start);
      const bandLevelsDone = Math.max(0, Math.min(bandLevelsTotal, level - band.start));
      const bandElapsedTotal = Math.max(
        0,
        Math.min(band.totalSec, band.totalSec - band.remainingSec + bandClampedCharge)
      );
      const bandStagePct =
        gatedAt1500
          ? 0
          : infiniteCurrencies && milestoneMet
            ? 100
            : band.totalSec > 0
              ? Math.min(100, (bandElapsedTotal / band.totalSec) * 100)
              : 0;
      const bandLevelsPct = gatedAt1500
        ? 0
        : Math.min(100, (bandLevelsDone / bandLevelsTotal) * 100);
      const bandWaitLeftRealSec =
        Math.max(0, band.remainingSec - bandClampedCharge) / effectiveSpeed;
      const bandFullRealSec = band.totalSec / effectiveSpeed;

      const pct = gatedAt1500
        ? 0
        : infiniteCurrencies
          ? milestoneMet
            ? 100
            : 0
          : maxInfo.levels >= 1
            ? 100
            : Math.max(0, Math.min(100, (bandClampedCharge / Math.max(0.01, duration)) * 100));
      const remainingGameSec =
        maxInfo.levels >= 1
          ? Math.max(0, maxInfo.nextLevelDurationSec - maxInfo.remainingChargeSec)
          : Math.max(0, duration - bandClampedCharge);
      const remainingRealSec = remainingGameSec / effectiveSpeed;
      const effectNow = formatHyperGrowthEffect(def.id, level);
      const effectNext = formatHyperGrowthEffect(
        def.id,
        level + (maxInfo.levels >= 2 ? maxInfo.levels : 1)
      );
      const burstKey = burstMap[def.id] ?? 0;

      let statusText = 'Locked';
      if (!milestoneMet) {
        statusText = 'Milestone locked';
      } else if (gatedAt1500) {
        statusText = 'Locked · T5 & All Maxed';
      } else if (infiniteCurrencies) {
        statusText = 'Ready · Free';
      } else if (hitsBandCap && bandFull) {
        statusText = `Stage Full · Buy to ${formatHyperGrowthLevel(band.end)}`;
      } else if (maxInfo.levels > 1) {
        statusText = `Ready · +${formatHyperGrowthLevel(maxInfo.levels)} lv · next ${formatHyperDuration(remainingRealSec)}`;
      } else if (isReady) {
        statusText = `Ready · next ${formatHyperDuration(remainingRealSec)}`;
      } else if (!hasSc) {
        statusText = 'Need SC';
      } else if (charging) {
        statusText = `Charging · ${formatHyperDuration(remainingRealSec)}`;
      } else {
        statusText = `Idle · ${formatHyperDuration(duration / effectiveSpeed)}`;
      }

      return (
        <article
          key={def.id}
          data-ready={isReady ? 'true' : 'false'}
          data-unlocked={milestoneMet ? 'true' : 'false'}
          className={`hyper-card relative flex flex-col justify-between overflow-hidden rounded-xl border px-3.5 py-3.5 text-left transition-[transform,border-color,box-shadow] duration-200 ${
            isReady
              ? 'border-amber-200/58 bg-[#190931]/90 hover:-translate-y-0.5'
              : milestoneMet
                ? 'border-purple-300/40 bg-[#120624]/84 hover:-translate-y-0.5 hover:border-purple-300/65'
                : 'border-white/10 bg-[#0a0414]/78 opacity-90'
          }`}
          style={{
            ['--hg-accent' as string]: def.accentHex,
            ['--hg-secondary' as string]: def.secondaryHex,
            ['--hg-glow' as string]: def.glowRgba,
          }}
        >
          <UpgradeCrest id={def.id} color={def.accentHex} />

          {burstKey > 0 && (
            <span
              key={burstKey}
              aria-hidden="true"
              className="hyper-buy-burst pointer-events-none"
            />
          )}

          <div className="relative z-10">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <UpgradeIcon id={def.id} color={def.accentHex} />
                <h4
                  className="truncate text-[12px] font-black leading-tight tracking-wide"
                  style={{ color: def.accentHex }}
                >
                  {def.name}
                </h4>
              </div>
              <span className="shrink-0 font-mono text-[10.5px] font-bold text-purple-50/95 tabular-nums">
                Lv {formatHyperGrowthLevel(level)} / ∞
              </span>
            </div>

            <p className="mt-1.5 text-[10px] leading-snug text-purple-200/75">
              {def.effectText}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[10px] tabular-nums">
              <span style={{ color: def.secondaryHex }} className="font-bold">
                {def.formulaShort}
              </span>
              <span className="text-purple-400/45">·</span>
              <span className="text-purple-100/90">
                {effectNow}
                <span className="text-purple-300/55"> → </span>
                <span className="font-bold" style={{ color: def.accentHex }}>
                  {effectNext}
                </span>
              </span>
            </div>

            <p
              className={`mt-1.5 text-[9.5px] leading-snug ${
                milestoneMet ? 'text-emerald-300/90' : 'text-purple-300/58'
              }`}
            >
              {milestoneMet ? 'Unlocked' : 'Requires'}: {def.requirementText}
            </p>
            {level >= HYPER_GROWTH_TIER5_GATE_LEVEL && (
              <p
                className={`mt-0.5 text-[9px] leading-snug ${
                  tier5Unlocked ? 'text-amber-200/90' : 'text-rose-300/80'
                }`}
              >
                {tier5Unlocked
                  ? 'Lv 1,500+ Unlocked · Evolution V Scaling Active'
                  : 'Lv 1,500+ Locked · Requires Evolution Tier 5 & All Maxed'}
              </p>
            )}
          </div>

          <div className="relative z-10 mt-3.5">
            <div className="flex items-center justify-between gap-2 text-[9.5px] font-semibold tabular-nums">
              <span
                className={
                  isReady
                    ? 'font-bold text-amber-200'
                    : charging
                      ? 'text-sky-200/95'
                      : 'text-purple-300/65'
                }
              >
                {statusText}
              </span>
              <span className="font-mono text-purple-100/75">
                {pct.toFixed(pct >= 100 || pct === 0 ? 0 : 1)}%
              </span>
            </div>

            <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/65 shadow-[inset_0_1px_3px_rgba(0,0,0,0.85)]">
              <div
                className={`hyper-progress-fill relative h-full rounded-full transition-[width] duration-150 ease-linear ${
                  charging || isReady ? 'hyper-progress-active' : ''
                }`}
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${def.secondaryHex}, ${def.accentHex}, #ffffff)`,
                  boxShadow: pct > 0 ? `0 0 12px ${def.glowRgba}` : 'none',
                }}
              >
                {pct > 2 && pct < 100 && (
                  <span
                    aria-hidden="true"
                    className="hyper-progress-tip absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-white"
                  />
                )}
              </div>
            </div>

            {milestoneMet && !gatedAt1500 && (
              <div className="mt-2.5 rounded-lg border border-white/10 bg-black/38 px-2.5 py-1.5">
                <div className="flex items-center justify-between gap-2 text-[9px] font-semibold tabular-nums">
                  <span className="truncate uppercase tracking-[0.1em] text-purple-200/80">
                    {band.isWall
                      ? `Hour Wall · ${formatHyperGrowthLevel(band.start)} → ${formatHyperGrowthLevel(band.end)}`
                      : `Stage · ${formatHyperGrowthLevel(band.start)} → ${formatHyperGrowthLevel(band.end)}`}
                  </span>
                  <span
                    className={`shrink-0 font-mono ${
                      bandFull ? 'font-bold text-amber-200' : 'text-sky-200/85'
                    }`}
                  >
                    {infiniteCurrencies
                      ? 'Instant'
                      : bandFull
                        ? 'Stage Ready'
                        : `${formatHyperDuration(bandWaitLeftRealSec)} / ${formatHyperDuration(bandFullRealSec)}`}
                  </span>
                </div>
                <div className="relative mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/70">
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-150 ${
                      charging ? 'animate-pulse' : ''
                    }`}
                    style={{
                      width: `${bandStagePct}%`,
                      background: `linear-gradient(90deg, ${def.secondaryHex}66, ${def.accentHex}aa)`,
                      boxShadow: bandStagePct > 0 ? `0 0 8px ${def.glowRgba}` : 'none',
                    }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-150"
                    style={{
                      width: `${bandLevelsPct}%`,
                      backgroundColor: def.accentHex,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2 font-mono text-[9.5px] tabular-nums">
                <span className="uppercase tracking-[0.14em] text-purple-300/55">
                  Single Cells
                </span>
                <span
                  className={
                    hasSc
                      ? 'text-[10.5px] font-bold text-purple-50'
                      : 'text-[10.5px] text-rose-300/85'
                  }
                >
                  {infiniteCurrencies ? 'Free' : formatMatter(scCost, notation)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleBuyClick(def.id, false)}
                  disabled={!isReady}
                  className={`hyper-buy-btn relative overflow-hidden rounded-md border px-2 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.12em] transition-[transform,filter,border-color,box-shadow] active:scale-95 ${
                    isReady
                      ? 'hyper-buy-btn-ready cursor-pointer border-amber-200/80 text-white hover:brightness-115'
                      : 'cursor-not-allowed border-white/10 bg-white/[0.04] text-purple-300/38'
                  }`}
                >
                  <span className="relative z-10">Buy +1</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleBuyClick(def.id, true)}
                  disabled={!canBuyMax}
                  className={`hyper-buy-btn relative overflow-hidden rounded-md border px-2 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] tabular-nums transition-[transform,filter,border-color,box-shadow] active:scale-95 ${
                    canBuyMax
                      ? 'hyper-buy-btn-ready cursor-pointer border-sky-200/85 text-white hover:brightness-115'
                      : 'cursor-not-allowed border-white/10 bg-white/[0.04] text-purple-300/38'
                  }`}
                >
                  <span className="relative z-10">
                    {canBuyMax
                      ? hitsBandCap
                        ? `Max → ${formatHyperGrowthLevel(band.end)}`
                        : `Max +${formatHyperGrowthLevel(maxInfo.levels)}`
                      : 'Buy Max'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </article>
      );
    };

    return (
      <section
        aria-label="Hyper-Growth Chapter 1 panel"
        className="hyper-stage relative mx-auto my-3 flex w-full max-w-[1180px] items-center justify-center px-2 py-6 sm:px-8 md:py-8"
      >
        {/* Central Panel with directly-anchored Left & Right Anomaly Units (pixel-perfect at every width) */}
        <div className="hyper-panel-wrap relative z-10 w-full max-w-[790px]">
          <AnomalySideUnit side="left" />
          <AnomalySideUnit side="right" />

          {/* Top & bottom curved containment glow caps */}
          <div aria-hidden="true" className="hyper-dome-cap hyper-dome-cap-t pointer-events-none" />
          <div aria-hidden="true" className="hyper-dome-cap hyper-dome-cap-b pointer-events-none" />

          {/* 4 glowing magnetic anchor pylon nodes */}
          <span aria-hidden="true" className="hyper-pylon hyper-pylon-tl pointer-events-none" />
          <span aria-hidden="true" className="hyper-pylon hyper-pylon-tr pointer-events-none" />
          <span aria-hidden="true" className="hyper-pylon hyper-pylon-bl pointer-events-none" />
          <span aria-hidden="true" className="hyper-pylon hyper-pylon-br pointer-events-none" />

          <div
            ref={panelRef}
            onMouseMove={handleMouseMove}
            className="hyper-panel hyper-panel-pop relative overflow-hidden rounded-2xl border border-purple-300/58 px-4 py-5 sm:px-6 sm:py-6"
          >
            <CosmicBackdropCanvas />

            <div aria-hidden="true" className="hyper-spotlight pointer-events-none" />
            <div aria-hidden="true" className="hyper-magnet-shell pointer-events-none" />
            <div aria-hidden="true" className="hyper-rim-sweep pointer-events-none" />

            <header className="relative z-10 flex flex-col items-center text-center">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.34em] text-purple-200/82">
                Chapter 1 Resonance · Tier 3 Anomaly
              </span>
              <h3 className="hyper-title-shimmer mt-1 text-[20px] font-black uppercase tracking-[0.16em] sm:text-[24px]">
                Hyper-Growth Ascension
              </h3>
              <p className="mt-1.5 max-w-[540px] text-[10.5px] leading-relaxed text-purple-100/78">
                Magnetic containment holds back the omniscient hands beyond the shattered void.
                All three upgrades spend Single Cells and amplify Chapter 1 stats only.
              </p>

              <div className="mt-3.5 flex w-full max-w-[460px] items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-300/55 to-sky-300/75" />
                <span className="hyper-divider-diamond h-2 w-2 rotate-45 border border-amber-200/95 bg-purple-300/45" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent via-purple-300/55 to-sky-300/75" />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-mono text-[9.5px] text-purple-200/78 tabular-nums">
                <span>
                  Exponent <strong className="text-purple-200">Lv {formatHyperGrowthLevel(hyperGrowth.exponent)}</strong>
                </span>
                <span className="text-purple-400/50">·</span>
                <span>
                  Tetration <strong className="text-sky-200">Lv {formatHyperGrowthLevel(hyperGrowth.tetration)}</strong>
                </span>
                <span className="text-purple-400/50">·</span>
                <span>
                  Pentation <strong className="text-amber-200">Lv {formatHyperGrowthLevel(hyperGrowth.pentation)}</strong>
                </span>
              </div>
            </header>

            <div className="relative z-10 mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {HYPER_GROWTH_DEFINITIONS.map(renderCard)}
            </div>
          </div>
        </div>
      </section>
    );
  }
);
