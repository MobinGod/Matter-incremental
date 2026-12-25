import React, { useMemo, useState } from 'react';
import { Check, Crown, Gem, Infinity as InfinityIcon, Lock, Trophy, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  type AchievementBonuses,
  type AchievementReward,
  formatAchievementReward,
} from '../utils/achievements';

interface AchievementsModalProps {
  unlockedIds: ReadonlyArray<string>;
  rewardsMap: Record<string, AchievementReward>;
  rewardsEnabled: boolean;
  bonuses: AchievementBonuses;
  onToggleRewards: () => void;
  onClose: () => void;
}

type StatusFilter = 'all' | 'unlocked' | 'locked';
type ScopeFilter = 'all' | 'ch1' | 'ch2';

interface IndexedAchievement {
  ach: (typeof ACHIEVEMENTS)[number];
  globalIndex: number;
  isUnlocked: boolean;
}

interface TierGroup {
  tier: number;
  items: IndexedAchievement[];
  totalInTier: number;
  unlockedInTier: number;
}

function getTierSubtitle(tier: number): string {
  if (tier === 15) return 'Infinite Sovereign Finale';
  if (tier === 14) return 'Threshold of Infinity';
  if (tier === 13) return 'Evolution V · Secretency & Infirmary';
  if (tier === 12) return 'Enchanted Runes';
  if (tier === 11) return 'Divinity & Mytosis Mastery';
  if (tier === 10) return 'Chapter 2 Expansion';
  if (tier === 9) return 'Chapter 2';
  return 'Chapter 1';
}

const DiamondStar: React.FC<{
  className?: string;
  color: string;
  delay?: string;
}> = ({ className = '', color, delay = '0s' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`tier11-gem-glint pointer-events-none absolute ${className}`}
    style={{ animationDelay: delay }}
  >
    <path
      d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z"
      fill={color}
    />
  </svg>
);

