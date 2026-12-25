import React, { useEffect, useRef, useState } from 'react';

interface UniverseBreakCutsceneProps {
  onWhiteoutPeak: () => void;
  onFinish: () => void;
}

type CutscenePhase =
  | 'glitching'
  | 'blackout'
  | 'quote1'
  | 'quote2'
  | 'quote3'
  | 'devour'
  | 'compact'
  | 'explosion'
  | 'whiteout'
  | 'fade_in';

interface PullParticle {
  angle: number;
  radius: number;
  speed: number;
  angularSpeed: number;
  size: number;
  alpha: number;
  color: string;
}

interface Galaxy {
  angle: number;
  speed: number;
  dist: number;
  z: number;
  zSpeed: number;
  arms: number;
  armTwist: number;
  baseSize: number;
  rot: number;
  rotSpeed: number;
  coreColor: string;
  armColor: string;
  outerColor: string;
  tilt: number;
  tiltAngle: number;
}

const QUOTE_1 =
  'the universe.... you tried, you made, you struggled to make... you destroy it all.... you killed all of life....or did you?';
const QUOTE_2 = 'i see... a dot...a magnificent glowing dot..';
const QUOTE_3_PREFIX = 'a dot full of power....full of energy...a ';
const QUOTE_3_GLITCH = 'big bang';

// Timeline milestones in milliseconds
const T_BLACKOUT = 4000;
const T_QUOTE1 = 4800;
const T_QUOTE1_END = 10900; // ~3.1s reveal + 3s full hold + fade
const T_QUOTE2 = 11300;
const T_QUOTE3 = 16000;
const T_DEVOUR = 21200;
const T_COMPACT = 25000;
const T_EXPLOSION = 25750;
const T_WHITEOUT = 30750; // full 5.0 seconds of galaxy explosion!
const T_WHITEOUT_PEAK = 32750;
const T_END = 35100;

const GALAXY_PALETTES = [
  { core: '#fff7d6', arm: '#a855f7', outer: '#3b0764' },
  { core: '#ffffff', arm: '#60a5fa', outer: '#1e1b4b' },
  { core: '#ffedd5', arm: '#f472b6', outer: '#4c0519' },
  { core: '#e0f2fe', arm: '#818cf8', outer: '#1e3a8a' },
  { core: '#fef3c7', arm: '#c084fc', outer: '#2e1065' },
  { core: '#f3e8ff', arm: '#38bdf8', outer: '#312e81' },
];

