import {
  type BigNum,
  ONE,
  addBigNum,
  cmpBigNum,
  fromNumber,
  getHyper,
  getHyperArgBigNum,
  getLayer,
  gteBigNum,
  makeHyperBigNum,
  normalizeBigNum,
  powBigNum,
  subBigNum,
  ZERO,
} from './bignum';
import { getStandardSuffix } from './notation';

export const HYPER_GROWTH_TIER5_GATE_LEVEL = 1_500;

export type HyperGrowthId = 'exponent' | 'tetration' | 'pentation';

export interface HyperGrowthState {
  exponent: number;
  tetration: number;
  pentation: number;
  /** Real game-seconds charged toward the next level of each upgrade. */
  chargeSec: Record<HyperGrowthId, number>;
}

export interface HyperGrowthDefinition {
  id: HyperGrowthId;
  name: string;
  formulaShort: string;
  effectText: string;
  requirementText: string;
  /** Base Single Cell layer-1 exponent required to unlock & fuel this upgrade. */
  baseCostExp: number;
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
}

export const HYPER_GROWTH_STORAGE_KEY = 'incremental_hyper_growth';

export const HYPER_GROWTH_MAX_BANKED_SEC = 1e18;

export const HYPER_GROWTH_DEFINITIONS: ReadonlyArray<HyperGrowthDefinition> = [
  {
    id: 'exponent',
    name: 'The Exponent Growth',
    formulaShort: '^(2^b)',
    effectText: 'Raises all Chapter 1 stats exponentially (^2, ^4, ^8, ...)',
    requirementText: 'Max all 10 non-Divinity runes (+500 Enchant)',
    baseCostExp: 535.0,
    accentHex: '#c084fc',
    secondaryHex: '#f0abfc',
    glowRgba: 'rgba(192, 132, 252, 0.45)',
  },
  {
    id: 'tetration',
    name: 'The Tetration Growth',
    formulaShort: 'a ↑↑ (2^b)',
    effectText: 'Raises all Chapter 1 stats by tetration (tower height 2^b)',
    requirementText: 'Max all runes through Luminara (+500 Enchant)',
    baseCostExp: 544.0,
    accentHex: '#38bdf8',
    secondaryHex: '#a78bfa',
    glowRgba: 'rgba(56, 189, 248, 0.48)',
  },
  {
    id: 'pentation',
    name: 'The Pentation Growth',
    formulaShort: 'a ↑↑↑ (2^b)',
    effectText: 'Raises all Chapter 1 stats by pentation (hyper-tower leap 2^b)',
    requirementText: 'Max all 18 runes (+500), all upgrades & all 18 trees',
    baseCostExp: 552.0,
    accentHex: '#fde047',
    secondaryHex: '#e879f9',
    glowRgba: 'rgba(253, 224, 71, 0.5)',
  },
];

export const HYPER_GROWTH_DEF_MAP: Record<HyperGrowthId, HyperGrowthDefinition> =
  HYPER_GROWTH_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.id] = def;
      return acc;
    },
    {} as Record<HyperGrowthId, HyperGrowthDefinition>
  );

export function createInitialHyperGrowthState(): HyperGrowthState {
  return {
    exponent: 0,
    tetration: 0,
    pentation: 0,
    chargeSec: {
      exponent: 0,
      tetration: 0,
      pentation: 0,
    },
  };
}

export function sanitizeHyperGrowthState(raw: unknown): HyperGrowthState {
  const fallback = createInitialHyperGrowthState();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<{
    exponent: unknown;
    tetration: unknown;
    pentation: unknown;
    chargeSec: Partial<Record<HyperGrowthId, unknown>>;
  }>;
  const toLv = (v: unknown) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const toSec = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  return {
    exponent: toLv(obj.exponent),
    tetration: toLv(obj.tetration),
    pentation: toLv(obj.pentation),
    chargeSec: {
      exponent: toSec(obj.chargeSec?.exponent),
      tetration: toSec(obj.chargeSec?.tetration),
      pentation: toSec(obj.chargeSec?.pentation),
    },
  };
}

