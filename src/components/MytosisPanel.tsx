import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Diamond,
  Clover,
  Flame,
  GitBranch,
  RefreshCw,
} from 'lucide-react';
import { type BigNum, ONE, fromNumber, gteBigNum, mulBigNum, powBigNum } from '../utils/bignum';
import {
  formatEtaSeconds,
  getBigNumLogProgress,
} from '../utils/chapter2';
import {
  AUTOMATE_RUNES_COST,
  AUTO_SC_UPGRADES_COST,
  AUTO_TREE_COST,
  RUNE_DEFINITIONS,
  RUNE_DEFINITION_MAP,
  RUNE_FORGER_MAX_LEVEL,
  RUNE_UPGRADE_MAX_LEVEL,
  RUNE_UPGRADE_SPLIT_LEVEL,
  type MytosisState,
  type RuneDefinition,
  type RunePullResult,
  type RuneUpgradeId,
  computeRuneBonuses,
  formatChanceOneIn,
  formatPercentBonus,
  formatRuneInterval,
  formatRuneSpeed,
  getMulticellsOnReset,
  getRollsBulkExponent,
  getRollsBulkPerSec,
  getRuneBulk,
  getRuneForgerBuyMax,
  getRuneForgerCost,
  getRuneIntervalSec,
  getRuneLevelProgress,
  getRuneLuck,
  getRuneSpeed,
  getRuneUpgradeBuyMax,
  getRuneUpgradeCost,
  getSingleRuneBoosts,
} from '../utils/mytosis';
import { formatMatter, type NotationMode } from '../utils/notation';
import { RuneSigil } from './RuneSigil';

interface MytosisPanelProps {
  singleCellOrganisms: BigNum;
  singleCellRatePerSec: BigNum;
  mytosis: MytosisState;
  lastPull: (RunePullResult & { rollKey: number }) | null;
  recentPulls: ReadonlyArray<RunePullResult & { rollKey: number }>;
  notation: NotationMode;
  infiniteCurrencies: boolean;
  adminMultiplier: number;
  timeWarp: number;
  onMytosisReset: () => void;
  onRollRune: () => void;
  onBuyAutomateRunes: () => void;
  onToggleAutoRoll: () => void;
  onBuyRuneUpgrade: (id: RuneUpgradeId, buyMax: boolean) => void;
  onBuyRuneForger: (buyMax: boolean) => void;
  onBuyAutoScUpgrades: () => void;
  onToggleAutoScUpgrades: () => void;
  onBuyAutoTree: () => void;
  onToggleAutoTree: () => void;
  passiveMcPercent?: number;
  passiveMcRatePerSec?: BigNum;
  multicellExp?: number;
  evolutionTier?: number;
}

const RARITY_COLOR_CLASS: Record<string, string> = {
  Common: 'text-[#d9cfc0]',
  Uncommon: 'text-[#6ee7a8]',
  Rare: 'text-[#7dd3fc]',
  Legendary: 'text-[#fcd34d]',
  Mythical: 'text-[#f9a8d4]',
  Divinity: 'text-[#fff7cc]',
  Sentiental: 'text-[#fca5a5]',
  Secretency: 'text-[#d4d4d8]',
};

const RUNE_TERTIARY_HEX: Partial<Record<string, string>> = {
  transcendence: '#a78bfa',
  omnigenesis: '#f9a8d4',
  solstice: '#ffffff',
  aetheris: '#fef08a',
  luminara: '#fffbeb',
  seraphim: '#ffffff',
  empyrean: '#fde68a',
  halcyon: '#ffffff',
  celestia: '#fef9c3',
  eternity: '#fffef7',
  bloodspire: '#fecaca',
  hematarch: '#f87171',
  scarlet_omen: '#fda4af',
  abyssal_clot: '#ef4444',
  crimson_sentient: '#fecdd3',
  null_cipher: '#71717a',
  void_redact: '#52525b',
  black_eclipse: '#a1a1aa',
  ash_seraph: '#94a3b8',
  dead_pulse: '#6b7280',
  classified_zero: '#e4e4e7',
};

function getOwnedRarityClasses(id: string, rarity: string): string {
  const base = `rune-tablet-card-owned rune-owned-${id}`;
  if (rarity === 'Secretency') {
    return base;
  }
  if (rarity === 'Sentiental') {
    return `${base} rune-aurora-flow rune-sheen rune-sheen-divinity rune-aurora-pulse`;
  }
  if (rarity === 'Divinity') {
    return `${base} rune-aurora-flow rune-sheen rune-sheen-divinity rune-aurora-pulse`;
  }
  if (rarity === 'Mythical') {
    return `${base} rune-aurora-flow rune-sheen rune-sheen-mythical rune-aurora-pulse`;
  }
  if (rarity === 'Legendary') return `${base} rune-sheen rune-sheen-legendary`;
  if (rarity === 'Rare') return `${base} rune-sheen`;
  return base;
}

function getFrameClass(id: string, rarity: string): string {
  if (rarity === 'Secretency') return 'rune-frame-secretency';
  if (rarity === 'Sentiental') return 'rune-frame-sentiental';
  if (id === 'eternity') return 'rune-frame-eternity';
  if (rarity === 'Divinity') return 'rune-frame-divinity';
  return `rune-frame-${id}`;
}

const MOTE_SLOTS: ReadonlyArray<{ left: string; delay: string; dur: string; size: number }> = [
  { left: '12%', delay: '0s', dur: '4.1s', size: 2.5 },
  { left: '34%', delay: '1.3s', dur: '4.7s', size: 2 },
  { left: '56%', delay: '0.6s', dur: '3.9s', size: 3 },
  { left: '78%', delay: '2.1s', dur: '4.5s', size: 2 },
  { left: '90%', delay: '0.9s', dur: '4.2s', size: 2.5 },
  { left: '24%', delay: '2.7s', dur: '5.0s', size: 2 },
  { left: '66%', delay: '1.8s', dur: '3.7s', size: 2.5 },
];

const StarGlint: React.FC<{ color: string; glow: string; className?: string; delay?: string }> = ({
  color,
  glow,
  className = '',
  delay = '0s',
}) => (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    className={`animate-rune-star-pop pointer-events-none absolute ${className}`}
    style={{ animationDelay: delay, filter: `drop-shadow(0 0 5px ${glow})` }}
  >
    <path
      d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
      fill={color}
    />
  </svg>
);

