import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { type BigNum, fromNumber, gteBigNum, mulBigNum } from '../utils/bignum';
import { formatMatter, type NotationMode } from '../utils/notation';
import {
  ATOM_UPGRADE_DEFINITIONS,
  type AtomUpgradeId,
  type AtomUpgradeLevels,
  getAtomUpgradeCost,
} from '../utils/upgrades';

interface AtomUpgradesSectionProps {
  atoms: BigNum;
  atomGain: BigNum;
  notation: NotationMode;
  atomUpgrades: AtomUpgradeLevels;
  atomUpgradePulse: Record<AtomUpgradeId, number>;
  onBuyAtomUpgrade: (
    id: AtomUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
}

const ATOM_RGB_MAKER_CHARS = Array.from('ATOM MAKER');

interface BlackParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

function getRoundedRectPoint(
  t: number,
  width: number,
  height: number,
  inset: number,
  radius: number
): { x: number; y: number } {
  const x0 = inset;
  const y0 = inset;
  const w = Math.max(20, width - inset * 2);
  const h = Math.max(20, height - inset * 2);
  const r = Math.min(radius, w / 2, h / 2);

  const straightW = Math.max(0, w - 2 * r);
  const straightH = Math.max(0, h - 2 * r);
  const arcLen = (Math.PI / 2) * r;
  const perimeter = 2 * straightW + 2 * straightH + 4 * arcLen;

  let dist = (((t % 1) + 1) % 1) * perimeter;

  if (dist < straightW) {
    return { x: x0 + r + dist, y: y0 };
  }
  dist -= straightW;

  if (dist < arcLen) {
    const angle = -Math.PI / 2 + (dist / arcLen) * (Math.PI / 2);
    return {
      x: x0 + w - r + Math.cos(angle) * r,
      y: y0 + r + Math.sin(angle) * r,
    };
  }
  dist -= arcLen;

  if (dist < straightH) {
    return { x: x0 + w, y: y0 + r + dist };
  }
  dist -= straightH;

  if (dist < arcLen) {
    const angle = (dist / arcLen) * (Math.PI / 2);
    return {
      x: x0 + w - r + Math.cos(angle) * r,
      y: y0 + h - r + Math.sin(angle) * r,
    };
  }
  dist -= arcLen;

  if (dist < straightW) {
    return { x: x0 + w - r - dist, y: y0 + h };
  }
  dist -= straightW;

  if (dist < arcLen) {
    const angle = Math.PI / 2 + (dist / arcLen) * (Math.PI / 2);
    return {
      x: x0 + r + Math.cos(angle) * r,
      y: y0 + h - r + Math.sin(angle) * r,
    };
  }
  dist -= arcLen;

  if (dist < straightH) {
    return { x: x0, y: y0 + h - r - dist };
  }
  dist -= straightH;

  const angle = Math.PI + (dist / Math.max(0.001, arcLen)) * (Math.PI / 2);
  return {
    x: x0 + r + Math.cos(angle) * r,
    y: y0 + r + Math.sin(angle) * r,
  };
}

const AtomMakerOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let size = { width: 300, height: 210 };
    let resizeRafId = 0;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.floor(rect.width * dpr);
      const nextHeight = Math.floor(rect.height * dpr);
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { width: rect.width, height: rect.height };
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
    const observer = new ResizeObserver(scheduleSizeUpdate);
    observer.observe(targetElement);
    window.addEventListener('resize', scheduleSizeUpdate);

    const blackParticles: BlackParticle[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let progress = 0;
    let spawnTimer = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const { width, height } = size;
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion) {
        progress = (progress + dt * 0.24) % 1;
      }

      const dotPos = getRoundedRectPoint(progress, width, height, 6, 10);

      // Subtle dotted orbital track around the card
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(6, 6, Math.max(10, width - 12), Math.max(10, height - 12), 10);
      ctx.stroke();
      ctx.restore();

      if (!reducedMotion) {
        spawnTimer += dt;
        if (spawnTimer >= 0.055) {
          spawnTimer = 0;
          const cx = width / 2;
          const cy = height / 2;
          const dx = cx - dotPos.x;
          const dy = cy - dotPos.y;
          const len = Math.hypot(dx, dy) || 1;
          const inwardX = dx / len;
          const inwardY = dy / len;
          blackParticles.push({
            x: dotPos.x + (Math.random() - 0.5) * 4,
            y: dotPos.y + (Math.random() - 0.5) * 4,
            vx: inwardX * (0.25 + Math.random() * 0.45) + (Math.random() - 0.5) * 0.45,
            vy: inwardY * (0.25 + Math.random() * 0.45) - Math.random() * 0.35,
            radius: 1.8 + Math.random() * 2.4,
            alpha: 0.92,
          });
        }
      }