/**
 * Exact real-time charge duration per level:
 *  - Lv 0..149   (150 levels): ~10 min cumulative  (avg 4.0s/lv)
 *  - Lv 150..199 (+50 levels): ~20 min cumulative  (avg 12.0s/lv)
 *  - Lv 200..349 (+150 levels): ~35 min cumulative (avg 6.0s/lv)
 *  - Lv 350..454 (105 levels, 350 -> 455): 2 min   (120s total)
 *  - Lv 455..559 (105 levels, 455 -> 560): 10 min  (600s total)
 *  - Lv 560..749 (190 levels, 560 -> 750): 35 min  (2,100s total)
 *  - Lv 750..1499 (750 levels, 750 -> 1500): 45 min (2,700s total)
 *  - Lv 1500..2499 (1,000 levels, 1500 -> 2500): 5 min  (300s total, requires T5 & all maxed)
 *  - Lv 2500..4999 (2,500 levels, 2500 -> 5000): 10 min (600s total)
 *  - Lv 5000..9999 (5,000 levels, 5000 -> 10000): 20 min (1,200s total)
 *  - Lv 10000..24999 (15,000 levels, 10000 -> 25000): 30 min (1,800s total)
 *  - Lv 25000+: steep multi-hour wall (2.0h at Lv 25,000, growing 1.42x each level)
 */
export function getHyperGrowthLevelDurationSec(level: number): number {
  const lv = Math.max(0, Math.floor(level));
  if (lv < 150) {
    return 2.0 + 4.0 * (lv / 149);
  }
  if (lv < 200) {
    return 9.0 + 6.0 * ((lv - 150) / 49);
  }
  if (lv < 350) {
    return 4.0 + 4.0 * ((lv - 200) / 149);
  }
  if (lv < 455) {
    // 105 levels summing to exactly 120s (2m): avg = 1.142857s/lv
    const avg = 120 / 105;
    const start = 0.8;
    return start + 2 * (avg - start) * ((lv - 350) / 104);
  }
  if (lv < 560) {
    // 105 levels summing to exactly 600s (10m): avg = 5.714286s/lv
    const avg = 600 / 105;
    const start = 3.5;
    return start + 2 * (avg - start) * ((lv - 455) / 104);
  }
  if (lv < 750) {
    // 190 levels summing to exactly 2,100s (35m): avg = 11.052632s/lv
    const avg = 2_100 / 190;
    const start = 8.0;
    return start + 2 * (avg - start) * ((lv - 560) / 189);
  }
  if (lv < 1_500) {
    // 750 levels summing to exactly 2,700s (45m): avg = 3.6s/lv
    const avg = 2_700 / 750;
    const start = 2.4;
    return start + 2 * (avg - start) * ((lv - 750) / 749);
  }
  if (lv < 2_500) {
    // 1,000 levels summing to exactly 300s (5m): avg = 0.3s/lv
    const avg = 300 / 1_000;
    const start = 0.2;
    return start + 2 * (avg - start) * ((lv - 1_500) / 999);
  }
  if (lv < 5_000) {
    // 2,500 levels summing to exactly 600s (10m): avg = 0.24s/lv
    const avg = 600 / 2_500;
    const start = 0.16;
    return start + 2 * (avg - start) * ((lv - 2_500) / 2_499);
  }
  if (lv < 10_000) {
    // 5,000 levels summing to exactly 1,200s (20m): avg = 0.24s/lv
    const avg = 1_200 / 5_000;
    const start = 0.16;
    return start + 2 * (avg - start) * ((lv - 5_000) / 4_999);
  }
  if (lv < 25_000) {
    // 15,000 levels summing to exactly 1,800s (30m): avg = 0.12s/lv
    const avg = 1_800 / 15_000;
    const start = 0.08;
    return start + 2 * (avg - start) * ((lv - 10_000) / 14_999);
  }
  const over = lv - 25_000;
  if (over > 80) {
    return 1e18;
  }
  return 7_200 * Math.pow(1.42, over);
}

