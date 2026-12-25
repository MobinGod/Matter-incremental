import React, { useEffect } from 'react';
import { preloadInfinityAudio } from '../utils/sound';

const ORBIT_SPARKS = [
  { angle: 0, dist: 54, size: 3.5, delay: '0s', dur: '6.2s', color: '#fef9c3' },
  { angle: 72, dist: 62, size: 2.5, delay: '-1.2s', dur: '7.4s', color: '#fde047' },
  { angle: 144, dist: 52, size: 3, delay: '-2.6s', dur: '5.8s', color: '#ffffff' },
  { angle: 216, dist: 64, size: 2.8, delay: '-3.8s', dur: '6.9s', color: '#f59e0b' },
  { angle: 288, dist: 56, size: 3.2, delay: '-4.9s', dur: '6.4s', color: '#fef08a' },
] as const;

interface InfinityButtonProps {
  onTrigger?: () => void;
  disabled?: boolean;
}

export const InfinityButton: React.FC<InfinityButtonProps> = ({
  onTrigger,
  disabled = false,
}) => {
  useEffect(() => {
    preloadInfinityAudio();
  }, []);

  const isClickable = !disabled && typeof onTrigger === 'function';

  return (
    <div className="infinity-relic-stage relative mx-auto mt-6 flex w-full max-w-2xl flex-col items-center justify-center px-4 py-7 sm:mt-8 sm:py-9">
      {/* Ambient darkmatter-gold halo beneath the relic */}
      <div
        aria-hidden="true"
        className="infinity-relic-halo pointer-events-none absolute inset-x-8 top-1/2 h-28 -translate-y-1/2 rounded-full"
      />

      {/* Completely unique bespoke non-standard Button of Infinity (one-time awakening) */}
      <button
        type="button"
        disabled={!isClickable}
        aria-disabled={!isClickable}
        aria-label={isClickable ? 'Trigger Infinity' : 'Infinity (dormant)'}
        onClick={isClickable ? onTrigger : undefined}
        className={`infinity-relic-btn group relative flex min-h-[104px] w-full max-w-[440px] select-none items-center justify-center overflow-visible bg-transparent px-10 py-5 transition-[transform,filter] duration-200 focus:outline-none ${
          isClickable
            ? 'infinity-relic-btn-ready cursor-pointer hover:scale-[1.03] hover:brightness-125 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[#fef08a]/80'
            : 'cursor-not-allowed'
        }`}
      >
      {/* Orbiting sacred-geometry star sparks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        {ORBIT_SPARKS.map((sp, idx) => (
          <span
            key={idx}
            className="infinity-relic-spark absolute rounded-full"
            style={{
              width: sp.size * 2,
              height: sp.size * 2,
              background: sp.color,
              boxShadow: `0 0 ${sp.size * 4}px ${sp.color}`,
              ['--orbit-angle' as string]: `${sp.angle}deg`,
              ['--orbit-dist' as string]: `${sp.dist}px`,
              animationDelay: sp.delay,
              animationDuration: sp.dur,
            }}
          />
        ))}
      </span>

      {/* Outer beveled geometric shard frame (SVG so corners are truly bespoke, not a rounded rect!) */}
      <svg
        viewBox="0 0 460 118"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="inf-btn-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="22%" stopColor="#fde047" />
            <stop offset="46%" stopColor="#09060d" />
            <stop offset="56%" stopColor="#f59e0b" />
            <stop offset="78%" stopColor="#fef9c3" />
            <stop offset="100%" stopColor="#180d22" />
          </linearGradient>
          <linearGradient id="inf-btn-core" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#050308" />
            <stop offset="28%" stopColor="#181108" />
            <stop offset="50%" stopColor="#261a05" />
            <stop offset="72%" stopColor="#140d07" />
            <stop offset="100%" stopColor="#040206" />
          </linearGradient>
          <radialGradient id="inf-btn-gold-bleed" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="rgba(253, 224, 71, 0.32)" />
            <stop offset="55%" stopColor="rgba(217, 119, 6, 0.14)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
        </defs>

        {/* Outer void-shard silhouette */}
        <polygon
          points="28,8 432,8 456,34 456,84 432,110 28,110 4,84 4,34"
          fill="url(#inf-btn-core)"
          stroke="url(#inf-btn-rim)"
          strokeWidth="2.6"
          className="infinity-relic-polygon"
        />
        {/* Inner filigree bevel */}
        <polygon
          points="36,16 424,16 444,38 444,80 424,102 36,102 16,80 16,38"
          fill="url(#inf-btn-gold-bleed)"
          stroke="rgba(254, 240, 138, 0.48)"
          strokeWidth="1.1"
          strokeDasharray="10 6"
          className="infinity-relic-inner-dash"
        />
        {/* Creeping dark-matter fissure cracks across the relic corners */}
        <path
          d="M 8 59 L 44 54 L 66 64 L 82 57"
          fill="none"
          stroke="#020103"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 8 59 L 44 54 L 66 64 L 82 57"
          fill="none"
          stroke="rgba(253, 224, 71, 0.72)"
          strokeWidth="1"
          strokeLinecap="round"
          className="infinity-relic-seam"
        />
        <path
          d="M 452 59 L 416 64 L 394 54 L 378 61"
          fill="none"
          stroke="#020103"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 452 59 L 416 64 L 394 54 L 378 61"
          fill="none"
          stroke="rgba(253, 224, 71, 0.72)"
          strokeWidth="1"
          strokeLinecap="round"
          className="infinity-relic-seam"
        />
      </svg>

      {/* Left & Right diamond keystone clasps */}
      <span
        aria-hidden="true"
        className="infinity-relic-clasp absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 border border-[#fef08a] bg-[#0b070e]"
      />
      <span
        aria-hidden="true"
        className="infinity-relic-clasp absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 border border-[#fef08a] bg-[#0b070e]"
      />

      {/* Central rotating sigil & Infinity wordmark */}
      <span className="relative z-10 flex items-center gap-4">
        <span
          aria-hidden="true"
          className="infinity-relic-sigil-wrap relative flex h-12 w-12 shrink-0 items-center justify-center"
        >
          <svg viewBox="0 0 64 64" className="h-12 w-12 overflow-visible">
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="rgba(253, 224, 71, 0.42)"
              strokeWidth="1.2"
              strokeDasharray="4 5"
              className="infinity-relic-ring-spin"
            />
            <path
              d="M 18 32 C 18 24, 27 24, 32 32 C 37 40, 46 40, 46 32 C 46 24, 37 24, 32 32 C 27 40, 18 40, 18 32 Z"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="infinity-relic-lemniscate"
            />
          </svg>
        </span>

        <span className="flex flex-col items-start text-left">
          <span className="infinity-relic-title font-display text-[1.45rem] font-black tracking-[0.28em] uppercase sm:text-[1.75rem]">
            infinity
          </span>
          <span className="mt-0.5 font-['JetBrains_Mono'] text-[9.5px] tracking-[0.22em] text-amber-200/75 uppercase">
            {isClickable
              ? 'one-time awakening · shatter the cycle'
              : 'seal dormant · awaiting awakening'}
          </span>
        </span>
      </span>
    </button>
  </div>
  );
};