export const UniverseBreakCutscene: React.FC<UniverseBreakCutsceneProps> = ({
  onWhiteoutPeak,
  onFinish,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const whiteoutTriggeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onWhiteoutPeakRef = useRef(onWhiteoutPeak);
  const onFinishRef = useRef(onFinish);
  onWhiteoutPeakRef.current = onWhiteoutPeak;
  onFinishRef.current = onFinish;

  const [phase, setPhase] = useState<CutscenePhase>('glitching');
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;

    let size = { w: window.innerWidth, h: window.innerHeight };
    const resize = () => {
      size = { w: window.innerWidth, h: window.innerHeight };
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(size.w * dpr);
      canvas.height = Math.floor(size.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-generate spiraling singularity particles
    const pullParticles: PullParticle[] = [];
    const maxR = Math.hypot(size.w, size.h) * 0.68;
    const pullColors = ['#ffffff', '#e9d5ff', '#c084fc', '#93c5fd', '#7c3aed'];
    for (let i = 0; i < 160; i++) {
      pullParticles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 60 + Math.random() * maxR,
        speed: 45 + Math.random() * 140,
        angularSpeed: 0.7 + Math.random() * 1.4,
        size: 0.9 + Math.random() * 2.2,
        alpha: 0.35 + Math.random() * 0.65,
        color: pullColors[i % pullColors.length],
      });
    }

    // Pre-generate 64 galaxies for the 5-second Big Bang explosion
    const galaxies: Galaxy[] = [];
    for (let i = 0; i < 64; i++) {
      const pal = GALAXY_PALETTES[i % GALAXY_PALETTES.length];
      galaxies.push({
        angle: Math.random() * Math.PI * 2,
        speed: 140 + Math.random() * 520,
        dist: 4 + Math.random() * 18,
        z: 0.08 + Math.random() * 0.35,
        zSpeed: 0.25 + Math.random() * 0.85,
        arms: 2 + (i % 3),
        armTwist: 2.2 + Math.random() * 2.4,
        baseSize: 24 + Math.random() * 62,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 1.1),
        coreColor: pal.core,
        armColor: pal.arm,
        outerColor: pal.outer,
        tilt: 0.35 + Math.random() * 0.55,
        tiltAngle: Math.random() * Math.PI,
      });
    }

    // Ambient star streak sparks for the explosion
    const starSparks = Array.from({ length: 240 }, () => ({
      angle: Math.random() * Math.PI * 2,
      speed: 220 + Math.random() * 980,
      size: 0.8 + Math.random() * 2.1,
      hue: 220 + Math.random() * 110,
      offset: Math.random() * 20,
    }));

    let rafId = 0;
    let lastNow = startTime;
    let lastStatePush = 0;

    const drawGalaxy = (
      gCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      galaxy: Galaxy,
      scale: number,
      alpha: number
    ) => {
      const r = galaxy.baseSize * scale;
      if (r < 2 || alpha <= 0.01) return;

      gCtx.save();
      gCtx.translate(cx, cy);
      gCtx.rotate(galaxy.tiltAngle);
      gCtx.scale(1, galaxy.tilt);
      gCtx.rotate(galaxy.rot);
      gCtx.globalAlpha = Math.min(1, alpha);

      // Soft outer halo nebula
      const halo = gCtx.createRadialGradient(0, 0, r * 0.05, 0, 0, r * 1.2);
      halo.addColorStop(0, galaxy.coreColor);
      halo.addColorStop(0.28, galaxy.armColor);
      halo.addColorStop(0.7, galaxy.outerColor);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      gCtx.fillStyle = halo;
      gCtx.beginPath();
      gCtx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
      gCtx.fill();

      // Spiral arms made of soft dotted arcs
      for (let arm = 0; arm < galaxy.arms; arm++) {
        const armOffset = (arm * Math.PI * 2) / galaxy.arms;
        gCtx.strokeStyle = galaxy.armColor;
        gCtx.lineWidth = Math.max(1, r * 0.09);
        gCtx.lineCap = 'round';
        gCtx.globalAlpha = Math.min(0.85, alpha * 0.72);
        gCtx.beginPath();
        const steps = 14;
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const ang = armOffset + frac * galaxy.armTwist;
          const rad = frac * r;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (s === 0) gCtx.moveTo(px, py);
          else gCtx.lineTo(px, py);
        }
        gCtx.stroke();

        // Bright star knots along each arm
        gCtx.fillStyle = '#ffffff';
        gCtx.globalAlpha = Math.min(1, alpha * 0.9);
        for (let s = 2; s <= 10; s += 2) {
          const frac = s / 11;
          const ang = armOffset + frac * galaxy.armTwist;
          const rad = frac * r;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          gCtx.beginPath();
          gCtx.arc(px, py, Math.max(0.7, r * 0.032), 0, Math.PI * 2);
          gCtx.fill();
        }
      }

      // Blinding core
      gCtx.globalAlpha = Math.min(1, alpha);
      const coreGrad = gCtx.createRadialGradient(0, 0, 0, 0, 0, r * 0.34);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.4, galaxy.coreColor);
      coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      gCtx.fillStyle = coreGrad;
      gCtx.beginPath();
      gCtx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      gCtx.fill();

      gCtx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const t = now - startTime;

      // Determine current phase
      let nextPhase: CutscenePhase = 'glitching';
      if (t >= T_WHITEOUT_PEAK) nextPhase = 'fade_in';
      else if (t >= T_WHITEOUT) nextPhase = 'whiteout';
      else if (t >= T_EXPLOSION) nextPhase = 'explosion';
      else if (t >= T_COMPACT) nextPhase = 'compact';
      else if (t >= T_DEVOUR) nextPhase = 'devour';
      else if (t >= T_QUOTE3) nextPhase = 'quote3';
      else if (t >= T_QUOTE2) nextPhase = 'quote2';
      else if (t >= T_QUOTE1) nextPhase = 'quote1';
      else if (t >= T_BLACKOUT) nextPhase = 'blackout';

      if (t >= T_WHITEOUT_PEAK && !whiteoutTriggeredRef.current) {
        whiteoutTriggeredRef.current = true;
        onWhiteoutPeakRef.current();
      }

      if (now - lastStatePush >= 32) {
        lastStatePush = now;
        setElapsedMs(t);
        setPhase(nextPhase);
      }

      // Draw canvas FX
      if (ctx) {
        const w = size.w;
        const h = size.h;
        ctx.clearRect(0, 0, w, h);

        // Phase 1: Escalating glitch tear bars over the real game
        if (nextPhase === 'glitching') {
          const progress = Math.min(1, t / T_BLACKOUT);
          const tearCount = Math.floor(2 + progress * 24);
          for (let i = 0; i < tearCount; i++) {
            const barY = Math.random() * h;
            const barH = 2 + Math.random() * (8 + progress * 28);
            const alpha = Math.random() * (0.14 + progress * 0.62);
            const pick = Math.random();
            if (pick < 0.35) ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
            else if (pick < 0.68)
              ctx.fillStyle = `rgba(126, 34, 206, ${alpha * 0.65})`;
            else if (pick < 0.85)
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.45})`;
            else ctx.fillStyle = `rgba(217, 70, 239, ${alpha * 0.4})`;
            ctx.fillRect(0, barY, w, barH);
          }
          // Subtle darkness creeping inward as crash intensifies
          ctx.fillStyle = `rgba(0, 0, 0, ${Math.pow(progress, 2.2) * 0.88})`;
          ctx.fillRect(0, 0, w, h);
        }

        // Phases: dot with event horizon pulling everything inward
        if (
          nextPhase === 'quote2' ||
          nextPhase === 'quote3' ||
          nextPhase === 'devour' ||
          nextPhase === 'compact'
        ) {
          const cx = w / 2;
          const cy =
            nextPhase === 'devour' || nextPhase === 'compact'
              ? h * 0.42 +
                (h * 0.5 - h * 0.42) *
                  Math.min(1, (t - T_DEVOUR) / (T_COMPACT - T_DEVOUR))
              : h * 0.38;

          let dotRadius = 18;
          let pullMult = 1;
          let horizonAlpha = 0.9;

          if (nextPhase === 'quote2') {
            const p = Math.min(1, (t - T_QUOTE2) / (T_QUOTE3 - T_QUOTE2));
            dotRadius = 3 + p * 21;
            horizonAlpha = Math.min(1, p * 1.4);
            pullMult = 0.5 + p * 0.85;
          } else if (nextPhase === 'quote3') {
            const p = Math.min(1, (t - T_QUOTE3) / (T_DEVOUR - T_QUOTE3));
            dotRadius = 24 + p * 22;
            pullMult = 1.4 + p * 1.6;
          } else if (nextPhase === 'devour') {
            const p = Math.min(1, (t - T_DEVOUR) / (T_COMPACT - T_DEVOUR));
            dotRadius = 46 + Math.pow(p, 1.55) * 210;
            pullMult = 3.2 + p * 4.5;
          } else if (nextPhase === 'compact') {
            const p = Math.min(1, (t - T_COMPACT) / (T_EXPLOSION - T_COMPACT));
            // Instant violent collapse to nothing
            const collapse = Math.max(0, 1 - Math.pow(p, 0.35));
            dotRadius = 256 * collapse;
            pullMult = 9 * collapse;
            horizonAlpha = Math.max(0, 1 - p * 1.25);
          }

          // Spiraling particles sucked into the event horizon
          if (dotRadius > 1.5) {
            const respawnMaxR = Math.hypot(w, h) * 0.65;
            for (const p of pullParticles) {
              p.radius -= p.speed * pullMult * dt;
              p.angle +=
                p.angularSpeed *
                (1 + 220 / Math.max(24, p.radius)) *
                Math.min(2.6, pullMult * 0.55) *
                dt;
              if (p.radius < Math.max(6, dotRadius * 0.35)) {
                p.radius = Math.max(dotRadius + 60, respawnMaxR * (0.65 + Math.random() * 0.4));
                p.angle = Math.random() * Math.PI * 2;
              }
              const px = cx + Math.cos(p.angle) * p.radius;
              const py = cy + Math.sin(p.angle) * p.radius;
              const tailR = p.radius + Math.min(48, 8 + pullMult * 6);
              const tailAng = p.angle - 0.08;
              const tx = cx + Math.cos(tailAng) * tailR;
              const ty = cy + Math.sin(tailAng) * tailR;

              ctx.save();
              ctx.globalAlpha = p.alpha * horizonAlpha;
              ctx.strokeStyle = p.color;
              ctx.lineWidth = p.size;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(px, py);
              ctx.stroke();
              ctx.restore();
            }

            // Outer gravitational lensing / accretion horizon halo
            const outerR = dotRadius * 3.1;
            const halo = ctx.createRadialGradient(
              cx,
              cy,
              dotRadius * 0.25,
              cx,
              cy,
              outerR
            );
            halo.addColorStop(0, `rgba(255, 255, 255, ${horizonAlpha})`);
            halo.addColorStop(
              0.3,
              `rgba(216, 180, 254, ${0.8 * horizonAlpha})`
            );
            halo.addColorStop(
              0.55,
              `rgba(107, 33, 168, ${0.52 * horizonAlpha})`
            );
            halo.addColorStop(
              0.82,
              `rgba(30, 7, 62, ${0.22 * horizonAlpha})`
            );
            halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
            ctx.fill();

            // Tilted swirling event horizon ring
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(Math.sin(t * 0.0012) * 0.14);
            ctx.scale(1, 0.36);
            ctx.strokeStyle = `rgba(233, 213, 255, ${0.85 * horizonAlpha})`;
            ctx.lineWidth = Math.max(1.5, dotRadius * 0.14);
            ctx.shadowBlur = 24;
            ctx.shadowColor = 'rgba(168, 85, 247, 0.95)';
            ctx.beginPath();
            ctx.arc(0, 0, dotRadius * 1.9, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Second perpendicular violet horizon ring
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-t * 0.0016);
            ctx.scale(1, 0.58);
            ctx.strokeStyle = `rgba(126, 34, 206, ${0.72 * horizonAlpha})`;
            ctx.lineWidth = Math.max(1.2, dotRadius * 0.09);
            ctx.beginPath();
            ctx.arc(0, 0, dotRadius * 1.48, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Core glowing dot (pure luminous singularity)
            const core = ctx.createRadialGradient(
              cx,
              cy,
              0,
              cx,
              cy,
              dotRadius
            );
            core.addColorStop(0, '#ffffff');
            core.addColorStop(0.68, '#f3e8ff');
            core.addColorStop(1, '#a855f7');
            ctx.fillStyle = core;
            ctx.shadowBlur = Math.min(80, dotRadius * 1.4);
            ctx.shadowColor = 'rgba(233, 213, 255, 0.95)';
            ctx.beginPath();
            ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          } else if (nextPhase === 'compact') {
            // Brief razor-thin pinprick before the Big Bang
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Phase 8 & 9: 5-second EXPLOSION OF GALAXIES flying out of the screen!
        if (nextPhase === 'explosion' || nextPhase === 'whiteout') {
          const exSec = (t - T_EXPLOSION) / 1000;
          const cx = w / 2;
          const cy = h / 2;

          // Deep cosmic purple/black flash backdrop
          const shockR = 40 + exSec * Math.max(w, h) * 0.85;
          const burstBg = ctx.createRadialGradient(cx, cy, 0, cx, cy, shockR);
          burstBg.addColorStop(
            0,
            exSec < 0.7
              ? 'rgba(255, 255, 255, 0.98)'
              : `rgba(216, 180, 254, ${Math.min(0.95, 0.35 + exSec * 0.1)})`
          );
          burstBg.addColorStop(0.28, 'rgba(88, 28, 135, 0.65)');
          burstBg.addColorStop(0.68, 'rgba(15, 5, 34, 0.35)');
          burstBg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = burstBg;
          ctx.fillRect(0, 0, w, h);

          // Expanding Big Bang shockwave ring
          if (exSec < 2.2) {
            ctx.save();
            ctx.strokeStyle = `rgba(233, 213, 255, ${Math.max(0, 1 - exSec / 2.2)})`;
            ctx.lineWidth = Math.max(2, 18 * (1 - exSec / 2.2));
            ctx.beginPath();
            ctx.arc(cx, cy, exSec * Math.max(w, h) * 0.78, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Star streaks flying out radially
          for (const sp of starSparks) {
            const dist = sp.offset + exSec * sp.speed;
            const prevDist = Math.max(0, dist - (16 + exSec * 22));
            const sx = cx + Math.cos(sp.angle) * dist;
            const sy = cy + Math.sin(sp.angle) * dist;
            const px = cx + Math.cos(sp.angle) * prevDist;
            const py = cy + Math.sin(sp.angle) * prevDist;
            ctx.strokeStyle = `hsla(${sp.hue}, 88%, 82%, 0.78)`;
            ctx.lineWidth = sp.size;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }

          // Spiral galaxies flung outward past the screen edges
          for (const g of galaxies) {
            const curDist = g.dist + Math.pow(exSec, 1.18) * g.speed;
            const curScale = g.z + exSec * g.zSpeed;
            g.rot += g.rotSpeed * dt;
            const gx = cx + Math.cos(g.angle) * curDist;
            const gy = cy + Math.sin(g.angle) * curDist;
            const alpha = Math.min(1, exSec * 3.5);
            drawGalaxy(ctx, gx, gy, g, curScale, alpha);
          }
        }
      }

      if (t >= T_END) {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFinishRef.current();
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Compute quote reveal progress and gravitational pull transform
  const q1RevealLen =
    phase === 'quote1'
      ? Math.min(
          QUOTE_1.length,
          Math.floor(((elapsedMs - T_QUOTE1) / 3100) * QUOTE_1.length)
        )
      : 0;
  const q1Opacity =
    phase === 'quote1'
      ? elapsedMs > T_QUOTE1_END - 800
        ? Math.max(0, (T_QUOTE1_END - elapsedMs) / 800)
        : 1
      : 0;

  const q2RevealLen =
    phase === 'quote2'
      ? Math.min(
          QUOTE_2.length,
          Math.floor(((elapsedMs - T_QUOTE2) / 2200) * QUOTE_2.length)
        )
      : phase === 'quote3' || phase === 'devour'
        ? QUOTE_2.length
        : 0;

  const q3FullLen = QUOTE_3_PREFIX.length + QUOTE_3_GLITCH.length;
  const q3RevealLen =
    phase === 'quote3'
      ? Math.min(
          q3FullLen,
          Math.floor(((elapsedMs - T_QUOTE3) / 2400) * q3FullLen)
        )
      : phase === 'devour'
        ? q3FullLen
        : 0;

  const q3PrefixShown = QUOTE_3_PREFIX.slice(
    0,
    Math.min(QUOTE_3_PREFIX.length, q3RevealLen)
  );
  const q3GlitchShown =
    q3RevealLen > QUOTE_3_PREFIX.length
      ? QUOTE_3_GLITCH.slice(0, q3RevealLen - QUOTE_3_PREFIX.length)
      : '';

  // Gentle inward pull toward the dot during quote2/quote3, violent devour during devour phase
  let textPullStyle: React.CSSProperties | undefined;
  if (phase === 'quote2') {
    const p = Math.min(1, (elapsedMs - T_QUOTE2) / (T_QUOTE3 - T_QUOTE2));
    textPullStyle = {
      transform: `translate3d(0, ${-p * 18}px, 0) scale(${1 - p * 0.05})`,
      opacity: 1,
    };
  } else if (phase === 'quote3') {
    const p = Math.min(1, (elapsedMs - T_QUOTE3) / (T_DEVOUR - T_QUOTE3));
    textPullStyle = {
      transform: `translate3d(0, ${-18 - p * 44}px, 0) scale(${0.95 - p * 0.14})`,
      opacity: 1,
    };
  } else if (phase === 'devour') {
    const p = Math.min(1, (elapsedMs - T_DEVOUR) / 1450);
    const eased = Math.pow(p, 2.2);
    textPullStyle = {
      transform: `translate3d(0, ${-62 - eased * 145}px, 0) scale(${Math.max(
        0,
        0.81 * (1 - eased)
      )}) rotate(${eased * 18}deg)`,
      opacity: Math.max(0, 1 - eased * 1.15),
      filter: `blur(${eased * 6}px)`,
    };
  }

  // Whiteout overlay opacity
  let whiteoutAlpha = 0;
  if (phase === 'whiteout') {
    const p = Math.min(1, (elapsedMs - T_WHITEOUT) / (T_WHITEOUT_PEAK - T_WHITEOUT));
    whiteoutAlpha = Math.pow(p, 1.45);
  } else if (phase === 'fade_in') {
    const p = Math.min(1, (elapsedMs - T_WHITEOUT_PEAK) / (T_END - T_WHITEOUT_PEAK));
    whiteoutAlpha = Math.max(0, 1 - Math.pow(p, 1.2));
  }

  const showBlackBackdrop =
    phase !== 'glitching' && phase !== 'fade_in';

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[70] overflow-hidden select-none"
    >
      {/* Solid black void backdrop from blackout through explosion */}
      {showBlackBackdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black"
        />
      )}

      {/* Full-screen 60fps VFX canvas (glitches, event-horizon dot, galaxy explosion) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
      />

      {/* Quote 1 */}
      {phase === 'quote1' && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-6"
          style={{ opacity: q1Opacity, transition: 'opacity 150ms linear' }}
        >
          <p className="cutscene-quote-glow max-w-3xl text-center font-['JetBrains_Mono'] text-lg leading-relaxed font-medium text-white sm:text-2xl">
            {QUOTE_1.slice(0, q1RevealLen)}
          </p>
        </div>
      )}

      {/* Quotes 2 & 3 underneath the event-horizon dot */}
      {(phase === 'quote2' || phase === 'quote3' || phase === 'devour') && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 pt-52 sm:pt-60">
          <div
            className="flex max-w-3xl flex-col items-center gap-4 text-center will-change-transform"
            style={textPullStyle}
          >
            <p className="cutscene-quote-glow font-['JetBrains_Mono'] text-base leading-relaxed font-medium text-white sm:text-xl">
              {QUOTE_2.slice(0, q2RevealLen)}
            </p>
            {(phase === 'quote3' || phase === 'devour') && (
              <p className="cutscene-quote-glow font-['JetBrains_Mono'] text-base leading-relaxed font-medium text-white sm:text-xl">
                <span>{q3PrefixShown}</span>
                {q3GlitchShown && (
                  <span
                    data-text={q3GlitchShown}
                    className="big-bang-insane-glitch ml-1 inline-block font-black uppercase tracking-wider"
                  >
                    {q3GlitchShown}
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Blinding whiteout transitioning smoothly back into the glitched game */}
      {whiteoutAlpha > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white"
          style={{ opacity: whiteoutAlpha }}
        />
      )}
    </div>
  );
};