/**
 * Single Cell cost for `id` at `level`.
 * Starts at the milestone's Single Cell layer-1 magnitude and climbs smoothly
 * with level while remaining reachable through real progression.
 */
export function getHyperGrowthScCost(id: HyperGrowthId, level: number): BigNum {
  const def = HYPER_GROWTH_DEF_MAP[id];
  const lv = Math.max(0, Math.floor(level));
  const bump =
    lv < 350
      ? lv * 0.0005
      : 350 * 0.0005 + (lv - 350) * 0.005;
  return normalizeBigNum(1, Math.min(558.0, def.baseCostExp + bump), 1);
}

export interface HyperGrowthBandInfo {
  start: number;
  end: number;
  totalSec: number;
  remainingSec: number;
  isWall: boolean;
}

const HYPER_GROWTH_BAND_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [0, 150],
  [150, 200],
  [200, 350],
  [350, 455],
  [455, 560],
  [560, 750],
  [750, 1_500],
  [1_500, 2_500],
  [2_500, 5_000],
  [5_000, 10_000],
  [10_000, 25_000],
];

/**
 * Returns the active time-gated stage band for `level`.
 * Charge is strictly capped to `remainingSec` inside this band so players MUST wait
 * the exact stage duration (5m, 10m, 20m, 30m, hours per level at 25k+) and Buy Max
 * can never carry overflow time across stages or jump instantly to max.
 */
export function getHyperGrowthBandInfo(level: number): HyperGrowthBandInfo {
  const lv = Math.max(0, Math.floor(level));
  if (lv >= 25_000) {
    const dur = getHyperGrowthLevelDurationSec(lv);
    return {
      start: lv,
      end: lv + 1,
      totalSec: dur,
      remainingSec: dur,
      isWall: true,
    };
  }
  let start = 0;
  let end = 150;
  for (const [bStart, bEnd] of HYPER_GROWTH_BAND_BOUNDS) {
    if (lv >= bStart && lv < bEnd) {
      start = bStart;
      end = bEnd;
      break;
    }
  }
  let totalSec = 0;
  let remainingSec = 0;
  for (let k = start; k < end; k++) {
    const d = getHyperGrowthLevelDurationSec(k);
    totalSec += d;
    if (k >= lv) remainingSec += d;
  }
  const snap = (v: number) => (Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v);
  return {
    start,
    end,
    totalSec: snap(totalSec),
    remainingSec: snap(remainingSec),
    isWall: false,
  };
}

export interface HyperGrowthPrereqStatus {
  nonDivinityEnchantMaxed: boolean;
  luminaraEnchantMaxed: boolean;
  everythingMaxed: boolean;
  /** Unlocks Hyper-Growth Ascension past Lv 1,500 once Evolution Tier 5 and all systems are maxed. */
  tier5EverythingMaxed?: boolean;
}

export function isHyperGrowthMilestoneMet(
  id: HyperGrowthId,
  prereqs: HyperGrowthPrereqStatus
): boolean {
  if (id === 'exponent') return prereqs.nonDivinityEnchantMaxed;
  if (id === 'tetration') return prereqs.luminaraEnchantMaxed;
  return prereqs.everythingMaxed;
}

export function canChargeHyperGrowth(
  id: HyperGrowthId,
  singleCells: BigNum,
  prereqs: HyperGrowthPrereqStatus,
  infiniteCurrencies: boolean,
  level?: number,
  currentChargeSec?: number
): boolean {
  if (!isHyperGrowthMilestoneMet(id, prereqs)) return false;
  if (
    level !== undefined &&
    level >= HYPER_GROWTH_TIER5_GATE_LEVEL &&
    !prereqs.tier5EverythingMaxed
  ) {
    return false;
  }
  if (level !== undefined && currentChargeSec !== undefined) {
    const band = getHyperGrowthBandInfo(level);
    if (currentChargeSec + 1e-6 >= band.remainingSec) return false;
  }
  if (infiniteCurrencies) return true;
  const baseCost = normalizeBigNum(1, HYPER_GROWTH_DEF_MAP[id].baseCostExp, 1);
  return gteBigNum(singleCells, baseCost);
}