const SovereignCrownSvg: React.FC<{ unlocked: boolean }> = ({ unlocked }) => (
  <svg
    viewBox="0 0 180 156"
    aria-hidden="true"
    className={`h-full w-full ${unlocked ? 'drop-shadow-[0_0_28px_rgba(245,196,66,0.68)]' : 'drop-shadow-[0_0_20px_rgba(180,130,30,0.42)]'}`}
  >
    <defs>
      <linearGradient id="t13-darkmatter-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="16%" stopColor="#fde047" />
        <stop offset="32%" stopColor="#1b120e" />
        <stop offset="50%" stopColor="#d4a017" />
        <stop offset="68%" stopColor="#dc2626" />
        <stop offset="84%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#09050c" />
      </linearGradient>
      <linearGradient id="t13-gold-band" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="22%" stopColor="#eab308" />
        <stop offset="52%" stopColor="#1a1019" />
        <stop offset="76%" stopColor="#9f1239" />
        <stop offset="100%" stopColor="#0b050a" />
      </linearGradient>
      <linearGradient id="t13-blood-ruby" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fff1f2" />
        <stop offset="28%" stopColor="#f43f5e" />
        <stop offset="62%" stopColor="#b91c1c" />
        <stop offset="100%" stopColor="#450a0a" />
      </linearGradient>
      <linearGradient id="t13-diamond" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="38%" stopColor="#fef3c7" />
        <stop offset="68%" stopColor="#a5f3fc" />
        <stop offset="100%" stopColor="#c4b5fd" />
      </linearGradient>
      <linearGradient id="t13-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d1fae5" />
        <stop offset="42%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#065f46" />
      </linearGradient>
      <linearGradient id="t13-sapphire" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="42%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
      <linearGradient id="t13-amethyst" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f5d0fe" />
        <stop offset="42%" stopColor="#c084fc" />
        <stop offset="100%" stopColor="#581c87" />
      </linearGradient>
      <radialGradient id="t13-halo-core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef9c3" stopOpacity={unlocked ? '0.68' : '0.3'} />
        <stop offset="32%" stopColor="#d97706" stopOpacity={unlocked ? '0.46' : '0.22'} />
        <stop offset="58%" stopColor="#1e1028" stopOpacity={unlocked ? '0.42' : '0.22'} />
        <stop offset="80%" stopColor="#dc2626" stopOpacity={unlocked ? '0.22' : '0.1'} />
        <stop offset="100%" stopColor="#000000" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Darkmatter-gold & crimson radiant halo backdrop */}
    <circle cx="90" cy="82" r="72" fill="url(#t13-halo-core)" />

    {/* Rotating outer solar gold, darkmatter & crimson ray burst */}
    <g className="tier11-ray-spin" opacity={unlocked ? 0.78 : 0.36}>
      {Array.from({ length: 12 }).map((_, idx) => {
        const angle = idx * 30;
        const fill =
          idx % 4 === 0
            ? '#fde047'
            : idx % 4 === 1
              ? '#ef4444'
              : idx % 4 === 2
                ? '#c084fc'
                : '#fffbeb';
        return (
          <polygon
            key={angle}
            points="90,8 93.8,42 86.2,42"
            fill={fill}
            opacity={idx % 2 === 0 ? 0.82 : 0.44}
            transform={`rotate(${angle} 90 82)`}
          />
        );
      })}
    </g>

    {/* Rotating inner darkmatter-gold filigree ring */}
    <g className="tier11-ray-spin-reverse" opacity={unlocked ? 0.88 : 0.48}>
      <circle
        cx="90"
        cy="82"
        r="58"
        fill="none"
        stroke="url(#t13-darkmatter-gold)"
        strokeWidth="1.35"
        strokeDasharray="4 6"
      />
    </g>

    {/* Deep darkmatter obsidian cushion inside crown arches */}
    <path
      d="M42 106 C38 74, 58 56, 90 52 C122 56, 142 74, 138 106 Z"
      fill={unlocked ? '#120810' : '#09040a'}
      opacity="0.92"
    />

    {/* Royal arches behind front spires */}
    <path
      d="M44 106 C42 68, 66 48, 90 46 C114 48, 138 68, 136 106"
      fill="none"
      stroke="url(#t13-darkmatter-gold)"
      strokeWidth="3.8"
      strokeLinecap="round"
    />
    <path
      d="M62 106 C62 72, 74 52, 90 46 C106 52, 118 72, 118 106"
      fill="none"
      stroke="#fde68a"
      strokeWidth="1.8"
      strokeOpacity="0.78"
    />

    {/* Main Darkmatter-Gold & Crimson Sovereign Crown Body */}
    <path
      d="M28 112 L18 56 L54 84 L74 42 L90 70 L106 42 L126 84 L162 56 L152 112 Z"
      fill="url(#t13-darkmatter-gold)"
      stroke="#fef3c7"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />

    {/* Inner obsidian bevel highlight along spires */}
    <path
      d="M32 107 L24 65 L55 88 L74 50 L90 75 L106 50 L125 88 L156 65 L148 107 Z"
      fill="none"
      stroke="#140905"
      strokeWidth="1.5"
      strokeOpacity="0.72"
      strokeLinejoin="round"
    />

    {/* Crown Base Band */}
    <rect
      x="26"
      y="108"
      width="128"
      height="22"
      rx="6"
      fill="url(#t13-gold-band)"
      stroke="#fde68a"
      strokeWidth="1.4"
    />
    {/* Band inner gold-rose trim */}
    <line
      x1="31"
      y1="112"
      x2="149"
      y2="112"
      stroke="#fef3c7"
      strokeWidth="1"
      strokeOpacity="0.78"
    />
    <line
      x1="31"
      y1="126"
      x2="149"
      y2="126"
      stroke="#fb7185"
      strokeWidth="0.9"
      strokeOpacity="0.58"
    />

    {/* Top Sovereign Darkmatter-Gold & Blood-Diamond Finial */}
    <g transform="translate(90 27)">
      <polygon
        points="0,-20 13.5,-4 0,18 -13.5,-4"
        fill="url(#t13-darkmatter-gold)"
        stroke="#fef9c3"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <polygon
        points="0,-20 6,-4 0,4 -6,-4"
        fill="#fffbeb"
        fillOpacity="0.82"
      />
      <polygon
        points="-13.5,-4 -6,-4 0,18"
        fill="#12070f"
        fillOpacity="0.6"
      />
      <polygon
        points="13.5,-4 6,-4 0,18"
        fill="#dc2626"
        fillOpacity="0.4"
      />
    </g>

    {/* Side spire orbs & crimson-gold tips */}
    <circle cx="18" cy="52" r="7" fill="url(#t13-blood-ruby)" stroke="#fde047" strokeWidth="1.3" />
    <circle cx="162" cy="52" r="7" fill="url(#t13-blood-ruby)" stroke="#fde047" strokeWidth="1.3" />
    <polygon points="74,32 80,41 74,50 68,41" fill="url(#t13-diamond)" stroke="#fffbeb" strokeWidth="1" />
    <polygon points="106,32 112,41 106,50 100,41" fill="url(#t13-amethyst)" stroke="#faf5ff" strokeWidth="1" />

    {/* Center Crown Chest Blood-Ruby Heart */}
    <polygon
      points="90,81 103,94 90,107 77,94"
      fill="url(#t13-blood-ruby)"
      stroke="#fde68a"
      strokeWidth="1.5"
    />
    <polygon points="90,85 98,94 90,103 82,94" fill="#fef08a" fillOpacity="0.4" />

    {/* Band Sovereign Jewels: Amethyst · Emerald · Diamond · Sapphire · Blood Ruby */}
    <polygon points="44,113 50,119 44,125 38,119" fill="url(#t13-amethyst)" stroke="#faf5ff" strokeWidth="0.9" />
    <polygon points="67,112 74,119 67,126 60,119" fill="url(#t13-emerald)" stroke="#ecfdf5" strokeWidth="1" />
    <polygon points="90,111 99,119 90,127 81,119" fill="url(#t13-diamond)" stroke="#ffffff" strokeWidth="1.2" />
    <polygon points="113,112 120,119 113,126 106,119" fill="url(#t13-sapphire)" stroke="#f0f9ff" strokeWidth="1" />
    <polygon points="136,113 142,119 136,125 130,119" fill="url(#t13-blood-ruby)" stroke="#fff1f2" strokeWidth="0.9" />

    {/* Small gold rivets between jewels */}
    {[55.5, 78.5, 101.5, 124.5].map((cx) => (
      <circle key={cx} cx={cx} cy="119" r="2" fill="#fef08a" opacity="0.95" />
    ))}

    {/* Crisp specular gleam on base band */}
    <path
      d="M34 114 L78 114 L70 118 L34 118 Z"
      fill="#ffffff"
      opacity="0.28"
    />
  </svg>
);

