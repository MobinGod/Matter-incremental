import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function formatInfinities(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0.00';
  if (value < 1000) return value.toFixed(2);
  if (value < 1e6) return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return value.toExponential(2).replace('+', '');
}

interface InfiniteSealsButtonProps {
  onClick: () => void;
}

export const InfiniteSealsButton: React.FC<InfiniteSealsButtonProps> = ({
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Open infinite seals"
    className="infinite-seals-btn group relative flex min-h-[34px] min-w-[168px] cursor-pointer select-none items-center justify-center overflow-visible bg-transparent px-3.5 py-1.5 transition-[transform,filter] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:brightness-120 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fef08a]/80"
  >
    {/* Dark-gold beveled geometric shard frame matching InfinityButton */}
    <svg
      viewBox="0 0 184 36"
      aria-hidden="true"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="seal-btn-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="28%" stopColor="#fde047" />
          <stop offset="52%" stopColor="#09060d" />
          <stop offset="76%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="seal-btn-core" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#040207" />
          <stop offset="50%" stopColor="#1b1306" />
          <stop offset="100%" stopColor="#040207" />
        </linearGradient>
      </defs>
      <polygon
        points="11,2 173,2 182,11 182,25 173,34 11,34 2,25 2,11"
        fill="url(#seal-btn-core)"
        stroke="url(#seal-btn-rim)"
        strokeWidth="1.6"
      />
      <polygon
        points="14,6 170,6 177,13 177,23 170,30 14,30 7,23 7,13"
        fill="rgba(253, 224, 71, 0.08)"
        stroke="rgba(254, 240, 138, 0.34)"
        strokeWidth="0.8"
        strokeDasharray="5 4"
      />
    </svg>

    <span
      aria-hidden="true"
      className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border border-[#fef08a] bg-[#0b070e]"
    />
    <span
      aria-hidden="true"
      className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border border-[#fef08a] bg-[#0b070e]"
    />

    <span className="relative z-10 flex items-center gap-1.5">
      <svg
        viewBox="0 0 32 16"
        aria-hidden="true"
        className="h-3 w-5 shrink-0"
      >
        <path
          d="M 4 8 C 4 3, 12 3, 16 8 C 20 13, 28 13, 28 8 C 28 3, 20 3, 16 8 C 12 13, 4 13, 4 8 Z"
          fill="none"
          stroke="#fef08a"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      <span className="infinity-relic-title font-display text-[10.5px] font-bold tracking-[0.14em] uppercase whitespace-nowrap">
        infinite seals
      </span>
    </span>
  </button>
);

interface InfiniteSealsScreenProps {
  infinities: number;
  infinitiesPerSec: number;
  onBack: () => void;
}

export const InfiniteSealsScreen: React.FC<InfiniteSealsScreenProps> = ({
  infinities,
  infinitiesPerSec,
  onBack,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Infinite Seals"
    className="fixed inset-0 z-[80] bg-black"
  >
    {/* Top-Left: small black "infinities" UI counter (similar to Matter UI) + Back button */}
    <div className="fixed top-4 left-4 flex flex-col items-start gap-2 sm:top-5 sm:left-5">
      <section
        aria-label="Infinities balance"
        className="relative overflow-hidden rounded-2xl border border-amber-300/24 bg-[#07050c] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,251,235,0.1),0_16px_38px_rgba(0,0,0,0.9),0_0_24px_rgba(250,204,21,0.08)]"
      >
        <div className="relative flex items-baseline gap-3.5">
          <span className="font-display text-xs font-semibold tracking-wider text-amber-200/75 uppercase">
            infinities
          </span>
          <span className="font-['JetBrains_Mono'] text-xl font-semibold tabular-nums text-[#fefce8] sm:text-2xl">
            {formatInfinities(infinities)}
          </span>
        </div>
        <p className="relative mt-0.5 font-['JetBrains_Mono'] text-[11px] tabular-nums text-amber-200/65">
          +{formatInfinities(infinitiesPerSec)}/s
        </p>
      </section>

      <button
        type="button"
        onClick={onBack}
        className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-200/22 bg-[#09080c] px-3.5 py-1.5 font-['JetBrains_Mono'] text-xs font-semibold tracking-wide text-amber-100/90 transition-[border-color,filter,transform] duration-150 hover:border-amber-200/45 hover:brightness-125 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back</span>
      </button>
    </div>
  </div>
);