function formatPow2(lv: number): string {
  if (lv <= 10) return Math.pow(2, lv).toLocaleString();
  const logVal = (lv * Math.LN2) / Math.LN10;
  const exp = Math.floor(logVal);
  const mant = Math.pow(10, logVal - exp).toFixed(2);
  return `${mant}e${exp.toLocaleString()}`;
}

export interface HyperGrowthBuyMaxResult {
  levels: number;
  chargeUsed: number;
  remainingChargeSec: number;
  totalCost: BigNum;
  nextLevelDurationSec: number;
}

/**
 * Computes how many consecutive levels of `id` can be purchased right now
 * using banked `chargeSec` and current Single Cells, preserving exact
 * per-level charge timing (10m -> Lv150, 20m -> Lv200, 35m -> Lv350, 350+ multi-hour).
 */
export function getHyperGrowthBuyMax(
  id: HyperGrowthId,
  level: number,
  chargeSec: number,
  singleCells: BigNum,
  infiniteCurrencies: boolean,
  maxBatch = 25_000,
  tier5EverythingMaxed = true
): HyperGrowthBuyMaxResult {
  const startLv = Math.max(0, Math.floor(level));
  const band = getHyperGrowthBandInfo(startLv);
  const bandLevelsLeft = Math.max(0, band.end - startLv);
  const gateLevelsLeft = tier5EverythingMaxed
    ? bandLevelsLeft
    : Math.min(bandLevelsLeft, Math.max(0, HYPER_GROWTH_TIER5_GATE_LEVEL - startLv));
  const effectiveMaxBatch = Math.min(maxBatch, gateLevelsLeft);

  if (effectiveMaxBatch <= 0) {
    return {
      levels: 0,
      chargeUsed: 0,
      remainingChargeSec: 0,
      totalCost: ZERO,
      nextLevelDurationSec: getHyperGrowthLevelDurationSec(startLv),
    };
  }

  if (infiniteCurrencies) {
    const levels = Math.min(effectiveMaxBatch, 500);
    return {
      levels,
      chargeUsed: 0,
      remainingChargeSec:
        startLv + levels >= band.end ? 0 : Math.min(band.remainingSec, Math.max(0, chargeSec)),
      totalCost: ZERO,
      nextLevelDurationSec: getHyperGrowthLevelDurationSec(startLv + levels),
    };
  }

  let levels = 0;
  // Strictly clamp available time to the active band — never overflow across stages.
  let remainingSec = Math.min(band.remainingSec, Math.max(0, chargeSec));
  let remainingSc = singleCells;
  let totalCost = ZERO;
  let chargeUsed = 0;

  while (levels < effectiveMaxBatch) {
    const curLv = startLv + levels;
    const dur = getHyperGrowthLevelDurationSec(curLv);
    if (remainingSec + 0.05 < dur) break;
    const cost = getHyperGrowthScCost(id, curLv);
    if (!gteBigNum(remainingSc, cost)) break;
    remainingSec = Math.max(0, remainingSec - dur);
    chargeUsed += dur;
    remainingSc = subBigNum(remainingSc, cost);
    totalCost = addBigNum(totalCost, cost);
    levels += 1;
  }

  if (startLv + levels >= band.end) {
    remainingSec = 0;
  }

  return {
    levels,
    chargeUsed,
    remainingChargeSec: remainingSec,
    totalCost,
    nextLevelDurationSec: getHyperGrowthLevelDurationSec(startLv + levels),
  };
}

/**
 * Standard notation strictly for Hyper-Growth Ascension levels >= 10,000
 * (e.g. 9,999 -> "9,999", 10,000 -> "10k", 20,000 -> "20k", 25,001 -> "25.001k").
 */