const CROWN_JEWELS = [
  { name: 'Darkmatter', bg: 'from-amber-200 via-zinc-900 to-purple-950', ring: 'rgba(217,119,6,0.9)' },
  { name: 'Solar Gold', bg: 'from-yellow-50 via-amber-400 to-yellow-700', ring: 'rgba(253,224,71,0.88)' },
  { name: 'Blood Ruby', bg: 'from-rose-200 via-red-600 to-red-950', ring: 'rgba(220,38,38,0.85)' },
  { name: 'Diamond', bg: 'from-white via-amber-50 to-cyan-200', ring: 'rgba(255,251,235,0.85)' },
  { name: 'Amethyst', bg: 'from-fuchsia-200 via-purple-500 to-purple-950', ring: 'rgba(192,132,252,0.82)' },
  { name: 'Emerald', bg: 'from-emerald-200 via-emerald-400 to-emerald-800', ring: 'rgba(52,211,153,0.8)' },
  { name: 'Sapphire', bg: 'from-sky-200 via-sky-400 to-blue-800', ring: 'rgba(56,189,248,0.8)' },
] as const;

const RISING_DIAMONDS = [
  { left: '8%', bottom: '8%', size: 6, color: '#fde047', delay: '0s', dur: '4.9s' },
  { left: '19%', bottom: '12%', size: 5, color: '#ef4444', delay: '1.2s', dur: '4.6s' },
  { left: '34%', bottom: '6%', size: 7, color: '#fffbeb', delay: '2.2s', dur: '5.4s' },
  { left: '52%', bottom: '10%', size: 6, color: '#d97706', delay: '0.6s', dur: '4.8s' },
  { left: '68%', bottom: '14%', size: 5, color: '#c084fc', delay: '1.8s', dur: '5.0s' },
  { left: '81%', bottom: '8%', size: 6, color: '#fb7185', delay: '2.9s', dur: '5.3s' },
  { left: '92%', bottom: '11%', size: 5, color: '#fef08a', delay: '0.4s', dur: '5.1s' },
] as const;

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  unlockedIds,
  rewardsMap,
  rewardsEnabled,
  bonuses,
  onToggleRewards,
  onClose,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');

  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);

  const totalCount = ACHIEVEMENTS.length;
  const unlockedCount = unlockedSet.size;
  const completionPct =
    totalCount > 0 ? Math.min(100, (unlockedCount / totalCount) * 100) : 0;

  const { groups, matchingCount } = useMemo(() => {
    const tierTotals = new Map<number, { total: number; unlocked: number }>();
    const grouped = new Map<number, IndexedAchievement[]>();
    let matched = 0;

    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const ach = ACHIEVEMENTS[i];
      const isUnlocked = unlockedSet.has(ach.id);
      const counts = tierTotals.get(ach.tier) ?? { total: 0, unlocked: 0 };
      counts.total += 1;
      if (isUnlocked) counts.unlocked += 1;
      tierTotals.set(ach.tier, counts);

      if (statusFilter === 'unlocked' && !isUnlocked) continue;
      if (statusFilter === 'locked' && isUnlocked) continue;
      if (scopeFilter === 'ch1' && ach.tier >= 9) continue;
      if (scopeFilter === 'ch2' && ach.tier < 9) continue;

      matched += 1;
      const list = grouped.get(ach.tier);
      const entry: IndexedAchievement = { ach, globalIndex: i, isUnlocked };
      if (list) list.push(entry);
      else grouped.set(ach.tier, [entry]);
    }

    const sortedGroups: TierGroup[] = Array.from(grouped.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([tier, items]) => {
        const totals = tierTotals.get(tier) ?? { total: items.length, unlocked: 0 };
        return {
          tier,
          items,
          totalInTier: totals.total,
          unlockedInTier: totals.unlocked,
        };
      });

    return { groups: sortedGroups, matchingCount: matched };
  }, [unlockedSet, statusFilter, scopeFilter]);

  const ch2MultDisplay =
    bonuses.ch2Mult >= 1000
      ? bonuses.ch2Mult.toExponential(2)
      : bonuses.ch2Mult.toFixed(2);

  return (
    <div
      className="animate-settings-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/72 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <section
        id="achievements-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievements-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-settings-pop relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-yellow-300/24 bg-[#07060c]/96 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_32px_80px_rgba(0,0,0,0.92),0_0_54px_rgba(250,204,21,0.12)] backdrop-blur-md bg-[radial-gradient(ellipse_68%_32%_at_50%_0%,rgba(250,204,21,0.09)_0%,transparent_68%),radial-gradient(ellipse_44%_30%_at_95%_100%,rgba(56,189,248,0.08)_0%,transparent_72%)]"
      >
        {/* Subtle ambient sweep */}
        <span
          aria-hidden="true"
          className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-transparent via-yellow-200/10 to-transparent"
        />

        {/* Pinned Header */}
        <header className="relative z-10 shrink-0 border-b border-white/[0.08] bg-[#0a0812]/80 px-4 py-3.5 backdrop-blur-sm sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-yellow-300/30 bg-gradient-to-br from-yellow-400/20 to-amber-900/25 shadow-[inset_0_1px_0_rgba(254,240,138,0.28),0_4px_16px_rgba(250,204,21,0.18)]">
                <Trophy
                  className="h-4.5 w-4.5 text-yellow-200"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <h2
                  id="achievements-title"
                  className="font-display text-lg font-bold tracking-tight text-yellow-50 sm:text-xl"
                >
                  Achievements
                </h2>
                <p className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-slate-400">
                  <span className="font-semibold text-yellow-200/90">
                    {unlockedCount}
                  </span>{' '}
                  / {totalCount} unlocked · {completionPct.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {/* Sleek Rewards Toggle Switch */}
              <button
                type="button"
                onClick={onToggleRewards}
                role="switch"
                aria-checked={rewardsEnabled}
                className={`group flex min-h-[36px] cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300/75 ${
                  rewardsEnabled
                    ? 'border-yellow-300/40 bg-yellow-400/[0.11] text-yellow-100 hover:border-yellow-300/60 hover:bg-yellow-400/[0.17]'
                    : 'border-white/12 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                <span className="font-['JetBrains_Mono'] tracking-wide">
                  Rewards
                </span>
                <span
                  aria-hidden="true"
                  className={`relative flex h-4.5 w-8 items-center rounded-full p-0.5 transition-colors duration-200 ${
                    rewardsEnabled ? 'bg-yellow-400/80' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full bg-[#09080f] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      rewardsEnabled ? 'translate-x-3.5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close achievements"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-400 transition-[transform,background-color,border-color,color] duration-150 hover:border-white/28 hover:bg-white/10 hover:text-white active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300/75"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Hairline Completion Progress Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.05]">
            <div
              className="h-full bg-gradient-to-r from-amber-300 via-emerald-400 to-sky-300 shadow-[0_0_10px_rgba(250,204,21,0.55)] transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </header>

        {/* Active Bonus Summary Strip */}
        <div className="relative z-10 shrink-0 border-b border-white/[0.07] bg-black/30 px-4 py-2.5 sm:px-6">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              {
                label: 'Matter',
                value: `${bonuses.matterMult.toFixed(3)}x`,
                accent: 'text-yellow-200',
              },
              {
                label: 'Atoms',
                value: `${bonuses.atomsMult.toFixed(3)}x`,
                accent: 'text-yellow-200',
              },
              {
                label: 'Game Speed',
                value: `${bonuses.gameSpeedMult.toFixed(3)}x`,
                accent: 'text-yellow-200',
              },
              {
                label: 'Ch.2 Cells',
                value: `${ch2MultDisplay}x`,
                accent: 'text-emerald-300',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5"
              >
                <span className="text-[10px] font-medium tracking-wide text-slate-400 uppercase">
                  {stat.label}
                </span>
                <span
                  className={`font-['JetBrains_Mono'] text-[11px] font-semibold tabular-nums transition-opacity ${
                    rewardsEnabled
                      ? stat.accent
                      : 'text-slate-500 opacity-70'
                  }`}
                >
                  {rewardsEnabled ? stat.value : 'Paused'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#08070e]/90 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'unlocked', 'locked'] as const).map((status) => {
              const active = statusFilter === status;
              const label =
                status === 'all'
                  ? 'All'
                  : status === 'unlocked'
                    ? 'Unlocked'
                    : 'Locked';
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-[background-color,border-color,color] duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300/60 ${
                    active
                      ? 'border-yellow-300/45 bg-yellow-400/15 text-yellow-100'
                      : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}

            <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/10" />

            {(['all', 'ch1', 'ch2'] as const).map((scope) => {
              const active = scopeFilter === scope;
              const label =
                scope === 'all'
                  ? 'All Chapters'
                  : scope === 'ch1'
                    ? 'Ch.1 (1–8)'
                    : 'Ch.2 (9–14)';
              return (
                <button
                  key={scope}
                  type="button"
                  onClick={() => setScopeFilter(scope)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-[background-color,border-color,color] duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60 ${
                    active
                      ? scope === 'ch2'
                        ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                        : 'border-yellow-300/45 bg-yellow-400/15 text-yellow-100'
                      : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <span className="font-['JetBrains_Mono'] text-[10px] tabular-nums text-slate-500">
            Showing {matchingCount} / {totalCount}
          </span>
        </div>

        {/* Scrollable Tier-Grouped Achievement Grid */}
        <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-14 text-center">
              <Lock className="h-6 w-6 text-slate-500" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-medium text-slate-300">
                No achievements match this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setScopeFilter('all');
                }}
                className="mt-3 cursor-pointer rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-yellow-300/40 hover:bg-yellow-400/10"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-7 pb-5">
              {groups.map((group) => {
                const isTier15Group = group.tier === 15;
                const isTier14InfinityGroup = group.tier === 14;
                const isTier14Group = group.tier === 13;
                const isTier13Group = isTier15Group;
                const isTier12Group = group.tier === 12;
                const isTier11Group = group.tier === 11;
                const isTier10Group = group.tier === 10;
                const isTier9Group = group.tier === 9;
                const tierPct =
                  group.totalInTier > 0
                    ? (group.unlockedInTier / group.totalInTier) * 100
                    : 0;
                const tierComplete =
                  group.totalInTier > 0 &&
                  group.unlockedInTier === group.totalInTier;

                return (
                  <section key={group.tier} aria-label={`Tier ${group.tier}`}>
                    {/* Tier Section Header */}
                    <div className="mb-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`rounded-full ${
                            isTier14InfinityGroup
                              ? 'h-4.5 w-1.5 bg-gradient-to-b from-white via-amber-300 to-zinc-950 shadow-[0_0_16px_rgba(253,224,71,0.85)]'
                              : isTier14Group
                                ? 'h-4.5 w-1.5 bg-gradient-to-b from-zinc-200 via-red-500 to-zinc-900 shadow-[0_0_14px_rgba(239,68,68,0.75)]'
                                : isTier13Group
                                  ? 'h-4.5 w-1.5 bg-gradient-to-b from-amber-100 via-yellow-500 to-red-700 shadow-[0_0_16px_rgba(245,196,66,0.9)]'
                                  : isTier12Group
                                    ? 'h-4 w-1.5 bg-gradient-to-b from-fuchsia-200 via-purple-400 to-pink-500 shadow-[0_0_12px_rgba(232,121,249,0.82)]'
                                    : isTier11Group
                                      ? 'h-4 w-1.5 bg-gradient-to-b from-white via-amber-200 to-amber-500 shadow-[0_0_12px_rgba(253,224,71,0.8)]'
                                      : isTier10Group
                                        ? 'h-3.5 w-1 bg-gradient-to-b from-sky-300 via-cyan-300 to-teal-400 shadow-[0_0_10px_rgba(56,189,248,0.65)]'
                                        : isTier9Group
                                          ? 'h-3.5 w-1 bg-emerald-400/90 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                                          : 'h-3.5 w-1 bg-yellow-300/80 shadow-[0_0_8px_rgba(250,204,21,0.35)]'
                          }`}
                        />
                        <h3
                          className={`font-display text-xs font-bold tracking-[0.08em] uppercase ${
                            isTier14InfinityGroup
                              ? 'tier14-inf-title text-[14px]'
                              : isTier14Group
                                ? 'text-rose-100 text-[13.5px]'
                                : isTier13Group
                                  ? 'tier13-title-shimmer text-sm'
                                  : isTier12Group
                                    ? 'tier12-enchant-title text-[13px]'
                                    : isTier11Group
                                      ? 'tier11-title-shimmer text-[13px]'
                                      : isTier10Group
                                        ? 'text-sky-200'
                                        : isTier9Group
                                          ? 'text-emerald-300'
                                          : 'text-yellow-100/90'
                          }`}
                        >
                          Tier {group.tier}
                        </h3>
                        <span
                          className={`text-[11px] ${
                            isTier14InfinityGroup
                              ? 'text-amber-100/80'
                              : isTier14Group
                                ? 'text-rose-200/75'
                                : isTier13Group
                                  ? 'text-amber-200/85'
                                  : isTier12Group
                                    ? 'text-fuchsia-200/78'
                                    : isTier11Group
                                      ? 'text-amber-200/78'
                                      : isTier10Group
                                        ? 'text-sky-300/65'
                                        : 'text-slate-500'
                          }`}
                        >
                          {getTierSubtitle(group.tier)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/[0.07] sm:block">
                          <div
                            className={`h-full rounded-full transition-[width] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              isTier14InfinityGroup
                                ? 'bg-gradient-to-r from-zinc-900 via-amber-400 to-white shadow-[0_0_12px_rgba(253,224,71,0.8)]'
                                : isTier14Group
                                  ? 'bg-gradient-to-r from-zinc-500 via-red-500 to-rose-200 shadow-[0_0_10px_rgba(244,63,94,0.72)]'
                                  : isTier13Group
                                    ? 'bg-gradient-to-r from-amber-300 via-yellow-500 to-red-600 shadow-[0_0_12px_rgba(245,196,66,0.88)]'
                                    : isTier12Group
                                      ? 'bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-300 shadow-[0_0_10px_rgba(232,121,249,0.78)]'
                                      : isTier11Group
                                        ? 'bg-gradient-to-r from-amber-300 via-white to-amber-200 shadow-[0_0_10px_rgba(253,224,71,0.78)]'
                                        : isTier10Group
                                          ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300'
                                          : isTier9Group
                                            ? 'bg-emerald-400'
                                            : 'bg-yellow-300'
                            }`}
                            style={{ width: `${tierPct}%` }}
                          />
                        </div>
                        <span
                          className={`font-['JetBrains_Mono'] text-[11px] font-medium tabular-nums ${
                            tierComplete
                              ? isTier14InfinityGroup
                                ? 'text-amber-100'
                                : isTier14Group
                                  ? 'text-rose-100'
                                  : isTier13Group
                                    ? 'text-amber-100'
                                    : isTier12Group
                                      ? 'text-fuchsia-100'
                                      : isTier11Group
                                        ? 'text-amber-100'
                                        : isTier10Group
                                          ? 'text-sky-200'
                                          : isTier9Group
                                            ? 'text-emerald-300'
                                            : 'text-yellow-200'
                              : 'text-slate-400'
                          }`}
                        >
                          {group.unlockedInTier}/{group.totalInTier}
                        </span>
                      </div>
                    </div>

                    {/* Tier Cards Grid */}
                    <div
                      className={`grid grid-cols-1 gap-2.5 ${
                        isTier13Group || isTier14InfinityGroup
                          ? ''
                          : 'sm:grid-cols-2 lg:grid-cols-3'
                      }`}
                    >
                      {group.items.map(({ ach, globalIndex, isUnlocked }) => {
                        /* ===== TIER 14 UNIQUE ANIMATED 'UNLOCK THE INFINITY' SHOWCASE ===== */
                        if (ach.tier === 14) {
                          return (
                            <article
                              key={ach.id}
                              className={`tier14-inf-card relative overflow-hidden rounded-2xl border p-5 sm:p-6 ${
                                isUnlocked
                                  ? 'tier14-inf-card-unlocked border-[#fef08a]/85'
                                  : 'tier14-inf-card-locked border-amber-400/35'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="tier14-inf-crack pointer-events-none absolute inset-0"
                              />
                              <span
                                aria-hidden="true"
                                className="tier14-inf-flash-dot pointer-events-none absolute top-3 right-3 h-2 w-2 rounded-full bg-white"
                              />
                              <div className="relative z-10 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
                                <div className="tier14-inf-medallion relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#fef08a]/70 bg-black/75">
                                  <span
                                    aria-hidden="true"
                                    className="tier14-inf-ring absolute inset-1.5 rounded-xl border border-dashed border-amber-300/60"
                                  />
                                  <InfinityIcon
                                    className={`h-9 w-9 ${
                                      isUnlocked
                                        ? 'tier14-inf-glyph text-[#fef9c3]'
                                        : 'text-amber-300/60'
                                    }`}
                                    aria-hidden="true"
                                  />
                                </div>

                                <div className="min-w-0 flex-1 text-center sm:text-left">
                                  <p className="font-['JetBrains_Mono'] text-[10px] font-bold tracking-[0.18em] text-amber-200/85 uppercase tabular-nums">
                                    #{String(globalIndex + 1).padStart(3, '0')} · TIER 14 · CHAPTER 2
                                  </p>
                                  <h4
                                    className={`font-display mt-1 text-xl font-black tracking-[0.06em] uppercase sm:text-2xl ${
                                      isUnlocked ? 'tier14-inf-title' : 'text-amber-100/75'
                                    }`}
                                  >
                                    {ach.title}
                                  </h4>
                                  <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-amber-50/82">
                                    {ach.description}
                                  </p>
                                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 border-t border-amber-300/20 pt-2.5 sm:justify-between">
                                    <span className="font-['JetBrains_Mono'] text-[10.5px] text-amber-100/80">
                                      Pure Prestige Relic · No Stat Boosts
                                    </span>
                                    <span
                                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold tracking-[0.08em] uppercase ${
                                        isUnlocked
                                          ? 'border-[#fef08a]/80 bg-amber-500/20 text-[#fefce8] shadow-[0_0_16px_rgba(253,224,71,0.48)]'
                                          : 'border-amber-300/25 bg-black/50 text-amber-200/65'
                                      }`}
                                    >
                                      {isUnlocked ? (
                                        <>
                                          <Check className="h-3 w-3" aria-hidden="true" />
                                          Infinity Unlocked
                                        </>
                                      ) : (
                                        <>
                                          <Lock className="h-3 w-3" aria-hidden="true" />
                                          Locked
                                        </>
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        }

                        /* ===== TIER 15 DARKMATTER-GOLD & BLOOD SOVEREIGN CROWN SHOWCASE ===== */
                        if (ach.tier === 15) {
                          return (
                            <div
                              key={ach.id}
                              className={
                                isUnlocked
                                  ? 'tier13-crown-frame'
                                  : 'tier13-crown-frame-locked'
                              }
                            >
                              <article
                                className={`relative z-10 p-5 sm:p-7 ${
                                  isUnlocked
                                    ? 'tier13-crown-card tier13-crown-sheen'
                                    : 'tier13-crown-card-locked tier13-crown-sheen'
                                }`}
                              >
                                {/* Floating golden darkmatter & crimson embers */}
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 overflow-hidden"
                                >
                                  {RISING_DIAMONDS.map((d, idx) => (
                                    <span
                                      key={idx}
                                      className="tier11-diamond-rise absolute"
                                      style={{
                                        left: d.left,
                                        bottom: d.bottom,
                                        width: d.size,
                                        height: d.size,
                                        background: d.color,
                                        opacity: isUnlocked ? 0.94 : 0.48,
                                        boxShadow: `0 0 ${d.size * 2.6}px ${d.color}`,
                                        animationDelay: d.delay,
                                        animationDuration: d.dur,
                                      }}
                                    />
                                  ))}
                                </div>

                                <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
                                  {/* Darkmatter-Gold & Blood Sovereign Animated Crown Medallion */}
                                  <div className="relative flex h-36 w-40 shrink-0 items-center justify-center sm:h-40 sm:w-44">
                                    <div
                                      className={`h-full w-full ${isUnlocked ? 'tier11-crown-float' : ''}`}
                                    >
                                      <SovereignCrownSvg unlocked={isUnlocked} />
                                    </div>
                                    <DiamondStar
                                      className="top-2 left-3 h-4 w-4"
                                      color="#fef9c3"
                                      delay="0s"
                                    />
                                    <DiamondStar
                                      className="top-4 right-2 h-3.5 w-3.5"
                                      color="#ef4444"
                                      delay="0.7s"
                                    />
                                    <DiamondStar
                                      className="bottom-6 left-1 h-3 w-3"
                                      color="#fde047"
                                      delay="1.4s"
                                    />
                                    <DiamondStar
                                      className="right-3 bottom-5 h-3.5 w-3.5"
                                      color="#c084fc"
                                      delay="2.0s"
                                    />
                                  </div>

                                  {/* Crown Typography & Royal Metadata */}
                                  <div className="min-w-0 flex-1 text-center sm:text-left">
                                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                      <span className="font-['JetBrains_Mono'] text-[10.5px] font-bold tracking-[0.18em] text-amber-200/92 uppercase tabular-nums">
                                        #{String(globalIndex + 1).padStart(3, '0')} · TIER 15 · DARKMATTER SOVEREIGN
                                      </span>
                                    </div>

                                    <h4
                                      className={`font-display mt-1.5 text-2xl font-black tracking-tight sm:text-3xl ${
                                        isUnlocked
                                          ? 'tier13-title-shimmer'
                                          : 'tier13-title-locked'
                                      }`}
                                    >
                                      {ach.title}
                                    </h4>

                                    <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-amber-50/88">
                                      {ach.description}
                                    </p>

                                    {/* Darkmatter-Gold & Multi-Gem Crest Strip */}
                                    <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                                      {CROWN_JEWELS.map((gem) => (
                                        <span
                                          key={gem.name}
                                          className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-amber-100/80 uppercase"
                                        >
                                          <span
                                            aria-hidden="true"
                                            className={`inline-block h-2.5 w-2.5 rotate-45 bg-gradient-to-br ${gem.bg}`}
                                            style={{
                                              boxShadow: isUnlocked
                                                ? `0 0 11px ${gem.ring}`
                                                : `0 0 6px ${gem.ring}`,
                                            }}
                                          />
                                          {gem.name}
                                        </span>
                                      ))}
                                    </div>

                                    {/* Pure Prestige Footer — NO Stat Boosts */}
                                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3 border-t border-amber-300/24 pt-3 sm:justify-between">
                                      <span className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[11px] font-medium tracking-wide text-amber-100/92">
                                        <Gem
                                          className="h-3.5 w-3.5 text-amber-300"
                                          aria-hidden="true"
                                        />
                                        Pure Prestige Crown · No Stat Boosts
                                      </span>

                                      <span
                                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-['JetBrains_Mono'] text-[10.5px] font-bold tracking-[0.08em] uppercase ${
                                          isUnlocked
                                            ? 'border-amber-300/80 bg-gradient-to-r from-amber-600/45 via-zinc-950/65 to-red-700/45 text-amber-50 shadow-[0_0_22px_rgba(245,196,66,0.52)]'
                                            : 'border-amber-400/35 bg-white/[0.04] text-amber-200/82'
                                        }`}
                                      >
                                        {isUnlocked ? (
                                          <>
                                            <Crown className="h-3 w-3 text-amber-200" aria-hidden="true" />
                                            Darkmatter-Gold Sovereign
                                          </>
                                        ) : (
                                          <>
                                            <Lock className="h-3 w-3 text-amber-300/85" aria-hidden="true" />
                                            Locked · Complete All Trials
                                          </>
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </article>
                            </div>
                          );
                        }

                        /* ===== TIER 13 (SECRETENCY / INFIRMARY), TIER 12 (ENCHANTED AMETHYST), ... ===== */
                        const isTier14 = ach.tier === 13;
                        const isTier12 = ach.tier === 12;
                        const isTier11 = ach.tier === 11;
                        const isTier10 = ach.tier === 10;
                        const isCh2Tier = ach.tier >= 9;
                        const reward = rewardsMap[ach.id];
                        const rewardLabel = reward
                          ? formatAchievementReward(reward)
                          : isTier14
                            ? '2 secretency boosts + Ch.2 (×)'
                            : isTier12
                              ? '2 enchanted boosts + Ch.2 (×)'
                              : isTier11
                                ? '2 divine boosts + Ch.2 (×)'
                                : isTier10
                                  ? '2 radiant boosts + Ch.2 (×)'
                                  : isCh2Tier
                                    ? '2 strong boosts + Ch.2 (×)'
                                    : 'Small random boost';

                        return (
                          <article
                            key={ach.id}
                            className={`flex flex-col justify-between rounded-xl border p-3.5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
                              isTier14
                                ? isUnlocked
                                  ? 'border-rose-400/55 bg-gradient-to-br from-[#230c10]/95 via-[#111015]/96 to-[#070709]/98 shadow-[inset_0_1px_0_rgba(254,202,202,0.16),0_8px_24px_rgba(220,38,38,0.16)] hover:border-rose-300/75'
                                  : 'border-zinc-500/28 bg-gradient-to-br from-[#0e0d10]/95 to-[#060608]/98 hover:border-rose-400/38'
                                : isTier12
                                ? isUnlocked
                                  ? 'tier12-enchant-card-unlocked'
                                  : 'tier12-enchant-card-locked'
                                : isTier11
                                  ? isUnlocked
                                    ? 'tier11-card-unlocked'
                                    : 'tier11-card-locked'
                                  : isTier10
                                    ? isUnlocked
                                      ? 'tier10-card-unlocked'
                                      : 'tier10-card-locked'
                                    : isCh2Tier
                                      ? isUnlocked
                                        ? 'border-emerald-400/48 bg-gradient-to-br from-emerald-950/38 to-[#07120c]/95 shadow-[inset_0_1px_0_rgba(110,231,183,0.18),0_8px_22px_rgba(16,185,129,0.11)] hover:border-emerald-300/65'
                                        : 'border-emerald-500/18 bg-[#08100c]/90 shadow-[inset_0_1px_0_rgba(110,231,183,0.05)] hover:border-emerald-400/35 hover:bg-[#0b1510]'
                                      : isUnlocked
                                        ? 'border-yellow-300/42 bg-gradient-to-br from-yellow-950/26 to-[#0c0a12]/95 shadow-[inset_0_1px_0_rgba(254,240,138,0.14),0_8px_22px_rgba(250,204,21,0.08)] hover:border-yellow-300/60'
                                        : 'border-white/[0.08] bg-[#0c0b13]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-white/20 hover:bg-[#100e19]'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="min-w-0">
                                  <p
                                    className={`font-['JetBrains_Mono'] text-[10px] font-medium tabular-nums ${
                                      isTier14
                                        ? 'text-rose-200/85'
                                        : isTier12
                                          ? 'text-fuchsia-200/88'
                                          : isTier11
                                            ? 'text-amber-200/85'
                                            : isTier10
                                              ? 'text-sky-300/80'
                                              : isCh2Tier
                                                ? 'text-emerald-300/75'
                                                : 'text-slate-500'
                                    }`}
                                  >
                                    #{String(globalIndex + 1).padStart(3, '0')}
                                  </p>
                                  <h4
                                    className={`mt-0.5 text-[13.5px] font-semibold tracking-tight leading-snug ${
                                      isTier14
                                        ? isUnlocked
                                          ? 'text-rose-50'
                                          : 'text-zinc-200/82'
                                        : isTier12
                                          ? isUnlocked
                                            ? 'text-fuchsia-50'
                                            : 'text-fuchsia-100/80'
                                          : isTier11
                                            ? isUnlocked
                                              ? 'text-amber-50'
                                              : 'text-amber-100/82'
                                            : isTier10
                                              ? isUnlocked
                                                ? 'text-sky-100'
                                                : 'text-sky-100/78'
                                              : isCh2Tier
                                                ? isUnlocked
                                                  ? 'text-emerald-100'
                                                  : 'text-emerald-100/78'
                                                : isUnlocked
                                                  ? 'text-yellow-100'
                                                  : 'text-slate-200'
                                    }`}
                                  >
                                    {ach.title}
                                  </h4>
                                </div>

                                {/* Crisp Status Icon Medallion */}
                                {isUnlocked ? (
                                  <span
                                    aria-label="Unlocked"
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                      isTier14
                                        ? 'border-rose-300/75 bg-rose-500/22 text-rose-50 shadow-[0_0_12px_rgba(244,63,94,0.48)]'
                                        : isTier12
                                          ? 'border-fuchsia-300/72 bg-fuchsia-400/24 text-fuchsia-50 shadow-[0_0_12px_rgba(232,121,249,0.5)]'
                                          : isTier11
                                            ? 'border-amber-200/70 bg-amber-300/22 text-amber-50 shadow-[0_0_12px_rgba(253,224,71,0.48)]'
                                            : isTier10
                                              ? 'border-sky-300/55 bg-sky-400/20 text-sky-100 shadow-[0_0_10px_rgba(56,189,248,0.38)]'
                                              : isCh2Tier
                                                ? 'border-emerald-400/50 bg-emerald-500/18 text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.28)]'
                                                : 'border-yellow-300/45 bg-yellow-400/15 text-yellow-200 shadow-[0_0_10px_rgba(250,204,21,0.22)]'
                                    }`}
                                  >
                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                ) : (
                                  <span
                                    aria-label="Locked"
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                      isTier14
                                        ? 'border-zinc-500/32 bg-zinc-900/60 text-zinc-400'
                                        : isTier12
                                          ? 'border-fuchsia-400/26 bg-fuchsia-400/[0.06] text-fuchsia-300/60'
                                          : isTier11
                                            ? 'border-amber-300/28 bg-amber-300/[0.06] text-amber-300/65'
                                            : isTier10
                                              ? 'border-sky-400/22 bg-sky-500/[0.05] text-sky-400/55'
                                              : isCh2Tier
                                                ? 'border-emerald-500/18 bg-emerald-500/[0.04] text-emerald-500/55'
                                                : 'border-white/[0.08] bg-white/[0.02] text-slate-500'
                                    }`}
                                  >
                                    <Lock className="h-3 w-3" aria-hidden="true" />
                                  </span>
                                )}
                              </div>

                              <p className="mt-1.5 text-xs leading-relaxed text-slate-300/82">
                                {ach.description}
                              </p>
                            </div>

                            <p
                              className={`mt-3 border-t pt-2 font-['JetBrains_Mono'] text-[10px] leading-snug tabular-nums ${
                                isTier14
                                  ? 'border-rose-300/20'
                                  : isTier12
                                    ? 'border-fuchsia-300/22'
                                    : isTier11
                                      ? 'border-amber-200/20'
                                      : isTier10
                                        ? 'border-sky-300/16'
                                        : isCh2Tier
                                          ? 'border-emerald-400/14'
                                          : 'border-white/[0.07]'
                              } ${
                                isUnlocked
                                  ? rewardsEnabled
                                    ? isTier14
                                      ? 'text-rose-100'
                                      : isTier12
                                        ? 'text-fuchsia-100'
                                        : isTier11
                                          ? 'text-amber-100'
                                          : isTier10
                                            ? 'text-cyan-200'
                                            : isCh2Tier
                                              ? 'text-emerald-300'
                                              : 'text-yellow-200/95'
                                    : 'text-slate-500'
                                  : isTier14
                                    ? 'text-rose-200/60'
                                    : isTier12
                                      ? 'text-fuchsia-200/65'
                                      : isTier11
                                        ? 'text-amber-200/65'
                                        : isTier10
                                          ? 'text-sky-300/60'
                                          : isCh2Tier
                                            ? 'text-emerald-400/55'
                                            : 'text-slate-500'
                              }`}
                            >
                              {isUnlocked
                                ? `${rewardLabel}${rewardsEnabled ? '' : ' (Paused)'}`
                                : isTier14
                                  ? '2 secretency boosts + 50%–125% Ch.2 (×)'
                                  : isTier12
                                    ? '2 enchanted boosts + 50%–125% Ch.2 (×)'
                                    : isTier11
                                      ? '2 divine random boosts + 50%–125% Ch.2 (×)'
                                      : isTier10
                                        ? '2 radiant random boosts + 50%–125% Ch.2 (×)'
                                        : isCh2Tier
                                          ? '2 strong random boosts + 50%–125% Ch.2 (×)'
                                          : 'Small random boost'}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