      // Update & draw black particles emitted from the orbiting dot
      for (let i = blackParticles.length - 1; i >= 0; i--) {
        const p = blackParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= dt * 0.72;
        if (p.alpha <= 0.03) {
          blackParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 7;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.fillStyle = '#020204';
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.25)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Orbiting little dot going around the card
      ctx.save();
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(dotPos.x, dotPos.y, 3.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#050508';
      ctx.beginPath();
      ctx.arc(dotPos.x, dotPos.y, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      observer.disconnect();
      window.removeEventListener('resize', scheduleSizeUpdate);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
};

export const AtomUpgradesSection: React.FC<AtomUpgradesSectionProps> = ({
  atoms,
  atomGain,
  notation,
  atomUpgrades,
  atomUpgradePulse,
  onBuyAtomUpgrade,
}) => {
  return (
    <div className="flex flex-col gap-2">
      {ATOM_UPGRADE_DEFINITIONS.map((upgrade) => {
        const level = atomUpgrades[upgrade.id];
        const isMaxed = level >= upgrade.maxLevel;
        const cost = getAtomUpgradeCost(upgrade.id, level);
        const canAfford = !isMaxed && gteBigNum(atoms, cost);
        const pulseCount = atomUpgradePulse[upgrade.id];
        const progressRatio = Math.min(1, level / upgrade.maxLevel);

        let cardSurfaceClass = '';
        let titleClass = 'text-white';
        let progressFill = '#ffffff';
        let effectSummary = '';

        if (upgrade.id === 'atomizer') {
          cardSurfaceClass =
            'atomizer-surface border-white/30 hover:border-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_18px_rgba(255,255,255,0.06)]';
          titleClass =
            'bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent';
          progressFill = '#f8fafc';
          effectSummary = `Bonus: +${level} atoms`;
        } else if (upgrade.id === 'atomMaker') {
          cardSurfaceClass =
            'bg-gradient-to-br from-[#21242e] to-[#171920] border-slate-300/25 hover:border-slate-200/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_6px_18px_rgba(0,0,0,0.6)]';
          titleClass = 'text-slate-100';
          progressFill = '#cbd5e1';
          effectSummary = `Speed: +${(level * 1.5).toFixed(1)}%`;
        } else if (upgrade.id === 'ultimacyAtom') {
          cardSurfaceClass =
            'ultimacy-atom-surface border-purple-400/40 hover:border-purple-300/65 shadow-[inset_0_1px_0_rgba(233,213,255,0.2),0_6px_20px_rgba(147,51,234,0.2)]';
          titleClass = 'name-glow-purple';
          progressFill = '#e9d5ff';
          effectSummary = `+${level * 5} atoms · +${level * 2} cap · +${level * 5}%`;
        } else {
          const passivePerSec = mulBigNum(atomGain, fromNumber(level));
          cardSurfaceClass =
            'atom-rgb-maker-surface border-emerald-300/35 hover:border-sky-300/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_20px_rgba(16,185,129,0.14)]';
          progressFill = '#4ade80';
          effectSummary =
            level === 0
              ? `0/s (${formatMatter(atomGain, notation)} × 0)`
              : `+${formatMatter(passivePerSec, notation)}/s (${formatMatter(atomGain, notation)} × ${level})`;
        }

        return (
          <article
            key={`${upgrade.id}-${pulseCount}`}
            className={`relative flex flex-col justify-between overflow-hidden rounded-xl border px-3 py-2 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${cardSurfaceClass} ${
              pulseCount > 0 ? 'animate-upgrade-pop' : ''
            }`}
          >
            {upgrade.id === 'atomMaker' && <AtomMakerOverlay />}

            {pulseCount > 0 && (
              <span
                aria-hidden="true"
                className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
            )}

            <div className="relative z-10">
              <div className="flex items-baseline justify-between gap-2">
                {upgrade.id === 'atomPassiveMaker' ? (
                  <h3
                    aria-label={upgrade.name}
                    className="name-atom-rgb-wave text-[13px] font-black tracking-wide"
                  >
                    {ATOM_RGB_MAKER_CHARS.map((ch, idx) => (
                      <span
                        key={idx}
                        className="atom-rgb-char"
                        aria-hidden="true"
                      >
                        {ch === ' ' ? '\u00A0' : ch}
                      </span>
                    ))}
                  </h3>
                ) : (
                  <h3 className={`text-[13px] font-bold tracking-tight ${titleClass}`}>
                    {upgrade.name}
                  </h3>
                )}
                <span className="font-['JetBrains_Mono'] text-[11px] font-medium tabular-nums text-slate-200 whitespace-nowrap shrink-0">
                  Lv {level}/{upgrade.maxLevel}
                </span>
              </div>

              <p className="mt-0.5 text-[11px] leading-snug text-slate-200/85">
                {upgrade.description}
              </p>

              <div className="mt-1 flex items-center justify-between gap-2.5">
                <p className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-white/95 truncate">
                  {effectSummary}
                </p>
                <svg
                  className="h-1 w-16 shrink-0 overflow-hidden rounded-full bg-white/15"
                  viewBox="0 0 100 4"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect
                    x="0"
                    y="0"
                    width={Math.round(progressRatio * 100)}
                    height="4"
                    fill={progressFill}
                  />
                </svg>
              </div>
            </div>

            <button
              type="button"
              disabled={!canAfford || isMaxed}
              onClick={(event) => onBuyAtomUpgrade(upgrade.id, event)}
              className={`relative z-10 mt-1.5 flex min-h-[32px] w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
                isMaxed
                  ? 'cursor-default border-white/20 bg-white/10 text-slate-200'
                  : canAfford
                    ? 'cursor-pointer border-white bg-white text-[#07060b] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_14px_rgba(255,255,255,0.2)] hover:bg-slate-100 active:scale-[0.97]'
                    : 'cursor-not-allowed border-white/15 bg-black/45 text-slate-400'
              } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
            >
              <span>{isMaxed ? 'Max Level' : 'Upgrade'}</span>
              <span className="flex items-center gap-1 font-['JetBrains_Mono'] tabular-nums">
                {isMaxed ? (
                  <span>
                    {upgrade.maxLevel}/{upgrade.maxLevel}
                  </span>
                ) : (
                  <>
                    <span>{formatMatter(cost, notation)} atoms</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </>
                )}
              </span>
            </button>
          </article>
        );
      })}
    </div>
  );
};