export function formatHyperGrowthLevel(level: number): string {
  const lv = Math.max(0, Math.floor(level));
  if (lv < 10_000) return lv.toLocaleString();
  let tier = Math.floor(Math.log10(lv) / 3);
  let scaled = lv / Math.pow(10, tier * 3);
  // Keep exact single-level precision on the 25k+ hours-per-level wall (e.g. 25,001 -> 25.001k)
  const decimals = tier === 1 && lv >= 25_000 ? 3 : 2;
  const factor = Math.pow(10, decimals);
  let roundedScaled = Math.round(scaled * factor) / factor;
  if (roundedScaled >= 1000) {
    roundedScaled /= 1000;
    tier += 1;
  }
  return `${Number(roundedScaled.toFixed(decimals))}${getStandardSuffix(tier)}`;
}

/** Formats exact hyper-growth effect preview for a given level. */
export function formatHyperGrowthEffect(id: HyperGrowthId, level: number): string {
  const lv = Math.max(0, Math.floor(level));
  if (lv <= 0) return 'Inactive (Lv 0)';
  const valStr = formatPow2(lv);
  if (id === 'exponent') {
    return `^${valStr}`;
  }
  if (id === 'tetration') {
    return `a ↑↑ ${valStr}`;
  }
  return `a ↑↑↑ ${valStr}`;
}

export function formatHyperDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0.1) return 'Ready';
  if (seconds < 60) {
    return seconds < 10 ? `${seconds.toFixed(1)}s` : `${Math.ceil(seconds)}s`;
  }
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}m ${s}s`;
  }
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  }
  if (seconds < 86400 * 365) {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    return `${d}d ${h}h`;
  }
  const y = seconds / (86400 * 365);
  if (y > 1e9) return '> 1B y';
  return `${Math.round(y).toLocaleString()}y`;
}

/**
 * Applies The Exponent Growth (^(2^b)), The Tetration Growth (a ↑↑ (2^b)),
 * and The Pentation Growth (a ↑↑↑ (2^b)) to any Chapter 1 stat using truly
 * limitless Knuth up-arrow BigNums (no 1e^1qa cap; never overflows to Infinity or NaN).
 */
export function applyHyperGrowthToCh1(
  value: BigNum,
  state: HyperGrowthState
): BigNum {
  if (
    value.mantissa <= 0 ||
    (state.exponent <= 0 && state.tetration <= 0 && state.pentation <= 0)
  ) {
    return value;
  }
  if (cmpBigNum(value, ONE) <= 0) {
    return value;
  }

  let result = value;

  // 1) The Exponent Growth: val^(2^b)
  if (state.exponent > 0) {
    const expPower = powBigNum(fromNumber(2), state.exponent);
    result = powBigNum(result, expPower);
  }

  // 2) The Tetration Growth: a ↑↑ (2^b) — climbs seamlessly past 1e^1qa into hyper=2 (10 ↑↑ arg)
  if (state.tetration > 0) {
    const curHyper = getHyper(result);
    const towerDelta = powBigNum(fromNumber(2), state.tetration);
    if (curHyper === 0) {
      const curLayer = getLayer(result);
      const topExp =
        curLayer === 0 ? Math.max(15, result.exponent) : result.exponent;
      const curHeight = fromNumber(curLayer + 1);
      const nextHeight = addBigNum(curHeight, subBigNum(towerDelta, ONE));
      if (getHyper(nextHeight) === 0 && getLayer(nextHeight) === 0 && nextHeight.exponent < 15) {
        const nextLayer = Math.max(
          1,
          Math.floor(nextHeight.mantissa * Math.pow(10, nextHeight.exponent)) - 1
        );
        result = normalizeBigNum(1, topExp, nextLayer, 0);
      } else {
        result = makeHyperBigNum(2, nextHeight, 1);
      }
    } else if (curHyper === 2) {
      const curArg = getHyperArgBigNum(result);
      result = makeHyperBigNum(2, addBigNum(curArg, towerDelta), 1);
    }
  }

  // 3) The Pentation Growth: a ↑↑↑ (2^b) — limitless Knuth 3-arrow growth (doubles forever, promotes to 4+ arrows)
  if (state.pentation > 0) {
    const pentArg = powBigNum(fromNumber(2), state.pentation);
    const pentVal = makeHyperBigNum(3, pentArg, 1);
    if (cmpBigNum(pentVal, result) > 0) {
      result = pentVal;
    }
  }

  return result;
}