export const MytosisPanel: React.FC<MytosisPanelProps> = ({
  singleCellOrganisms,
  singleCellRatePerSec,
  mytosis,
  lastPull,
  recentPulls,
  notation,
  infiniteCurrencies,
  adminMultiplier,
  timeWarp,
  onMytosisReset,
  onRollRune,
  onBuyAutomateRunes,
  onToggleAutoRoll,
  onBuyRuneUpgrade,
  onBuyRuneForger,
  onBuyAutoScUpgrades,
  onToggleAutoScUpgrades,
  onBuyAutoTree,
  onToggleAutoTree,
  passiveMcPercent = 0,
  passiveMcRatePerSec,
  multicellExp = 1,
  evolutionTier = 0,
}) => {
  const [activeCodexTab, setActiveCodexTab] = React.useState<'origins' | 'divinity' | 'sentiental'>('origins');
  const codexSlideRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const [codexViewportHeight, setCodexViewportHeight] = React.useState<number | null>(null);

  const codexTabs = React.useMemo(() => {
    const unlocked = RUNE_DEFINITIONS.filter((def) => (def.unlockTier ?? 0) <= evolutionTier);
    const origins = unlocked.filter((def) =>
      def.tabGroup
        ? def.tabGroup === 'origins'
        : def.rarity !== 'Divinity' && def.rarity !== 'Sentiental' && def.rarity !== 'Secretency'
    );
    const divinity = unlocked.filter((def) =>
      def.tabGroup ? def.tabGroup === 'divinity' : def.rarity === 'Divinity'
    );
    const sentiental = unlocked.filter((def) =>
      def.tabGroup ? def.tabGroup === 'sentiental' : def.rarity === 'Sentiental'
    );

    const tabs: Array<{
      id: 'origins' | 'divinity' | 'sentiental';
      label: string;
      subtitle: string;
      runes: RuneDefinition[];
      dotClass: string;
      activePillClass: string;
      activeTextClass: string;
      dotActiveClass: string;
    }> = [
      {
        id: 'origins',
        label: 'Origins',
        subtitle: 'Common – Mythical',
        runes: origins,
        dotClass: 'bg-[#f5c27b]',
        activePillClass:
          'border-[#d9a760]/65 bg-gradient-to-r from-[#4d3822] via-[#6e4f2f] to-[#4d3822] shadow-[0_0_16px_rgba(217,167,96,0.28),inset_0_1px_0_rgba(255,240,208,0.24)]',
        activeTextClass: 'text-[#fdecc8]',
        dotActiveClass: 'w-5 bg-[#f5c27b] shadow-[0_0_8px_rgba(245,194,123,0.65)]',
      },
      {
        id: 'divinity',
        label: 'Divinity',
        subtitle: 'Celestial tier',
        runes: divinity,
        dotClass: 'bg-[#fef08a]',
        activePillClass:
          'border-[#fef08a]/70 bg-gradient-to-r from-[#463b1f] via-[#75612c] to-[#463b1f] shadow-[0_0_18px_rgba(254,240,138,0.32),inset_0_1px_0_rgba(255,253,230,0.35)]',
        activeTextClass: 'text-[#fffbe6]',
        dotActiveClass: 'w-5 bg-[#fef08a] shadow-[0_0_8px_rgba(254,240,138,0.75)]',
      },
    ];

    if (sentiental.length > 0) {
      tabs.push({
        id: 'sentiental',
        label: 'Sentiental',
        subtitle: 'Tier 4 · Cap Lv 1,000',
        runes: sentiental,
        dotClass: 'bg-[#ef4444]',
        activePillClass:
          'border-[#ef4444]/80 bg-gradient-to-r from-[#470e16] via-[#7f1d1d] to-[#470e16] shadow-[0_0_20px_rgba(239,68,68,0.38),inset_0_1px_0_rgba(254,202,202,0.28)]',
        activeTextClass: 'text-[#fee2e2]',
        dotActiveClass: 'w-5 bg-[#ef4444] shadow-[0_0_9px_rgba(239,68,68,0.8)]',
      });
    }

    return tabs;
  }, [evolutionTier]);

  const foundCodexTabIndex = codexTabs.findIndex((t) => t.id === activeCodexTab);
  const safeCodexTabIndex = foundCodexTabIndex >= 0 ? foundCodexTabIndex : 0;
  const activeTabMeta = codexTabs[safeCodexTabIndex];

  React.useLayoutEffect(() => {
    const el = codexSlideRefs.current[safeCodexTabIndex];
    if (!el) return;
    const syncHeight = () => {
      setCodexViewportHeight(el.offsetHeight);
    };
    syncHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [safeCodexTabIndex, codexTabs.length]);

  const adminMultBN = fromNumber(Math.max(1, adminMultiplier));
  const runeBonuses = computeRuneBonuses(
    mytosis.runeCopies,
    mytosis.enchantLevel,
    mytosis.enchantedHits,
    mytosis.absoluteEnchantLevel ?? 0
  );
  const resetInfo = getMulticellsOnReset(
    singleCellOrganisms,
    runeBonuses,
    adminMultBN,
    multicellExp
  );
  const canReset = resetInfo.baseGain.mantissa > 0;
  const resetProgress = getBigNumLogProgress(
    singleCellOrganisms,
    resetInfo.nextThreshold
  );

  const baseRuneBulk = mulBigNum(getRuneBulk(mytosis.runeMasterLevel), adminMultBN);
  const baseRuneLuck = mulBigNum(getRuneLuck(mytosis.runeLotteryLevel), adminMultBN);
  const runeBulk =
    runeBonuses.bulkExp > 1
      ? powBigNum(baseRuneBulk, runeBonuses.bulkExp)
      : baseRuneBulk;
  const runeLuck =
    runeBonuses.luckExp > 1
      ? powBigNum(baseRuneLuck, runeBonuses.luckExp)
      : baseRuneLuck;
  const runeSpeed = getRuneSpeed(mytosis.runeForgerLevel);
  const effectiveRuneSpeed = runeSpeed * Math.max(1, timeWarp);
  const runeInterval = getRuneIntervalSec(mytosis.runeForgerLevel);
  const hasLuckBoost =
    mytosis.runeLotteryLevel > 0 || adminMultiplier > 1 || runeBonuses.luckExp > 1;

  const canRoll = gteBigNum(mytosis.multicells, ONE) || infiniteCurrencies;
  const canBuyAutomate =
    !mytosis.automateRunes &&
    (gteBigNum(mytosis.multicells, AUTOMATE_RUNES_COST) || infiniteCurrencies);

  // The Rune Master & The Rune Lottery upgrade state
  const masterLv = mytosis.runeMasterLevel;
  const masterMaxed = masterLv >= RUNE_UPGRADE_MAX_LEVEL;
  const masterCost = getRuneUpgradeCost('master', masterLv);
  const masterCanBuyOne =
    !masterMaxed && (infiniteCurrencies || gteBigNum(mytosis.multicells, masterCost));
  const masterMaxInfo = masterMaxed
    ? { count: 0, totalCost: ONE }
    : infiniteCurrencies
      ? { count: RUNE_UPGRADE_MAX_LEVEL - masterLv, totalCost: masterCost }
      : getRuneUpgradeBuyMax('master', masterLv, mytosis.multicells);

  const lotteryLv = mytosis.runeLotteryLevel;
  const lotteryMaxed = lotteryLv >= RUNE_UPGRADE_MAX_LEVEL;
  const lotteryCost = getRuneUpgradeCost('lottery', lotteryLv);
  const lotteryCanBuyOne =
    !lotteryMaxed && (infiniteCurrencies || gteBigNum(mytosis.multicells, lotteryCost));
  const lotteryMaxInfo = lotteryMaxed
    ? { count: 0, totalCost: ONE }
    : infiniteCurrencies
      ? { count: RUNE_UPGRADE_MAX_LEVEL - lotteryLv, totalCost: lotteryCost }
      : getRuneUpgradeBuyMax('lottery', lotteryLv, mytosis.multicells);

  // The Rune Forger (Lv 0..25, 1.00s -> 0.01s)
  const forgerLv = mytosis.runeForgerLevel;
  const forgerMaxed = forgerLv >= RUNE_FORGER_MAX_LEVEL;
  const forgerCost = getRuneForgerCost(forgerLv);
  const forgerCanBuyOne =
    !forgerMaxed && (infiniteCurrencies || gteBigNum(mytosis.multicells, forgerCost));
  const forgerMaxInfo = forgerMaxed
    ? { count: 0, totalCost: ONE }
    : infiniteCurrencies
      ? { count: RUNE_FORGER_MAX_LEVEL - forgerLv, totalCost: forgerCost }
      : getRuneForgerBuyMax(forgerLv, mytosis.multicells);

  // Singlecells no longer manual! (one-time 750 MC)
  const canBuyAutoScUpgrades =
    !mytosis.autoScUpgradesUnlocked &&
    (infiniteCurrencies || gteBigNum(mytosis.multicells, AUTO_SC_UPGRADES_COST));

  // The Autotree (one-time 1k MC)
  const canBuyAutoTree =
    !mytosis.autoTreeUnlocked &&
    (infiniteCurrencies || gteBigNum(mytosis.multicells, AUTO_TREE_COST));

  const lastPullDef = lastPull ? RUNE_DEFINITION_MAP[lastPull.runeId] : null;
  const activeAccent = lastPullDef?.accentHex ?? '#b88c5e';

  return (
    <section
      id="mytosis-panel"
      aria-label="Mytosis and Rune of Cycle"
      className="mytosis-stone-panel relative w-full max-w-[1060px] overflow-hidden rounded-2xl border border-[#7c6d5c]/55 p-3.5 text-[#e8dfd3] sm:p-4"
    >
      {/* Subtle carved corner ornaments */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-[#b88c5e]/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-[#b88c5e]/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-[#b88c5e]/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-[#b88c5e]/35"
      />

      {/* Compact Header: Mytosis Currency & Reset Layer */}
      <div className="flex flex-col gap-3 border-b border-[#8a7966]/25 pb-3.5 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="font-display text-lg font-bold tracking-tight text-[#f0e6d8] sm:text-xl">
              Mytosis
            </h2>
            <span className="text-[11px] text-[#a89b8c]">
              Chapter 2 reset layer · preserves Evolution &amp; Chapter 1
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <div className="flex items-baseline gap-2">
              <p className="text-[10px] font-medium text-[#a89b8c]">
                Multicells
              </p>
              <p className="font-['JetBrains_Mono'] text-xl font-bold tabular-nums text-[#f3e6d3] sm:text-2xl">
                {formatMatter(mytosis.multicells, notation)}
              </p>
              {passiveMcPercent > 0 && passiveMcRatePerSec && (
                <span className="font-['JetBrains_Mono'] text-[11px] font-semibold tabular-nums text-[#fde68a]">
                  (+{formatMatter(passiveMcRatePerSec, notation)}/s · +{passiveMcPercent}%)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 border-l border-[#8a7966]/20 pl-3 text-[10.5px] text-[#c2b5a4]">
              <span className="font-['JetBrains_Mono'] tabular-nums">
                MC {formatMatter(runeBonuses.multicellMult, notation)}x
              </span>
              <span aria-hidden="true" className="text-[#6e6152]">
                ·
              </span>
              <span className="font-['JetBrains_Mono'] tabular-nums">
                SC {formatMatter(runeBonuses.singleCellMult, notation)}x
              </span>
              <span aria-hidden="true" className="text-[#6e6152]">
                ·
              </span>
              <span className="font-['JetBrains_Mono'] tabular-nums">
                Ch.1 {formatMatter(runeBonuses.ch1Mult, notation)}x
              </span>
            </div>
          </div>
        </div>

        {/* Reset Action Area */}
        <div className="flex w-full shrink-0 flex-col gap-1.5 md:w-[255px]">
          <button
            type="button"
            disabled={!canReset}
            onClick={onMytosisReset}
            className={`flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[transform,border-color,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c99b68]/80 whitespace-nowrap ${
              canReset
                ? 'cursor-pointer border-[#c49764]/75 bg-gradient-to-b from-[#6b4c32] to-[#4a3321] text-[#faf1e4] shadow-[inset_0_1px_0_rgba(255,232,202,0.28),0_8px_18px_rgba(0,0,0,0.45)] hover:border-[#dfb582] hover:from-[#7d5a3c] hover:to-[#593e28] active:scale-[0.98]'
                : 'cursor-not-allowed border-[#5e5449]/45 bg-[#201c18]/75 text-[#8e8274]'
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {canReset
                ? `Mytosis · +${formatMatter(resetInfo.totalGain, notation)}`
                : 'Mytosis'}
            </span>
          </button>

          <div className="space-y-0.5">
            <div className="h-1 w-full overflow-hidden rounded-full bg-black/45">
              <div
                className={`h-full rounded-full transition-[width] duration-200 ${
                  canReset
                    ? 'bg-gradient-to-r from-[#8c6242] via-[#b88c5e] to-[#e5be8a]'
                    : 'bg-gradient-to-r from-[#4b3e33] to-[#7c654d]'
                }`}
                style={{ width: `${Math.round(resetProgress * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono'] text-[9.5px] tabular-nums text-[#a89b8c]">
              <span>
                {canReset
                  ? `Next +1 at ${formatMatter(resetInfo.nextThreshold, notation)}`
                  : `Need ${formatMatter(resetInfo.nextThreshold, notation)} SC`}
              </span>
              <span>
                {canReset
                  ? `Resets: ${mytosis.totalResets}`
                  : `ETA ${formatEtaSeconds(singleCellOrganisms, resetInfo.nextThreshold, singleCellRatePerSec)}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: Compact Altar + Upgrades (left) + 18-Rune Codex (right) */}
      <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-[276px_1fr] lg:items-start">
        {/* Left: Rune of Cycle Altar & Upgrades */}
        <div className="rune-altar-stone flex flex-col items-center rounded-xl border border-[#6e5f4f]/50 p-3 text-center">
          <div className="w-full border-b border-[#8a7966]/20 pb-2">
            <h3 className="font-display text-sm font-bold tracking-tight text-[#efe3d2]">
              Rune of Cycle
            </h3>
            <p className="mt-0.5 text-[10px] text-[#a39484]">
              {runeBonuses.discoveredCount} / {RUNE_DEFINITIONS.length} discovered
              <span aria-hidden="true" className="mx-1.5 text-[#66594b]">
                ·
              </span>
              {formatMatter(mytosis.totalRolls, notation)} rolls
            </p>
          </div>

          {/* Compact Carved Stone Altar Wheel */}
          <div className="relative my-2.5 flex h-[126px] w-[126px] items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <circle
                cx="90"
                cy="90"
                r="82"
                fill="none"
                stroke="rgba(168,148,124,0.22)"
                strokeWidth="2"
              />
              <g className="animate-rune-ring-slow">
                {Array.from({ length: 12 }).map((_, i) => {
                  const a = (i * 30 * Math.PI) / 180;
                  const x1 = 90 + Math.cos(a) * 72;
                  const y1 = 90 + Math.sin(a) * 72;
                  const x2 = 90 + Math.cos(a) * 80;
                  const y2 = 90 + Math.sin(a) * 80;
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={activeAccent}
                      strokeOpacity="0.48"
                      strokeWidth={i % 3 === 0 ? '2' : '1.1'}
                      strokeLinecap="round"
                    />
                  );
                })}
                <circle
                  cx="90"
                  cy="90"
                  r="66"
                  fill="none"
                  stroke={activeAccent}
                  strokeOpacity="0.28"
                  strokeWidth="1"
                  strokeDasharray="6 8"
                />
              </g>
              <g className="animate-rune-ring-reverse">
                <circle
                  cx="90"
                  cy="90"
                  r="52"
                  fill="none"
                  stroke={lastPullDef?.secondaryHex ?? 'rgba(184,140,94,0.34)'}
                  strokeOpacity={lastPullDef ? '0.52' : '1'}
                  strokeWidth="1.2"
                  strokeDasharray="2 7"
                />
              </g>
            </svg>

            {lastPull && lastPullDef && (
              <React.Fragment key={`fx-${lastPull.rollKey}`}>
                <span
                  aria-hidden="true"
                  className="animate-rune-shockwave pointer-events-none absolute h-[74px] w-[74px] rounded-full border-2"
                  style={{
                    borderColor: lastPullDef.accentHex,
                    boxShadow: `0 0 16px ${lastPullDef.glowRgba}`,
                  }}
                />
                {(lastPullDef.rarity === 'Rare' ||
                  lastPullDef.rarity === 'Legendary' ||
                  lastPullDef.rarity === 'Mythical' ||
                  lastPullDef.rarity === 'Divinity' ||
                  lastPullDef.rarity === 'Sentiental') && (
                  <span
                    aria-hidden="true"
                    className="animate-rune-shockwave-delayed pointer-events-none absolute h-[74px] w-[74px] rounded-full border"
                    style={{
                      borderColor: lastPullDef.secondaryHex,
                      boxShadow: `0 0 22px ${lastPullDef.secondaryHex}99`,
                    }}
                  />
                )}
                <span
                  aria-hidden="true"
                  className="animate-altar-halo pointer-events-none absolute h-[92px] w-[92px] rounded-full opacity-55 blur-[9px]"
                  style={{
                    background:
                      lastPullDef.rarity === 'Sentiental'
                        ? 'conic-gradient(from 0deg, #450a0a, #ef4444, #fecaca, #991b1b, #ff2e4c, #450a0a)'
                        : lastPullDef.rarity === 'Divinity'
                          ? 'conic-gradient(from 0deg, #ffffff, #fef08a, #d4a017, #fffdf5, #ffd700, #ffffff)'
                          : lastPullDef.id === 'omnigenesis'
                            ? 'conic-gradient(from 0deg, #fde68a, #f9a8d4, #c4b5fd, #67e8f9, #86efac, #fde68a)'
                            : `conic-gradient(from 0deg, ${lastPullDef.accentHex}, ${lastPullDef.secondaryHex}, transparent, ${lastPullDef.accentHex})`,
                  }}
                />
              </React.Fragment>
            )}

            <div
              key={lastPull ? lastPull.rollKey : 'empty'}
              className={`relative z-10 flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border ${
                lastPull ? 'animate-rune-reveal' : ''
              }`}
              style={{
                borderColor: lastPullDef
                  ? lastPullDef.borderRgba
                  : 'rgba(138, 121, 102, 0.35)',
                background: lastPullDef
                  ? `radial-gradient(circle at 30% 25%, ${lastPullDef.accentHex}44 0%, ${lastPullDef.secondaryHex}2c 50%, rgba(20, 16, 13, 0.94) 100%)`
                  : 'rgba(27, 23, 19, 0.9)',
                boxShadow: lastPullDef
                  ? `inset 0 1px 0 rgba(255,250,242,0.38), 0 0 28px ${lastPullDef.glowRgba}, 0 0 14px ${lastPullDef.secondaryHex}66`
                  : 'inset 0 2px 10px rgba(0,0,0,0.65)',
              }}
            >
              {lastPullDef ? (
                <RuneSigil
                  id={lastPullDef.id}
                  color={lastPullDef.accentHex}
                  secondaryColor={lastPullDef.secondaryHex}
                  tertiaryColor={RUNE_TERTIARY_HEX[lastPullDef.id]}
                  radiant={
                    lastPullDef.rarity === 'Legendary' ||
                    lastPullDef.rarity === 'Mythical' ||
                    lastPullDef.rarity === 'Divinity'
                  }
                  animated
                  className="h-11 w-11"
                />
              ) : (
                <RuneSigil
                  id="genesis"
                  color="#7a6d5f"
                  className="h-10 w-10 opacity-55"
                />
              )}
            </div>
          </div>

          {/* Last Pull Info */}
          <div className="mb-2.5 min-h-[38px] w-full">
            {lastPull && lastPullDef ? (
              <>
                <div className="flex flex-wrap items-baseline justify-center gap-1.5">
                  <span
                    className={`font-display text-xs font-bold tracking-tight ${
                      lastPullDef.textGradient
                        ? 'animate-rune-text-shimmer bg-clip-text text-transparent'
                        : ''
                    }`}
                    style={
                      lastPullDef.textGradient
                        ? { backgroundImage: lastPullDef.textGradient }
                        : { color: lastPullDef.accentHex }
                    }
                  >
                    {lastPullDef.name}
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[9.5px] text-[#c7b9a8]">
                    {lastPull.isNew
                      ? 'NEW!'
                      : lastPull.leveledUp
                        ? `Lv ${lastPull.newLevel}!`
                        : `Lv ${lastPull.newLevel}`}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-[#b3a594]">
                  <span className={RARITY_COLOR_CLASS[lastPullDef.rarity]}>
                    {lastPullDef.rarity}
                  </span>
                  <span aria-hidden="true" className="mx-1 text-[#66594b]">
                    ·
                  </span>
                  <span>{formatChanceOneIn(lastPullDef, 1, notation)}</span>
                  {hasLuckBoost && (
                    <>
                      <span aria-hidden="true" className="mx-1 text-[#5e5246]">
                        →
                      </span>
                      <span className="font-semibold text-[#6ee7b7]">
                        {formatChanceOneIn(lastPullDef, runeLuck, notation)}
                      </span>
                    </>
                  )}
                </p>
              </>
            ) : (
              <p className="text-[10px] leading-snug text-[#998c7d]">
                Spend 1 Multicell to open {formatMatter(runeBulk, notation)} rune{masterLv > 0 || adminMultiplier > 1 ? 's' : ''}.
                <br />
                First pull is guaranteed Genesis.
              </p>
            )}
          </div>

          {/* Open Rune Button */}
          <button
            type="button"
            disabled={!canRoll}
            onClick={onRollRune}
            className={`min-h-[38px] w-full rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[transform,border-color,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c99b68]/80 whitespace-nowrap ${
              canRoll
                ? 'cursor-pointer border-[#b88c5e]/75 bg-gradient-to-b from-[#5e442f] to-[#3f2d1e] text-[#f7ede0] shadow-[inset_0_1px_0_rgba(255,232,202,0.25),0_6px_16px_rgba(0,0,0,0.42)] hover:border-[#d9ad7a] hover:from-[#705239] hover:to-[#4d3724] active:scale-[0.98]'
                : 'cursor-not-allowed border-[#524940]/45 bg-[#1e1a16]/70 text-[#807468]'
            }`}
          >
            Open Rune · 1 MC{masterLv > 0 || adminMultiplier > 1 ? ` (×${formatMatter(runeBulk, notation)})` : ''}
          </button>

          {/* Compact Rune Stats Strip */}
          <div className="mt-2.5 grid w-full grid-cols-3 gap-1 border-t border-[#8a7966]/20 pt-2.5 text-center">
            <div className="min-w-0">
              <p className="text-[9.5px] font-medium text-[#9c8e7f]">Luck</p>
              <p
                className={`mt-0.5 truncate font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums ${
                  hasLuckBoost ? 'text-[#6ee7b7]' : 'text-[#e8dfd3]'
                }`}
              >
                {formatMatter(runeLuck, notation)}x
              </p>
            </div>
            <div className="min-w-0 border-x border-[#8a7966]/20 px-1">
              <p className="text-[9.5px] font-medium text-[#9c8e7f]">Bulk</p>
              <p
                className={`mt-0.5 truncate font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums ${
                  masterLv > 0 ? 'text-[#bae6fd]' : 'text-[#e8dfd3]'
                }`}
              >
                {formatMatter(runeBulk, notation)}
              </p>
              {(mytosis.rollsBulkLevel ?? 0) > 0 && (
                <p
                  className="mt-0.5 truncate font-['JetBrains_Mono'] text-[8.5px] font-semibold tabular-nums text-[#38bdf8]"
                  title="Roll bulk applied to every non-secret rune's rolls per second (Secretency excluded)"
                >
                  Rolls: {formatMatter(getRollsBulkPerSec(mytosis.runeForgerLevel, mytosis.rollsBulkLevel, timeWarp), notation)}/s
                  <span className="ml-0.5 text-[7.5px] text-[#7dd3fc]/80">
                    (^{getRollsBulkExponent(mytosis.rollsBulkLevel)})
                  </span>
                </p>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[9.5px] font-medium text-[#9c8e7f]">Speed</p>
              <p
                className={`mt-0.5 font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums ${
                  mytosis.automateRunes && mytosis.autoRollEnabled
                    ? forgerLv > 0
                      ? 'text-[#fdba74]'
                      : 'text-[#c9b08d]'
                    : 'text-[#8c8073]'
                }`}
              >
                {mytosis.automateRunes
                  ? timeWarp > 1
                    ? `${formatMatter(fromNumber(effectiveRuneSpeed), notation)}/s`
                    : `${formatRuneSpeed(runeSpeed)}/s`
                  : 'Locked'}
              </p>
            </div>
          </div>

          {/* Automate Runes Upgrade (100 Multicells) */}
          <div className="mt-2.5 w-full border-t border-[#8a7966]/20 pt-2.5 text-left">
            {!mytosis.automateRunes ? (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#e6dace]">
                    Automate Runes
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[10px] font-semibold tabular-nums text-[#d6b286]">
                    100 MC
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!canBuyAutomate}
                  onClick={onBuyAutomateRunes}
                  className={`min-h-[32px] w-full rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c99b68]/75 whitespace-nowrap ${
                    canBuyAutomate
                      ? 'cursor-pointer border-[#b88c5e]/70 bg-[#523b27] text-[#f6ebdc] hover:bg-[#644830] active:scale-[0.98]'
                      : 'cursor-not-allowed border-[#524940]/40 bg-[#1a1613] text-[#7f7367]'
                  }`}
                >
                  Unlock Auto-Roll (1/s)
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#e6dace]">
                    Automate Runes
                  </p>
                  <p className="text-[9.5px] text-[#9d8f80]">
                    {mytosis.autoRollEnabled
                      ? timeWarp > 1
                        ? `Rolling at ${formatMatter(fromNumber(effectiveRuneSpeed), notation)}/s`
                        : `Rolling at ${formatRuneSpeed(runeSpeed)}/s (${formatRuneInterval(runeInterval)}s)`
                      : 'Paused'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={mytosis.autoRollEnabled}
                  onClick={onToggleAutoRoll}
                  aria-label="Toggle automatic rune rolling"
                  className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c99b68]/75 ${
                    mytosis.autoRollEnabled
                      ? 'border-[#d6a972]/70 bg-[#8c6242]'
                      : 'border-[#5c5247] bg-[#211c18]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-4 w-4 rounded-full bg-[#f5ebde] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mytosis.autoRollEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Upgrade 1: The Rune Master (Shining Diamond, 1.25x Bulk/lv, Lv 0..10000) */}
          <div className="rune-upgrade-diamond mt-2.5 w-full rounded-xl p-2.5 text-left">
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <Diamond
                  className="h-3.5 w-3.5 shrink-0 text-[#e0f2fe] drop-shadow-[0_0_6px_rgba(186,230,253,0.9)]"
                  aria-hidden="true"
                />
                <span className="truncate bg-gradient-to-r from-[#ffffff] via-[#bae6fd] to-[#e0f2fe] bg-clip-text text-[11px] font-bold text-transparent">
                  The Rune Master
                </span>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums text-[#bae6fd]">
                {masterLv.toLocaleString()}/{RUNE_UPGRADE_MAX_LEVEL.toLocaleString()}
              </span>
            </div>
            <p className="relative z-10 mt-0.5 flex items-center justify-between text-[9.5px] text-[#cbd5e1]">
              <span>1.25x Rune Bulk / lv</span>
              <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-[#f0f9ff]">
                {formatMatter(runeBulk, notation)}
              </span>
            </p>
            <div className="relative z-10 mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/55">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#bae6fd] to-[#ffffff] transition-[width] duration-200"
                style={{
                  width: `${Math.min(100, (masterLv / RUNE_UPGRADE_MAX_LEVEL) * 100)}%`,
                }}
              />
            </div>
            <div className="relative z-10 mt-1.5 flex items-center justify-between font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#94a3b8]">
              <span>
                {masterMaxed
                  ? 'MAXED'
                  : `Cost: ${formatMatter(masterCost, notation)} MC`}
              </span>
              {!masterMaxed && (
                <span>
                  {masterLv >= RUNE_UPGRADE_SPLIT_LEVEL ? 'Divinity tier' : 'Phase 1'}
                </span>
              )}
            </div>
            {!masterMaxed && (
              <div className="relative z-10 mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!masterCanBuyOne}
                  onClick={() => onBuyRuneUpgrade('master', false)}
                  className={`min-h-[28px] rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    masterCanBuyOne
                      ? 'cursor-pointer border-[#bae6fd]/75 bg-[#1e3a5f]/85 text-[#f0f9ff] hover:bg-[#254b7a] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#334155]/60 bg-[#0b1220]/70 text-[#64748b]'
                  }`}
                >
                  Buy +1
                </button>
                <button
                  type="button"
                  disabled={masterMaxInfo.count <= 0}
                  onClick={() => onBuyRuneUpgrade('master', true)}
                  className={`min-h-[28px] rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    masterMaxInfo.count > 0
                      ? 'cursor-pointer border-[#e0f2fe]/80 bg-[#0c4a6e]/90 text-[#ffffff] hover:bg-[#0369a1] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#334155]/60 bg-[#0b1220]/70 text-[#64748b]'
                  }`}
                >
                  {masterMaxInfo.count > 0
                    ? `Max +${masterMaxInfo.count.toLocaleString()}`
                    : 'Max +0'}
                </button>
              </div>
            )}
          </div>

          {/* Upgrade 2: The Rune Lottery (Shining Green Emerald, 1.1x Luck/lv, Lv 0..10000) */}
          <div className="rune-upgrade-emerald mt-2 w-full rounded-xl p-2.5 text-left">
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <Clover
                  className="h-3.5 w-3.5 shrink-0 text-[#6ee7b7] drop-shadow-[0_0_6px_rgba(52,211,153,0.9)]"
                  aria-hidden="true"
                />
                <span className="truncate bg-gradient-to-r from-[#ecfdf5] via-[#6ee7b7] to-[#10b981] bg-clip-text text-[11px] font-bold text-transparent">
                  The Rune Lottery
                </span>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums text-[#6ee7b7]">
                {lotteryLv.toLocaleString()}/{RUNE_UPGRADE_MAX_LEVEL.toLocaleString()}
              </span>
            </div>
            <p className="relative z-10 mt-0.5 flex items-center justify-between text-[9.5px] text-[#a7f3d0]/85">
              <span>1.1x Rune Luck / lv</span>
              <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-[#ecfdf5]">
                {formatMatter(runeLuck, notation)}x
              </span>
            </p>
            <div className="relative z-10 mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/55">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#059669] via-[#34d399] to-[#d1fae5] transition-[width] duration-200"
                style={{
                  width: `${Math.min(100, (lotteryLv / RUNE_UPGRADE_MAX_LEVEL) * 100)}%`,
                }}
              />
            </div>
            <div className="relative z-10 mt-1.5 flex items-center justify-between font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#6ee7b7]/80">
              <span>
                {lotteryMaxed
                  ? 'MAXED'
                  : `Cost: ${formatMatter(lotteryCost, notation)} MC`}
              </span>
              {!lotteryMaxed && (
                <span>
                  {lotteryLv >= RUNE_UPGRADE_SPLIT_LEVEL ? 'Divinity tier' : 'Phase 1'}
                </span>
              )}
            </div>
            {!lotteryMaxed && (
              <div className="relative z-10 mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!lotteryCanBuyOne}
                  onClick={() => onBuyRuneUpgrade('lottery', false)}
                  className={`min-h-[28px] rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    lotteryCanBuyOne
                      ? 'cursor-pointer border-[#34d399]/75 bg-[#065f46]/85 text-[#ecfdf5] hover:bg-[#047857] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#064e3b]/60 bg-[#051a14]/70 text-[#4b7d6d]'
                  }`}
                >
                  Buy +1
                </button>
                <button
                  type="button"
                  disabled={lotteryMaxInfo.count <= 0}
                  onClick={() => onBuyRuneUpgrade('lottery', true)}
                  className={`min-h-[28px] rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    lotteryMaxInfo.count > 0
                      ? 'cursor-pointer border-[#6ee7b7]/80 bg-[#047857]/90 text-[#ffffff] hover:bg-[#059669] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#064e3b]/60 bg-[#051a14]/70 text-[#4b7d6d]'
                  }`}
                >
                  {lotteryMaxInfo.count > 0
                    ? `Max +${lotteryMaxInfo.count.toLocaleString()}`
                    : 'Max +0'}
                </button>
              </div>
            )}
          </div>

          {/* Upgrade 3: The Rune Forger (Stony Grey with Sparky Coal, Lv 0..25, 1.00s -> 0.01s) */}
          <div className="rune-upgrade-forger mt-2 w-full rounded-xl p-2.5 text-left">
            {/* Animated glowing coal sparks */}
            <span
              aria-hidden="true"
              className="rune-coal-spark h-1 w-1 bg-[#fb923c]"
              style={{
                left: '16%',
                animationDelay: '0s',
                boxShadow: '0 0 6px #f97316',
                ['--spark-x' as string]: '10px',
              }}
            />
            <span
              aria-hidden="true"
              className="rune-coal-spark h-1.5 w-1.5 bg-[#fed7aa]"
              style={{
                left: '44%',
                animationDelay: '0.75s',
                animationDuration: '1.9s',
                boxShadow: '0 0 7px #ea580c',
                ['--spark-x' as string]: '-8px',
              }}
            />
            <span
              aria-hidden="true"
              className="rune-coal-spark h-1 w-1 bg-[#ef4444]"
              style={{
                left: '68%',
                animationDelay: '1.35s',
                animationDuration: '2.3s',
                boxShadow: '0 0 6px #ef4444',
                ['--spark-x' as string]: '7px',
              }}
            />
            <span
              aria-hidden="true"
              className="rune-coal-spark h-1 w-1 bg-[#fbbf24]"
              style={{
                left: '84%',
                animationDelay: '0.35s',
                animationDuration: '2.0s',
                boxShadow: '0 0 6px #f59e0b',
                ['--spark-x' as string]: '-10px',
              }}
            />

            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <Flame
                  className="h-3.5 w-3.5 shrink-0 text-[#fb923c] drop-shadow-[0_0_6px_rgba(249,115,22,0.85)]"
                  aria-hidden="true"
                />
                <span className="truncate bg-gradient-to-r from-[#e7e5e4] via-[#d6d3d1] to-[#fdba74] bg-clip-text text-[11px] font-bold text-transparent">
                  The Rune Forger
                </span>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums text-[#d6d3d1]">
                {forgerLv}/{RUNE_FORGER_MAX_LEVEL}
              </span>
            </div>
            <p className="relative z-10 mt-0.5 flex items-center justify-between text-[9.5px] text-[#a8a29e]">
              <span>Speed → 0.01s max</span>
              <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-[#fed7aa]">
                {formatRuneInterval(runeInterval)}s ({formatRuneSpeed(runeSpeed)}/s)
              </span>
            </p>
            <div className="relative z-10 mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#78716c] via-[#ea580c] to-[#fdba74] transition-[width] duration-200"
                style={{
                  width: `${Math.min(100, (forgerLv / RUNE_FORGER_MAX_LEVEL) * 100)}%`,
                }}
              />
            </div>
            <div className="relative z-10 mt-1.5 flex items-center justify-between font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#a8a29e]">
              <span>
                {forgerMaxed
                  ? 'MAXED · 0.01s'
                  : `Cost: ${formatMatter(forgerCost, notation)} MC`}
              </span>
              {!forgerMaxed && <span>2.68× / lv</span>}
            </div>
            {!forgerMaxed && (
              <div className="relative z-10 mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!forgerCanBuyOne}
                  onClick={() => onBuyRuneForger(false)}
                  className={`min-h-[28px] rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    forgerCanBuyOne
                      ? 'cursor-pointer border-[#fb923c]/70 bg-[#3f3a36] text-[#fff7ed] hover:bg-[#574c44] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#44403c]/60 bg-[#171615]/75 text-[#78716c]'
                  }`}
                >
                  Buy +1
                </button>
                <button
                  type="button"
                  disabled={forgerMaxInfo.count <= 0}
                  onClick={() => onBuyRuneForger(true)}
                  className={`min-h-[28px] rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    forgerMaxInfo.count > 0
                      ? 'cursor-pointer border-[#fdba74]/75 bg-[#7c2d12]/85 text-[#fff7ed] hover:bg-[#9a3412] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#44403c]/60 bg-[#171615]/75 text-[#78716c]'
                  }`}
                >
                  {forgerMaxInfo.count > 0
                    ? `Max +${forgerMaxInfo.count}`
                    : 'Max +0'}
                </button>
              </div>
            )}
          </div>

          {/* Upgrade 4: Singlecells no longer manual! (Cream Cell, One-Time 0/1, 750 MC) */}
          <div className="rune-upgrade-cream-cell mt-2 w-full rounded-xl p-2.5 text-left">
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <CircleDot
                  className="h-3.5 w-3.5 shrink-0 text-[#fef3c7] drop-shadow-[0_0_5px_rgba(253,230,138,0.65)]"
                  aria-hidden="true"
                />
                <span className="truncate bg-gradient-to-r from-[#fffdf5] via-[#f5e6c8] to-[#e6cfa3] bg-clip-text text-[10.5px] font-bold text-transparent">
                  Singlecells no longer manual!
                </span>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums text-[#f5e6c8]">
                {mytosis.autoScUpgradesUnlocked ? '1/1' : '0/1'}
              </span>
            </div>
            <p className="relative z-10 mt-0.5 text-[9.5px] text-[#e8d9be]/80">
              Automates Single Cell upgrades
            </p>
            {!mytosis.autoScUpgradesUnlocked ? (
              <div className="relative z-10 mt-1.5 flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#f5e6c8]/85">
                  Cost: {formatMatter(AUTO_SC_UPGRADES_COST, notation)} MC
                </span>
                <button
                  type="button"
                  disabled={!canBuyAutoScUpgrades}
                  onClick={onBuyAutoScUpgrades}
                  className={`min-h-[26px] rounded-lg border px-2.5 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    canBuyAutoScUpgrades
                      ? 'cursor-pointer border-[#f5e6c8]/80 bg-[#5c4d35]/90 text-[#fffdf5] hover:bg-[#705d40] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#4d4232]/60 bg-[#1a1610]/75 text-[#8a7c66]'
                  }`}
                >
                  Unlock · 750 MC
                </button>
              </div>
            ) : (
              <div className="relative z-10 mt-1.5 flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#f5e6c8]/90">
                  {mytosis.autoScUpgradesEnabled ? 'Active' : 'Paused'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={mytosis.autoScUpgradesEnabled}
                  onClick={onToggleAutoScUpgrades}
                  aria-label="Toggle automatic Single Cell upgrade buying"
                  className={`flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e6c8]/75 ${
                    mytosis.autoScUpgradesEnabled
                      ? 'border-[#f5e6c8]/80 bg-[#a68c5e]'
                      : 'border-[#574a37] bg-[#241e15]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 rounded-full bg-[#fffdf5] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mytosis.autoScUpgradesEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Upgrade 5: The Autotree (One-Time 0/1, 1k MC) */}
          <div className="rune-upgrade-autotree mt-2 w-full rounded-xl p-2.5 text-left">
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <GitBranch
                  className="h-3.5 w-3.5 shrink-0 text-[#86efac]"
                  aria-hidden="true"
                />
                <span className="truncate text-[11px] font-bold text-[#dcfce7]">
                  The Autotree
                </span>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums text-[#86efac]">
                {mytosis.autoTreeUnlocked ? '1/1' : '0/1'}
              </span>
            </div>
            <p className="relative z-10 mt-0.5 text-[9.5px] text-[#bbf7d0]/75">
              Auto-buys Tree of Life upgrades
            </p>
            {!mytosis.autoTreeUnlocked ? (
              <div className="relative z-10 mt-1.5 flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#86efac]/80">
                  Cost: {formatMatter(AUTO_TREE_COST, notation)} MC
                </span>
                <button
                  type="button"
                  disabled={!canBuyAutoTree}
                  onClick={onBuyAutoTree}
                  className={`min-h-[26px] rounded-lg border px-2.5 py-0.5 text-[10px] font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap ${
                    canBuyAutoTree
                      ? 'cursor-pointer border-[#4ade80]/70 bg-[#14532d]/90 text-[#f0fdf4] hover:bg-[#166534] active:scale-[0.97]'
                      : 'cursor-not-allowed border-[#2c4033]/60 bg-[#0d1410]/75 text-[#5e7866]'
                  }`}
                >
                  Unlock · 1k MC
                </button>
              </div>
            ) : (
              <div className="relative z-10 mt-1.5 flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[9px] tabular-nums text-[#86efac]/85">
                  {mytosis.autoTreeEnabled ? 'Active' : 'Paused'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={mytosis.autoTreeEnabled}
                  onClick={onToggleAutoTree}
                  aria-label="Toggle automatic Tree of Life buying"
                  className={`flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80]/75 ${
                    mytosis.autoTreeEnabled
                      ? 'border-[#4ade80]/70 bg-[#15803d]'
                      : 'border-[#3f5246] bg-[#141f18]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 rounded-full bg-[#f0fdf4] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mytosis.autoTreeEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Quiet Recent Pulls Log */}
          {recentPulls.length > 0 && (
            <div className="mt-2.5 w-full border-t border-[#8a7966]/20 pt-2 text-left">
              <p className="text-[9.5px] font-medium text-[#8e8072]">
                Recent pulls
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px]">
                {recentPulls.slice(0, 5).map((pull, idx) => {
                  const def = RUNE_DEFINITION_MAP[pull.runeId];
                  return (
                    <React.Fragment key={pull.rollKey}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#5e5246]">
                          ·
                        </span>
                      )}
                      <span
                        className={`font-semibold ${
                          def.textGradient ? 'bg-clip-text text-transparent' : ''
                        }`}
                        style={
                          def.textGradient
                            ? { backgroundImage: def.textGradient }
                            : { color: def.accentHex }
                        }
                      >
                        {def.name}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Compact Sliding Rune Codex */}
        <div className="min-w-0 space-y-2">
          {/* Sliding Tab Header with Prev/Next Buttons */}
          <div className="flex flex-col gap-1.5 rounded-xl border border-[#6e5f4f]/40 bg-[#14110e]/85 p-1.5 shadow-[inset_0_1px_0_rgba(255,244,224,0.05)] backdrop-blur-sm">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const prevIdx = Math.max(0, safeCodexTabIndex - 1);
                  setActiveCodexTab(codexTabs[prevIdx].id);
                }}
                disabled={safeCodexTabIndex <= 0}
                aria-label="Previous rune category"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#6e5f4f]/40 bg-[#1f1914]/90 text-[#e8d9c4] transition-[background-color,border-color,color,transform] duration-150 hover:border-[#b8976d]/70 hover:bg-[#2c2219] hover:text-[#fff3dc] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#6e5f4f]/40 disabled:hover:bg-[#1f1914]/90 disabled:hover:text-[#e8d9c4]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div
                role="tablist"
                aria-label="Rune categories"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevIdx = Math.max(0, safeCodexTabIndex - 1);
                    setActiveCodexTab(codexTabs[prevIdx].id);
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextIdx = Math.min(codexTabs.length - 1, safeCodexTabIndex + 1);
                    setActiveCodexTab(codexTabs[nextIdx].id);
                  }
                }}
                className={`relative grid flex-1 items-center rounded-lg border border-[#5c4e40]/45 bg-[#0d0a08]/90 p-0.5 ${
                  codexTabs.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {/* Sliding active pill */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 rounded-[6px] border transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${activeTabMeta.activePillClass}`}
                  style={{
                    width: `calc((100% - 4px) / ${codexTabs.length})`,
                    transform: `translateX(${safeCodexTabIndex * 100}%)`,
                  }}
                />

                {codexTabs.map((tab, idx) => {
                  const isActive = idx === safeCodexTabIndex;
                  const discovered = tab.runes.filter(
                    (def) =>
                      getRuneLevelProgress(
                        def,
                        mytosis.runeCopies[def.id],
                        mytosis.enchantLevel,
                        mytosis.enchantedHits[def.id] ?? 0,
                        mytosis.absoluteEnchantLevel ?? 0
                      ).level > 0
                  ).length;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveCodexTab(tab.id)}
                      className={`relative z-10 flex h-7 min-w-0 items-center justify-center gap-1.5 rounded-[6px] px-2 font-display text-[11.5px] font-semibold tracking-tight transition-colors duration-200 ${
                        isActive
                          ? tab.activeTextClass
                          : 'text-[#a89a8b] hover:text-[#e5d8c6]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-opacity duration-200 ${tab.dotClass} ${
                          isActive ? 'opacity-100' : 'opacity-45'
                        }`}
                      />
                      <span className="truncate">{tab.label}</span>
                      <span
                        className={`hidden shrink-0 font-['JetBrains_Mono'] text-[9.5px] tabular-nums sm:inline ${
                          isActive ? 'opacity-90' : 'opacity-55'
                        }`}
                      >
                        {discovered}/{tab.runes.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextIdx = Math.min(codexTabs.length - 1, safeCodexTabIndex + 1);
                  setActiveCodexTab(codexTabs[nextIdx].id);
                }}
                disabled={safeCodexTabIndex >= codexTabs.length - 1}
                aria-label="Next rune category"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#6e5f4f]/40 bg-[#1f1914]/90 text-[#e8d9c4] transition-[background-color,border-color,color,transform] duration-150 hover:border-[#b8976d]/70 hover:bg-[#2c2219] hover:text-[#fff3dc] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#6e5f4f]/40 disabled:hover:bg-[#1f1914]/90 disabled:hover:text-[#e8d9c4]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Compact status + dot indicators */}
            <div className="flex items-center justify-between px-1.5 text-[9.5px] text-[#9f9182]">
              <span className="truncate">
                <span className={activeTabMeta.activeTextClass}>{activeTabMeta.label}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#5c4f43]">
                  ·
                </span>
                <span>{activeTabMeta.subtitle}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#5c4f43]">
                  ·
                </span>
                <span className="font-['JetBrains_Mono'] tabular-nums">
                  {activeTabMeta.runes.length} runes
                </span>
              </span>

              <div className="flex shrink-0 items-center gap-1.5" aria-label="Rune page indicators">
                {codexTabs.map((tab, idx) => {
                  const isActive = idx === safeCodexTabIndex;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-label={`Show ${tab.label} runes`}
                      onClick={() => setActiveCodexTab(tab.id)}
                      className={`h-1.5 rounded-full transition-[width,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isActive ? tab.dotActiveClass : 'w-1.5 bg-[#5d5145] hover:bg-[#8a7a69]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Horizontal Sliding Viewport */}
          <div
            className="overflow-hidden rounded-xl transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={
              codexViewportHeight !== null ? { height: `${codexViewportHeight}px` } : undefined
            }
          >
            <div
              className="flex items-start transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
              style={{ transform: `translateX(-${safeCodexTabIndex * 100}%)` }}
            >
              {codexTabs.map((tab, tabIdx) => (
                <div
                  key={tab.id}
                  ref={(node) => {
                    codexSlideRefs.current[tabIdx] = node;
                  }}
                  role="tabpanel"
                  aria-hidden={tabIdx !== safeCodexTabIndex}
                  className={`w-full shrink-0 px-1 py-1.5 ${
                    tabIdx !== safeCodexTabIndex ? 'pointer-events-none select-none' : ''
                  }`}
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {tab.runes.map((def) => {
            const prog = getRuneLevelProgress(
              def,
              mytosis.runeCopies[def.id],
              mytosis.enchantLevel,
              mytosis.enchantedHits[def.id] ?? 0,
              mytosis.absoluteEnchantLevel ?? 0
            );
            const isOwned = prog.level > 0;
            const previewBoosts = getSingleRuneBoosts(def, isOwned ? prog.level : 1);

            const isSecretency = def.rarity === 'Secretency';
            const isSentiental = def.rarity === 'Sentiental';
            const isDivinity = def.rarity === 'Divinity';
            const isMythical = def.rarity === 'Mythical';
            const isRarePlus =
              def.rarity === 'Rare' ||
              def.rarity === 'Legendary' ||
              isMythical ||
              isDivinity ||
              isSentiental ||
              isSecretency;
            const isHighTier =
              def.rarity === 'Legendary' ||
              isMythical ||
              isDivinity ||
              isSentiental ||
              isSecretency;
            const isOmnigenesis = def.id === 'omnigenesis';
            const isEternity = def.id === 'eternity';
            const isEnchanted =
              isOwned &&
              ((!def.excludeFromEnchant && prog.level > def.maxLevel) ||
                (isSentiental && (mytosis.absoluteEnchantLevel ?? 0) > 0 && prog.level > def.maxLevel));

            const moteCount = !isOwned || isSecretency
              ? 0
              : isSentiental || isDivinity || isMythical
                ? 5
                : def.rarity === 'Legendary'
                  ? 4
                  : def.rarity === 'Rare'
                    ? 2
                    : def.rarity === 'Uncommon'
                      ? 1
                      : 0;

            const cardContent = (
              <article
                className={`flex h-full flex-col justify-between rounded-[10px] p-2.5 transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOwned
                    ? getOwnedRarityClasses(def.id, def.rarity)
                    : isSecretency
                      ? 'rune-locked-secretency opacity-90 hover:opacity-100'
                      : 'rune-tablet-card opacity-80 hover:opacity-100'
                } ${isEnchanted ? 'rune-enchanted-card' : ''} ${isOwned && isHighTier ? 'relative z-10' : 'border hover:-translate-y-0.5'}`}
                style={{
                  borderColor:
                    isOwned && isHighTier
                      ? undefined
                      : isEnchanted
                        ? 'rgba(232, 121, 249, 0.72)'
                        : isOwned
                          ? def.borderRgba
                          : 'rgba(110, 96, 82, 0.3)',
                }}
              >
                {moteCount > 0 &&
                  MOTE_SLOTS.slice(0, moteCount).map((mote, i) => {
                    const moteColor =
                      i % 3 === 2 && RUNE_TERTIARY_HEX[def.id]
                        ? RUNE_TERTIARY_HEX[def.id]!
                        : i % 2 === 0
                          ? def.accentHex
                          : def.secondaryHex;
                    return (
                      <span
                        key={i}
                        aria-hidden="true"
                        className="animate-rune-mote-rise pointer-events-none absolute bottom-1 rounded-full"
                        style={{
                          left: mote.left,
                          width: mote.size,
                          height: mote.size,
                          backgroundColor: moteColor,
                          boxShadow: `0 0 ${isDivinity || isMythical ? 9 : 6}px ${moteColor}`,
                          animationDelay: mote.delay,
                          animationDuration: mote.dur,
                        }}
                      />
                    );
                  })}

                {isOwned && (isMythical || isDivinity || isSentiental) && (
                  <>
                    <StarGlint
                      color={
                        isSentiental
                          ? '#fecaca'
                          : isDivinity
                            ? '#ffffff'
                            : isOmnigenesis
                              ? '#ffffff'
                              : '#cffafe'
                      }
                      glow={
                        isSentiental
                          ? '#ff2e4c'
                          : isDivinity
                            ? '#fde047'
                            : isOmnigenesis
                              ? '#fef08a'
                              : '#22d3ee'
                      }
                      className="top-1.5 right-2 h-2.5 w-2.5"
                    />
                    <StarGlint
                      color={
                        isSentiental
                          ? '#ff4d6d'
                          : isDivinity
                            ? '#fef08a'
                            : isOmnigenesis
                              ? '#f9a8d4'
                              : '#f472b6'
                      }
                      glow={
                        isSentiental
                          ? '#dc2626'
                          : isDivinity
                            ? '#ffffff'
                            : isOmnigenesis
                              ? '#f9a8d4'
                              : '#f472b6'
                      }
                      className="bottom-4 right-2.5 h-2 w-2"
                      delay="1.1s"
                    />
                    {(isOmnigenesis || isEternity || isSentiental) && (
                      <StarGlint
                        color="#ffffff"
                        glow={
                          isSentiental
                            ? '#ef4444'
                            : isEternity
                              ? '#ffd700'
                              : '#67e8f9'
                        }
                        className="top-8 left-2 h-2 w-2"
                        delay="0.55s"
                      />
                    )}
                  </>
                )}

                {isEnchanted && !isMythical && !isDivinity && (
                  <StarGlint
                    color="#f5d0fe"
                    glow="#e879f9"
                    className="top-1.5 right-2 h-2 w-2"
                    delay="0.4s"
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-start gap-2">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isOwned && isRarePlus ? 'animate-medallion-float' : ''
                      }`}
                      style={{
                        borderColor: isOwned
                          ? def.borderRgba
                          : 'rgba(110, 96, 82, 0.25)',
                        background: isOwned
                          ? `radial-gradient(circle at 28% 24%, ${def.accentHex}3c 0%, ${def.secondaryHex}24 56%, rgba(16, 13, 12, 0.92) 100%)`
                          : 'rgba(23, 19, 15, 0.85)',
                        boxShadow: isOwned
                          ? `inset 0 1px 0 rgba(255,255,255,0.28), 0 0 ${isDivinity ? '20px' : isMythical ? '18px' : isHighTier ? '14px' : '10px'} ${def.glowRgba}`
                          : undefined,
                      }}
                    >
                      <RuneSigil
                        id={def.id}
                        color={isOwned ? def.accentHex : '#73675b'}
                        secondaryColor={isOwned ? def.secondaryHex : undefined}
                        tertiaryColor={
                          isOwned ? RUNE_TERTIARY_HEX[def.id] : undefined
                        }
                        radiant={isOwned && isHighTier}
                        animated={isOwned}
                        className="h-6 w-6"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-1">
                        <h4
                          className={`truncate font-display text-[12.5px] font-bold tracking-tight ${
                            isSecretency
                              ? 'secretency-title-glitch'
                              : isOwned && def.textGradient
                                ? `bg-clip-text text-transparent ${isRarePlus ? 'animate-rune-text-shimmer' : ''}`
                                : ''
                          }`}
                          style={
                            isSecretency
                              ? { color: isOwned ? def.accentHex : '#a1a1aa' }
                              : isOwned
                                ? def.textGradient
                                  ? { backgroundImage: def.textGradient }
                                  : { color: def.accentHex }
                                : { color: '#a89b8c' }
                          }
                        >
                          {def.name}
                        </h4>
                        <span
                          className={`shrink-0 font-['JetBrains_Mono'] text-[9.5px] font-semibold tabular-nums ${
                            isEnchanted ? 'mu-title-enchant' : ''
                          }`}
                          style={
                            isEnchanted
                              ? undefined
                              : {
                                  color: isOwned ? def.accentHex : '#b5a898',
                                }
                          }
                        >
                          {isOwned
                            ? isSentiental
                              ? `Lv ${prog.level}/${def.maxLevel + (mytosis.absoluteEnchantLevel ?? 0) * 1000}`
                              : def.excludeFromEnchant
                                ? `Lv ${prog.level}/${def.maxLevel}`
                                : mytosis.enchantLevel > 0
                                  ? `Lv ${prog.level}/${def.maxLevel + mytosis.enchantLevel * 100}`
                                  : `Lv ${prog.level}`
                            : 'Locked'}
                        </span>
                      </div>

                      <p
                        className={`mt-0.5 truncate text-[9.5px] ${
                          isOwned ? 'text-[#dfd4c7]/85' : 'text-[#96897b]'
                        }`}
                      >
                        <span
                          className={
                            isOwned
                              ? RARITY_COLOR_CLASS[def.rarity]
                              : isSecretency
                                ? 'text-[#71717a]'
                                : 'text-[#8c7f72]'
                          }
                        >
                          {def.rarity}
                        </span>
                        <span aria-hidden="true" className="mx-1 text-[#5a4e42]">
                          ·
                        </span>
                        <span className="font-['JetBrains_Mono'] tabular-nums">
                          {formatChanceOneIn(def, 1, notation)}
                        </span>
                      </p>

                      {isSecretency ? (
                        def.secretPityMax && !isOwned ? (
                          (() => {
                            const pityOpened = Math.min(
                              def.secretPityMax,
                              Math.max(0, Math.floor(mytosis.secretPityRolls?.[def.id] ?? 0))
                            );
                            const pityPct = Math.min(
                              100,
                              Math.floor((pityOpened / def.secretPityMax) * 100)
                            );
                            const pityMaxBN = fromNumber(def.secretPityMax);
                            const pityOpenedBN = fromNumber(pityOpened);
                            return (
                              <p
                                className="mt-0.5 flex items-center justify-between gap-1 font-['JetBrains_Mono'] text-[8.5px] font-semibold tabular-nums text-[#a1a1aa]"
                                title={`${pityOpened.toLocaleString()} / ${def.secretPityMax.toLocaleString()} rolls opened toward guaranteed drop (base odds: 1 / ${def.chanceDenom.toLocaleString()})`}
                              >
                                <span className="shrink-0">Guarantee: {pityPct}%</span>
                                <span className="truncate text-[#d4d4d8]/85">
                                  {formatMatter(pityOpenedBN, notation)} / {formatMatter(pityMaxBN, notation)}
                                </span>
                              </p>
                            );
                          })()
                        ) : (
                          <p className="mt-0.5 truncate font-['JetBrains_Mono'] text-[8.5px] font-semibold tabular-nums text-[#a1a1aa]">
                            {isOwned ? 'Raw odds · No Bulk/Luck' : 'Raw odds only'}
                          </p>
                        )
                      ) : (
                        hasLuckBoost && (
                          <p className="mt-0.5 truncate font-['JetBrains_Mono'] text-[9px] font-semibold tabular-nums text-[#6ee7b7]">
                            With luck: {formatChanceOneIn(def, runeLuck, notation)}
                          </p>
                        )
                      )}
                    </div>
                  </div>

                  {/* Compact Boost Readout */}
                  <div
                    className="mt-2 grid grid-cols-3 gap-1 border-t pt-1.5 text-[9px]"
                    style={{
                      borderColor: isOwned
                        ? `${def.accentHex}2a`
                        : 'rgba(138, 121, 102, 0.18)',
                    }}
                  >
                    <div className="min-w-0">
                      <span className="block text-[#9c8e80]">MC</span>
                      <span
                        className={`block truncate font-['JetBrains_Mono'] font-semibold tabular-nums ${
                          isOwned ? 'text-[#f2e7d5]' : 'text-[#8c7e70]'
                        }`}
                      >
                        {formatPercentBonus(previewBoosts.multicellAdd, notation)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[#9c8e80]">SC</span>
                      <span
                        className="block truncate font-['JetBrains_Mono'] font-semibold tabular-nums"
                        style={{
                          color: isOwned ? def.accentHex : '#8c7e70',
                        }}
                      >
                        {formatMatter(previewBoosts.singleCellMult, notation)}x
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[#9c8e80]">Ch.1</span>
                      <span
                        className="block truncate font-['JetBrains_Mono'] font-semibold tabular-nums"
                        style={{
                          color: isOwned ? def.secondaryHex : '#8c7e70',
                        }}
                      >
                        {formatMatter(previewBoosts.ch1Mult, notation)}x
                      </span>
                    </div>
                  </div>
                  {(isSentiental || isSecretency) && (
                    <div
                      className={`mt-1.5 flex flex-wrap gap-1 border-t pt-1 font-['JetBrains_Mono'] text-[8.5px] font-semibold ${
                        isSecretency
                          ? 'border-zinc-600/45 text-zinc-200/95'
                          : 'border-red-500/25 text-red-200/95'
                      }`}
                    >
                      {def.bulkExpBonusPerLv && (
                        <span
                          className={`rounded px-1 py-0.5 ${
                            isSecretency ? 'bg-zinc-900/90 text-zinc-200' : 'bg-red-950/80 text-red-300'
                          }`}
                        >
                          Bulk ^{Number((1 + def.bulkExpBonusPerLv * (isOwned ? prog.level : 1)).toFixed(3))}
                        </span>
                      )}
                      {def.luckExpBonusPerLv && (
                        <span
                          className={`rounded px-1 py-0.5 ${
                            isSecretency ? 'bg-zinc-800/90 text-zinc-300' : 'bg-rose-950/80 text-rose-300'
                          }`}
                        >
                          Luck ^{Number((1 + def.luckExpBonusPerLv * (isOwned ? prog.level : 1)).toFixed(3))}
                        </span>
                      )}
                      {typeof def.matterPentBaseLog10 === 'number' &&
                        typeof def.matterPentPerLvLog10 === 'number' && (
                          <span
                            className={`rounded px-1 py-0.5 ${
                              isSecretency ? 'bg-black/80 text-zinc-100 border border-zinc-600/50' : 'bg-red-900/70 text-amber-200'
                            }`}
                          >
                            ↑↑↑1e{Math.round(def.matterPentBaseLog10 + def.matterPentPerLvLog10 * (isOwned ? prog.level : 1)).toLocaleString()}
                          </span>
                        )}
                      <span
                        className={`ml-auto rounded bg-black/55 px-1 py-0.5 text-[7.5px] uppercase tracking-wider ${
                          isSecretency ? 'text-zinc-400' : 'text-red-300/80'
                        }`}
                      >
                        {isSecretency
                          ? 'No Enchant'
                          : (mytosis.absoluteEnchantLevel ?? 0) > 0
                            ? 'Abs. Enchant'
                            : 'No Enchant'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Duplicate Level Progress Bar */}
                <div className="relative z-10 mt-2 space-y-0.5">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full transition-[width] duration-200"
                      style={{
                        width: `${Math.round(prog.progress * 100)}%`,
                        background: isOwned
                          ? RUNE_TERTIARY_HEX[def.id]
                            ? `linear-gradient(90deg, ${def.accentHex}, ${RUNE_TERTIARY_HEX[def.id]}, ${def.secondaryHex})`
                            : `linear-gradient(90deg, ${def.accentHex}, ${def.secondaryHex})`
                          : '#5a5046',
                        boxShadow:
                          isOwned && isHighTier
                            ? `0 0 8px ${def.glowRgba}`
                            : undefined,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 font-['JetBrains_Mono'] text-[8.5px] tabular-nums text-[#a89a8b]">
                    <span className={`truncate ${prog.isEnchantZone ? 'text-[#f0abfc]' : isSentiental ? 'text-red-200/90' : ''}`}>
                      {prog.isMaxed
                        ? 'MAX'
                        : prog.isEnchantZone
                          ? `Enchant ${formatMatter(prog.copiesIntoLevel, notation)}/${formatMatter(prog.copiesForNext, notation)} rolls`
                          : typeof def.targetTotalHits === 'number' && isOwned
                            ? `${formatMatter(prog.copiesIntoLevel, notation)}/${formatMatter(prog.copiesForNext, notation)} rolls`
                            : isOwned
                              ? `${formatMatter(prog.copiesIntoLevel, notation)}/${formatMatter(prog.copiesForNext, notation)}`
                              : 'Unopened'}
                    </span>
                    <span className="shrink-0">
                      {prog.isEnchantZone
                        ? 'Enchanted'
                        : `${formatMatter(prog.copies, notation)} found`}
                    </span>
                  </div>
                </div>
              </article>
            );

            if (isOwned && isHighTier) {
              return (
                <div
                  key={def.id}
                  className={`rune-card-frame ${getFrameClass(def.id, def.rarity)} transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5`}
                  style={{
                    boxShadow: `0 12px 30px rgba(0,0,0,0.6), 0 0 ${isDivinity ? '28px' : isMythical ? '24px' : '18px'} ${def.glowRgba}`,
                  }}
                >
                  {cardContent}
                </div>
              );
            }

            return (
              <React.Fragment key={def.id}>{cardContent}</React.Fragment>
            );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
