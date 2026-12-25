import {
  type BigNum,
  ONE,
  ZERO,
  addBigNum,
  cmpBigNum,
  fromNumber,
  isLayeredBigNum,
  gteBigNum,
  log10BigNum,
  log10ToNumber,
  makeHyperBigNum,
  mulBigNum,
  normalizeBigNum,
  pow10BigNum,
  powBigNum,
  subBigNum,
} from './bignum';
import { formatMatter, type NotationMode } from './notation';

export type RuneId =
  | 'genesis'
  | 'cellular'
  | 'mutation'
  | 'symbiosis'
  | 'adaptation'
  | 'chromosome'
  | 'ascension'
  | 'primordial'
  | 'transcendence'
  | 'omnigenesis'
  // 8 Divinity runes (after Omnigenesis)
  | 'solstice'
  | 'aetheris'
  | 'luminara'
  | 'seraphim'
  | 'empyrean'
  | 'halcyon'
  | 'celestia'
  | 'eternity'
  // 5 blood-crimson Sentiental runes (unlocked at Evolution Tier 4)
  | 'bloodspire'
  | 'hematarch'
  | 'scarlet_omen'
  | 'abyssal_clot'
  | 'crimson_sentient'
  // 6 Secretency runes (unlocked at Evolution Tier 5, 2 per tab, immune to Enchant/Bulk/Luck)
  | 'null_cipher'
  | 'void_redact'
  | 'black_eclipse'
  | 'ash_seraph'
  | 'dead_pulse'
  | 'classified_zero';

export type RuneRarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Legendary'
  | 'Mythical'
  | 'Divinity'
  | 'Sentiental'
  | 'Secretency';

export type RuneTabGroup = 'origins' | 'divinity' | 'sentiental';

export interface RuneDefinition {
  id: RuneId;
  order: number;
  name: string;
  subtitle: string;
  rarity: RuneRarity;
  /** Displayed and actual 1-in-X base chance per roll (used for <= 1e308 runes) */
  chanceDenom: number;
  /** Optional log10(chanceDenom) for hyper-rare Divinity runes past 1e308 */
  chanceLog10?: number;
  /** Level 1 Multicell additive bonus (e.g. 0.01 = +1%) */
  mcBonusL1: number;
  /** Optional log10(mcBonusL1) for Divinity runes scaling past 1e308 */
  mcLog10L1?: number;
  /** Level 1 Single Cell multiplier (e.g. 1.05 = 1.05x) */
  scMultL1: number;
  /** Optional log10(log10(scMultL1)) for Divinity runes in hyper-log space */
  scLogLog10L1?: number;
  /** Level 1 Chapter 1 multiplier (e.g. 1.01 = 1.01x) */
  ch1MultL1: number;
  /** Optional log10(log10(ch1MultL1)) for Divinity runes in hyper-log space */
  ch1LogLog10L1?: number;
  /** Exponential growth base per level above Lv 1 (steeper for rarer runes!) */
  mcExpPerLevel: number;
  scExpPerLevel: number;
  ch1ExpPerLevel: number;
  /** Base duplicate copies required to go from Lv 1 -> Lv 2 */
  reqBase: number;
  /** Multiplier on duplicate copies needed for each subsequent level */
  reqGrowth: number;
  /** Optional log10(reqGrowth) for hyper-scaling Divinity runes */
  reqGrowthLog10?: number;
  /** Maximum rune level */
  maxLevel: number;
  /** Primary mineral/jewel accent color */
  accentHex: string;
  /** Secondary paired hue for dual-tone & gradient beauty */
  secondaryHex: string;
  /** Outer glow shadow color */
  glowRgba: string;
  /** Card border color when unlocked */
  borderRgba: string;
  /** Optional rich CSS gradient for title text on higher rarities */
  textGradient?: string;
  /** Optional Evolution Tier required to unlock & roll this rune */
  unlockTier?: number;
  /** When true, this rune is strictly capped at maxLevel and never boosted by The Enchant */
  excludeFromEnchant?: boolean;
  /** Optional percentage exponent bonus added to Rune Bulk per level (e.g. 0.0005 = +0.05%/lv -> ^1.50 at Lv 1000) */
  bulkExpBonusPerLv?: number;
  /** Optional percentage exponent bonus added to Rune Luck per level (e.g. 0.0008 = +0.08%/lv -> ^1.80 at Lv 1000) */
  luckExpBonusPerLv?: number;
  /** Optional Knuth 3-arrow pentation Matter boost: 10↑↑↑(10^(base + perLv * level)) */
  matterPentBaseLog10?: number;
  matterPentPerLvLog10?: number;
  /** Optional fresh-roll hit target to pace Lv 1 -> maxLevel smoothly (stored in enchantedHits) */
  targetTotalHits?: number;
  /** Optional super-exponential multiplier applied to log10(mcBonus) per level (Secretency runes) */
  mcSuperExp?: number;
  /** Optional explicit tab placement for Secretency runes (2 per tab) */
  tabGroup?: RuneTabGroup;
  /** When true, rune discovery ignores Rune Bulk & Rune Luck (raw 1/X chance per roll action) */
  unaffectedByBulkAndLuck?: boolean;
  /** Hard pity roll cap guaranteeing discovery within <= 3 hours at 100 rolls/s */
  secretPityMax?: number;
}

export const MULTICELL_BASE_SC_EXP = 1883;
// Exponential difficulty per +1 Multicell in log10 Single Cell space:
// n=1 -> 1e1883.0, n=2 -> 1e1884.6, n=5 -> 1e1889.6, n=10 -> 1e1898.4,
// n=20 -> 1e1918.2, n=40 -> 1e1968.7, n=70 -> 1e2082.0, n=100 -> 1e2264.4
const MULTICELL_COST_STEP = 1.6;
const MULTICELL_COST_GROWTH = 1.016;

export const AUTOMATE_RUNES_COST = fromNumber(100);
export const BASE_RUNE_LUCK = 1;
export const BASE_RUNE_BULK = 1;
export const BASE_RUNE_SPEED = 1; // rolls per second once Automate Runes is unlocked

// Two-phase Rune Upgrades (Lv 0..5000 = ~2.5h for Genesis..Omnigenesis;
// Lv 5000..10000 = ~4h for the 8 Divinity runes).
export type RuneUpgradeId = 'master' | 'lottery';

export const RUNE_UPGRADE_MAX_LEVEL = 10_000;
export const RUNE_UPGRADE_SPLIT_LEVEL = 5_000;
export const RUNE_UPGRADE_GROWTH_P1 = 1.0155;
export const RUNE_UPGRADE_GROWTH_P2 = 1.058;

export const RUNE_MASTER_BASE_COST = 125;
export const RUNE_MASTER_BULK_BASE = 1.25;

export const RUNE_LOTTERY_BASE_COST = 250;
export const RUNE_LOTTERY_LUCK_BASE = 1.1;

// The Rune Forger (Lv 0..25): speeds up automatic rune opening from 1.00s (1/s) down to 0.01s (100/s).
// Starting at 550 MC with 2.68x growth per level (~10.3T MC for Lv 24 -> 25), paced for ~50 minutes.
export const RUNE_FORGER_MAX_LEVEL = 25;
export const RUNE_FORGER_BASE_COST = 550;
export const RUNE_FORGER_COST_GROWTH = 2.68;

// The Autotree (one-time 0 -> 1): automates buying Tree of Life upgrades & branches.
export const AUTO_TREE_COST = fromNumber(1_000);

// Singlecells no longer manual! (one-time 0 -> 1): automates Single Cell upgrades.
export const AUTO_SC_UPGRADES_COST = fromNumber(750);

// Mytosis Upgrades (new panel directly under the Runes of Cycle)
export const ENCHANT_MAX_LEVEL = 5;
export const ENCHANT_LEVELS_PER_TIER = 100; // +100 max levels to ALL 18 runes per level
export const ENCHANT_COSTS_LOG10: ReadonlyArray<number> = [
  74.0, // Lv 0 -> 1: 1e74 MC (buyable right after unlocking Luminara)
  193.15, // Lv 1 -> 2: paced smoothly for E1 (~4–6 min w/ rolls)
  212.75, // Lv 2 -> 3: paced smoothly for E2 (~4–5.5 min w/ rolls)
  249.6, // Lv 3 -> 4: paced smoothly for E3 (~4–5 min w/ rolls)
  319.8, // Lv 4 -> 5: paced smoothly for E4 (~4.5–5 min w/ rolls)
];

export const ABSOLUTE_CELLS_MAX_LEVEL = 10;
export const ABSOLUTE_CELLS_LEVELS_PER_TIER = 50; // +50 max levels to all 3 Single Cell upgrades per level
export const ABSOLUTE_CELLS_COSTS_LOG10: ReadonlyArray<number> = [
  173.0, // Lv 0 -> 1: 1e173 MC (requires maxed Eternity!)
  192.6, // Lv 1 -> 2: E1
  193.05, // Lv 2 -> 3: E1
  212.1, // Lv 3 -> 4: E2
  212.6, // Lv 4 -> 5: E2
  248.75, // Lv 5 -> 6: E3
  249.35, // Lv 6 -> 7: E3
  318.75, // Lv 7 -> 8: E4
  319.45, // Lv 8 -> 9: E4
  389.95, // Lv 9 -> 10: E5 finale (~17–26 min total w/ auto-buyers ON)
];

// The Tree of Heavens (one-time 0 -> 1): +50 max levels to all 14 old Tree branches + 4 new Heavenly branches
export const TREE_OF_HEAVENS_COST_LOG10 = 173.4; // ~2.51e173 MC (requires maxed Eternity!)
export const TREE_OF_HEAVENS_COST = pow10BigNum(fromNumber(TREE_OF_HEAVENS_COST_LOG10));

// ============================================================================
// Tier 5 Mytosis Upgrades: The Absolute Enchant, Rolls Bulk & The Infirmary...
// ============================================================================

// The Absolute Enchant (Lv 0..10): unlocks Enchant for all 5 Sentiental runes
// (+1,000 max levels per tier -> Lv 1,000 -> 11,000).
// Lv 0..7 are affordable through Sentiental Enchanting alone; Lv 8..10 require
// at least 1–2 Secretency runes unlocked (NOT maxed).
export const ABSOLUTE_ENCHANT_MAX_LEVEL = 10;
export const ABSOLUTE_ENCHANT_LEVELS_PER_TIER = 1_000;
export const ABSOLUTE_ENCHANT_COSTS_LOG10: ReadonlyArray<number> = [
  45_000, // Lv 0 -> 1: immediately reachable at T5 with 5x Sentiental Lv 1,000
  78_000, // Lv 1 -> 2
  113_000, // Lv 2 -> 3
  148_000, // Lv 3 -> 4
  183_000, // Lv 4 -> 5
  218_000, // Lv 5 -> 6
  253_000, // Lv 6 -> 7
  288_000, // Lv 7 -> 8
  450_000, // Lv 8 -> 9: requires >= 1 Secretency rune unlocked
  650_000, // Lv 9 -> 10: requires 1–2 Secretency runes unlocked
];

// Avg fresh hits per bonus level for each Absolute Enchant tier (1..10).
// 10 * 1,000 levels = 900,000 hits total = EXACTLY 2.50 hours at Forger Lv 25 (100 rolls/s)!
export const SENTIENTAL_ENCHANT_TIER_AVG_HITS: ReadonlyArray<number> = [
  60, 66, 72, 79, 86, 93, 100, 107, 114, 123,
];

// Rolls Bulk (Lv 0..5): raises enchanted roll speed/bulk to ^(level)
// and unlocks the live Rolls Bulk readout directly under Rune Bulk.
export const ROLLS_BULK_MAX_LEVEL = 5;
export const ROLLS_BULK_COSTS_LOG10: ReadonlyArray<number> = [
  45_200, // Lv 0 -> 1: unlocks readout under Rune Bulk
  95_000, // Lv 1 -> 2: ^2 enchanted rolls bulk (10k/s at Forger 25)
  190_000, // Lv 2 -> 3: ^3 (1M/s)
  360_000, // Lv 3 -> 4: ^4 (100M/s)
  600_000, // Lv 4 -> 5: ^5 (10B/s)
];

// The Infirmary... (one-time 0 -> 1): unlocks 10 new Infirmary Upgrade Trees in the Tree of Life.
export const INFIRMARY_COST_LOG10 = 52_000;
export const INFIRMARY_COST = pow10BigNum(fromNumber(INFIRMARY_COST_LOG10));

export function getAbsoluteEnchantCost(level: number): BigNum {
  const lv = Math.max(0, Math.floor(level));
  if (lv >= ABSOLUTE_ENCHANT_MAX_LEVEL) return ZERO;
  return pow10BigNum(fromNumber(ABSOLUTE_ENCHANT_COSTS_LOG10[lv]));
}

export function getAbsoluteEnchantBuyMax(
  currentLevel: number,
  multicells: BigNum,
  infinite = false
): { count: number; totalCost: BigNum } {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (lv >= ABSOLUTE_ENCHANT_MAX_LEVEL) return { count: 0, totalCost: ZERO };
  if (infinite) return { count: ABSOLUTE_ENCHANT_MAX_LEVEL - lv, totalCost: ZERO };
  let count = 0;
  let totalCost = ZERO;
  for (let i = lv; i < ABSOLUTE_ENCHANT_MAX_LEVEL; i++) {
    const next = getAbsoluteEnchantCost(i);
    const candidate = addBigNum(totalCost, next);
    if (!gteBigNum(multicells, candidate)) break;
    totalCost = candidate;
    count += 1;
  }
  return { count, totalCost };
}

export function getRollsBulkCost(level: number): BigNum {
  const lv = Math.max(0, Math.floor(level));
  if (lv >= ROLLS_BULK_MAX_LEVEL) return ZERO;
  return pow10BigNum(fromNumber(ROLLS_BULK_COSTS_LOG10[lv]));
}

export function getRollsBulkBuyMax(
  currentLevel: number,
  multicells: BigNum,
  infinite = false
): { count: number; totalCost: BigNum } {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (lv >= ROLLS_BULK_MAX_LEVEL) return { count: 0, totalCost: ZERO };
  if (infinite) return { count: ROLLS_BULK_MAX_LEVEL - lv, totalCost: ZERO };
  let count = 0;
  let totalCost = ZERO;
  for (let i = lv; i < ROLLS_BULK_MAX_LEVEL; i++) {
    const next = getRollsBulkCost(i);
    const candidate = addBigNum(totalCost, next);
    if (!gteBigNum(multicells, candidate)) break;
    totalCost = candidate;
    count += 1;
  }
  return { count, totalCost };
}

/** Exponent applied to roll speed/bulk for all non-secret rune rolls (Secretency excluded). */
export function getRollsBulkExponent(rollsBulkLevel: number): number {
  const lv = Math.max(0, Math.min(ROLLS_BULK_MAX_LEVEL, Math.floor(rollsBulkLevel)));
  return lv <= 0 ? 1 : lv;
}

/** Live Rolls Bulk value (per second) displayed under Rune Bulk once Rolls Bulk Lv >= 1. */
export function getRollsBulkPerSec(
  runeForgerLevel: number,
  rollsBulkLevel: number,
  timeWarp = 1
): BigNum {
  const speed = getRuneSpeed(runeForgerLevel) * Math.max(1, timeWarp);
  const exp = getRollsBulkExponent(rollsBulkLevel);
  return powBigNum(fromNumber(Math.max(1, speed)), exp);
}

/** Cumulative bonus hits required for Sentiental Enchant bonus level `bonusLevel` (1..10,000). */
export function getSentientalTotalBonusHitsNeeded(absoluteEnchantLevel: number): number {
  const safeLv = Math.max(
    0,
    Math.min(ABSOLUTE_ENCHANT_MAX_LEVEL, Math.floor(absoluteEnchantLevel))
  );
  let total = 0;
  for (let t = 0; t < safeLv; t++) {
    total += (SENTIENTAL_ENCHANT_TIER_AVG_HITS[t] ?? 123) * ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
  }
  return total;
}

/** Resolves Sentiental bonus levels (0..absoluteEnchantLevel*1000) in O(1) from bonus hits. */
export function getSentientalBonusProgressFromHits(
  absoluteEnchantLevel: number,
  rawBonusHits: number
): {
  bonusLevel: number;
  hitsIntoLevel: number;
  hitsForNext: number;
  progress: number;
  isMaxed: boolean;
} {
  const safeLv = Math.max(
    0,
    Math.min(ABSOLUTE_ENCHANT_MAX_LEVEL, Math.floor(absoluteEnchantLevel))
  );
  const maxBonus = safeLv * ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
  if (maxBonus <= 0) {
    return { bonusLevel: 0, hitsIntoLevel: 0, hitsForNext: 0, progress: 1, isMaxed: true };
  }
  const maxTotal = getSentientalTotalBonusHitsNeeded(safeLv);
  let rem = Math.max(0, Math.floor(Number.isFinite(rawBonusHits) ? rawBonusHits : 0));
  if (rem >= maxTotal) {
    const lastAvg = SENTIENTAL_ENCHANT_TIER_AVG_HITS[safeLv - 1] ?? 123;
    return {
      bonusLevel: maxBonus,
      hitsIntoLevel: lastAvg,
      hitsForNext: lastAvg,
      progress: 1,
      isMaxed: true,
    };
  }
  let bonusLevel = 0;
  for (let t = 0; t < safeLv; t++) {
    const perLv = SENTIENTAL_ENCHANT_TIER_AVG_HITS[t] ?? 123;
    const tierTotal = perLv * ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
    if (rem >= tierTotal) {
      rem -= tierTotal;
      bonusLevel += ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
    } else {
      const gained = Math.floor(rem / perLv);
      const into = rem - gained * perLv;
      return {
        bonusLevel: bonusLevel + gained,
        hitsIntoLevel: into,
        hitsForNext: perLv,
        progress: Math.max(0, Math.min(1, into / perLv)),
        isMaxed: false,
      };
    }
  }
  const lastAvg = SENTIENTAL_ENCHANT_TIER_AVG_HITS[safeLv - 1] ?? 123;
  return {
    bonusLevel: maxBonus,
    hitsIntoLevel: lastAvg,
    hitsForNext: lastAvg,
    progress: 1,
    isMaxed: true,
  };
}

export function getEnchantCost(level: number): BigNum {
  const lv = Math.max(0, Math.floor(level));
  if (lv >= ENCHANT_MAX_LEVEL) return ZERO;
  return pow10BigNum(fromNumber(ENCHANT_COSTS_LOG10[lv]));
}

export function getEnchantBuyMax(
  currentLevel: number,
  multicells: BigNum,
  infinite = false
): { count: number; totalCost: BigNum } {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (lv >= ENCHANT_MAX_LEVEL) return { count: 0, totalCost: ZERO };
  if (infinite) return { count: ENCHANT_MAX_LEVEL - lv, totalCost: ZERO };
  let count = 0;
  let totalCost = ZERO;
  for (let i = lv; i < ENCHANT_MAX_LEVEL; i++) {
    const next = getEnchantCost(i);
    const candidate = addBigNum(totalCost, next);
    if (!gteBigNum(multicells, candidate)) break;
    totalCost = candidate;
    count += 1;
  }
  return { count, totalCost };
}

export function getAbsoluteCellsCost(level: number): BigNum {
  const lv = Math.max(0, Math.floor(level));
  if (lv >= ABSOLUTE_CELLS_MAX_LEVEL) return ZERO;
  return pow10BigNum(fromNumber(ABSOLUTE_CELLS_COSTS_LOG10[lv]));
}

export function getAbsoluteCellsBuyMax(
  currentLevel: number,
  multicells: BigNum,
  infinite = false
): { count: number; totalCost: BigNum } {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (lv >= ABSOLUTE_CELLS_MAX_LEVEL) return { count: 0, totalCost: ZERO };
  if (infinite) return { count: ABSOLUTE_CELLS_MAX_LEVEL - lv, totalCost: ZERO };
  let count = 0;
  let totalCost = ZERO;
  for (let i = lv; i < ABSOLUTE_CELLS_MAX_LEVEL; i++) {
    const next = getAbsoluteCellsCost(i);
    const candidate = addBigNum(totalCost, next);
    if (!gteBigNum(multicells, candidate)) break;
    totalCost = candidate;
    count += 1;
  }
  return { count, totalCost };
}

export function getEffectiveRuneMaxLevel(
  def: RuneDefinition,
  enchantLevel = 0,
  absoluteEnchantLevel = 0
): number {
  if (def.rarity === 'Sentiental') {
    const safeAbs = Math.max(
      0,
      Math.min(ABSOLUTE_ENCHANT_MAX_LEVEL, Math.floor(absoluteEnchantLevel))
    );
    return def.maxLevel + safeAbs * ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
  }
  if (def.excludeFromEnchant) return def.maxLevel;
  const safeEnchant = Math.max(0, Math.min(ENCHANT_MAX_LEVEL, Math.floor(enchantLevel)));
  return def.maxLevel + safeEnchant * ENCHANT_LEVELS_PER_TIER;
}

/** Rarity multiplier for fresh enchanted rune roll requirements (Divinity = 1.0, Common = 0.7). */
export function getRuneEnchantRarityMult(def: RuneDefinition): number {
  switch (def.rarity) {
    case 'Secretency':
      return 1.0;
    case 'Sentiental':
      return 1.0;
    case 'Divinity':
      return 1.0;
    case 'Mythical':
      return 0.9;
    case 'Legendary':
      return 0.8;
    default:
      return 0.7;
  }
}

/**
 * Fresh rolls required to unlock bonus enchanted level `bonusLevel` (1..500).
 * At Forger Lv 25 (100 rolls/s), Divinity averages 100/120/145/170/200 hits/lv
 * per Enchant tier (1.67 / 2.00 / 2.42 / 2.83 / 3.33 min = 12.25 min total rolling).
 */
const ENCHANT_TIER_AVG_HITS: ReadonlyArray<number> = [100, 120, 145, 170, 200];

export function getEnchantedHitsForBonusLevel(
  def: RuneDefinition,
  bonusLevel: number
): number {
  const safeBonus = Math.max(
    1,
    Math.min(ENCHANT_MAX_LEVEL * ENCHANT_LEVELS_PER_TIER, Math.floor(bonusLevel))
  );
  const tier = Math.floor((safeBonus - 1) / ENCHANT_LEVELS_PER_TIER);
  const pos = (safeBonus - 1) % ENCHANT_LEVELS_PER_TIER;
  const tierAvg = ENCHANT_TIER_AVG_HITS[tier] ?? 200;
  const ramp = 0.5 + pos / (ENCHANT_LEVELS_PER_TIER - 1);
  return Math.max(10, Math.round(tierAvg * ramp * getRuneEnchantRarityMult(def)));
}

/** Total fresh rolls needed to cap all enchanted levels unlocked by `enchantLevel` (0..5). */
export function getTotalEnchantedHitsNeeded(
  def: RuneDefinition,
  enchantLevel: number
): number {
  if (def.excludeFromEnchant) return 0;
  const safeEnchant = Math.max(0, Math.min(ENCHANT_MAX_LEVEL, Math.floor(enchantLevel)));
  const maxBonus = safeEnchant * ENCHANT_LEVELS_PER_TIER;
  let total = 0;
  for (let b = 1; b <= maxBonus; b++) {
    total += getEnchantedHitsForBonusLevel(def, b);
  }
  return total;
}

/** Computes bonus enchanted levels (0..enchantLevel*100) strictly from fresh roll hits. */
export function getEnchantedProgressFromHits(
  def: RuneDefinition,
  enchantLevel: number,
  rawHits: number
): {
  bonusLevel: number;
  hitsIntoLevel: number;
  hitsForNext: number;
  progress: number;
  isMaxed: boolean;
} {
  const safeEnchant = Math.max(0, Math.min(ENCHANT_MAX_LEVEL, Math.floor(enchantLevel)));
  const maxBonus = safeEnchant * ENCHANT_LEVELS_PER_TIER;
  if (maxBonus <= 0) {
    return {
      bonusLevel: 0,
      hitsIntoLevel: 0,
      hitsForNext: 0,
      progress: 1,
      isMaxed: true,
    };
  }
  const safeHits = Number.isFinite(rawHits) && rawHits > 0 ? Math.floor(rawHits) : 0;
  let remaining = safeHits;
  let bonusLevel = 0;
  let need = getEnchantedHitsForBonusLevel(def, 1);

  while (bonusLevel < maxBonus) {
    need = getEnchantedHitsForBonusLevel(def, bonusLevel + 1);
    if (remaining < need) break;
    remaining -= need;
    bonusLevel += 1;
  }

  if (bonusLevel >= maxBonus) {
    const capNeed = getEnchantedHitsForBonusLevel(def, maxBonus);
    return {
      bonusLevel: maxBonus,
      hitsIntoLevel: capNeed,
      hitsForNext: capNeed,
      progress: 1,
      isMaxed: true,
    };
  }

  return {
    bonusLevel,
    hitsIntoLevel: remaining,
    hitsForNext: need,
    progress: Math.max(0, Math.min(1, remaining / Math.max(1, need))),
    isMaxed: false,
  };
}

const LOG10_G1 = Math.log10(RUNE_UPGRADE_GROWTH_P1);
const LOG10_G2 = Math.log10(RUNE_UPGRADE_GROWTH_P2);
const LOG10_FORGER_G = Math.log10(RUNE_FORGER_COST_GROWTH);

/** Exact rune opening interval in seconds (1.00s at Lv 0 down to 0.01s at Lv 25). */
export function getRuneIntervalSec(forgerLevel: number): number {
  const lv = Math.max(0, Math.min(RUNE_FORGER_MAX_LEVEL, Math.floor(forgerLevel)));
  if (lv <= 0) return 1;
  if (lv >= RUNE_FORGER_MAX_LEVEL) return 0.01;
  return Math.pow(10, -0.08 * lv);
}

/** Exact rune opening speed in rolls per second (1/s at Lv 0 up to 100/s at Lv 25). */
export function getRuneSpeed(forgerLevel: number): number {
  const lv = Math.max(0, Math.min(RUNE_FORGER_MAX_LEVEL, Math.floor(forgerLevel)));
  if (lv <= 0) return BASE_RUNE_SPEED;
  if (lv >= RUNE_FORGER_MAX_LEVEL) return 100;
  return Math.pow(10, 0.08 * lv);
}

/** Cost of upgrading The Rune Forger from `level -> level + 1`. */
export function getRuneForgerCost(level: number): BigNum {
  const lv = Math.max(0, Math.floor(level));
  if (lv >= RUNE_FORGER_MAX_LEVEL) return ZERO;
  return pow10BigNum(
    fromNumber(Math.log10(RUNE_FORGER_BASE_COST) + lv * LOG10_FORGER_G)
  );
}

/** Exact Buy Max calculation for The Rune Forger (Lv 0..25). */
export function getRuneForgerBuyMax(
  currentLevel: number,
  multicells: BigNum
): { count: number; totalCost: BigNum } {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (lv >= RUNE_FORGER_MAX_LEVEL || multicells.mantissa <= 0) {
    return { count: 0, totalCost: ZERO };
  }
  let count = 0;
  let totalCost = ZERO;
  for (let i = lv; i < RUNE_FORGER_MAX_LEVEL; i++) {
    const nextCost = getRuneForgerCost(i);
    const candidate = addBigNum(totalCost, nextCost);
    if (!gteBigNum(multicells, candidate)) break;
    totalCost = candidate;
    count += 1;
  }
  return { count, totalCost };
}

export function formatRuneSpeed(speed: number): string {
  if (speed >= 99.95) return '100';
  if (speed >= 10) return Number(speed.toFixed(1)).toString();
  return Number(speed.toFixed(2)).toString();
}

export function formatRuneInterval(intervalSec: number): string {
  if (intervalSec <= 0.0101) return '0.01';
  if (intervalSec >= 0.999) return '1.00';
  if (intervalSec >= 0.1) return intervalSec.toFixed(2);
  return intervalSec.toFixed(3);
}

export function getRuneUpgradeBaseCost(id: RuneUpgradeId): number {
  return id === 'master' ? RUNE_MASTER_BASE_COST : RUNE_LOTTERY_BASE_COST;
}

/** Total Rune Bulk multiplier from The Rune Master (1.25^level). */
export function getRuneBulk(masterLevel: number): BigNum {
  const lv = Math.max(0, Math.min(RUNE_UPGRADE_MAX_LEVEL, Math.floor(masterLevel)));
  if (lv <= 0) return ONE;
  return powBigNum(fromNumber(RUNE_MASTER_BULK_BASE), lv);
}

/** Total Rune Luck multiplier from The Rune Lottery (1.1^level). */
export function getRuneLuck(lotteryLevel: number): BigNum {
  const lv = Math.max(0, Math.min(RUNE_UPGRADE_MAX_LEVEL, Math.floor(lotteryLevel)));
  if (lv <= 0) return ONE;
  return powBigNum(fromNumber(RUNE_LOTTERY_LUCK_BASE), lv);
}

/** Exact log10(cost) of buying `level -> level + 1` for a Rune upgrade. */
export function getRuneUpgradeCostLog10(id: RuneUpgradeId, level: number): number {
  const lv = Math.max(0, Math.floor(level));
  const baseLog = Math.log10(getRuneUpgradeBaseCost(id));
  if (lv <= RUNE_UPGRADE_SPLIT_LEVEL) {
    return baseLog + lv * LOG10_G1;
  }
  return (
    baseLog +
    RUNE_UPGRADE_SPLIT_LEVEL * LOG10_G1 +
    (lv - RUNE_UPGRADE_SPLIT_LEVEL) * LOG10_G2
  );
}

/** Cost of buying the next level (`level -> level + 1`) as a limitless BigNum. */
export function getRuneUpgradeCost(id: RuneUpgradeId, level: number): BigNum {
  if (level >= RUNE_UPGRADE_MAX_LEVEL) return ZERO;
  return pow10BigNum(fromNumber(getRuneUpgradeCostLog10(id, level)));
}

/**
 * Exact geometric-series Buy Max across both cost segments (Lv 0..5000 & Lv 5000..10000).
 * Returns count buyable and exact total cost.
 */
export function getRuneUpgradeBuyMax(
  id: RuneUpgradeId,
  currentLevel: number,
  multicells: BigNum
): { count: number; totalCost: BigNum } {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (lv >= RUNE_UPGRADE_MAX_LEVEL || multicells.mantissa <= 0) {
    return { count: 0, totalCost: ZERO };
  }

  const nextCost = getRuneUpgradeCost(id, lv);
  if (!gteBigNum(multicells, nextCost)) {
    return { count: 0, totalCost: ZERO };
  }

  const budgetLog = log10ToNumber(multicells);
  if (!Number.isFinite(budgetLog)) {
    // Huge hyper-layer budget buys straight to cap
    const maxCount = RUNE_UPGRADE_MAX_LEVEL - lv;
    const capCost = getRuneUpgradeCost(id, RUNE_UPGRADE_MAX_LEVEL - 1);
    return { count: maxCount, totalCost: capCost };
  }

  let remBudgetLog = budgetLog;
  let totalBought = 0;
  let totalCostBN = ZERO;
  let curLv = lv;

  // Segment 1: lv .. 5000
  if (curLv < RUNE_UPGRADE_SPLIT_LEVEL) {
    const segCap = RUNE_UPGRADE_SPLIT_LEVEL - curLv;
    const firstLog = getRuneUpgradeCostLog10(id, curLv);
    const ratio = RUNE_UPGRADE_GROWTH_P1;
    const logRatio = LOG10_G1;
    const maxExp = remBudgetLog - firstLog;
    let buy: number;
    if (maxExp > 290) {
      buy = segCap;
    } else {
      const term = Math.pow(10, maxExp) * (ratio - 1) + 1;
      const rawCount = term <= 1 ? 0 : Math.floor(Math.log10(term) / logRatio + 1e-9);
      buy = Math.max(1, Math.min(segCap, rawCount));
    }

    const segCostLog =
      buy * logRatio > 15
        ? firstLog + (buy - 1) * logRatio - Math.log10(1 - 1 / ratio)
        : firstLog + Math.log10((Math.pow(ratio, buy) - 1) / (ratio - 1));
    const segCost = pow10BigNum(fromNumber(segCostLog));

    if (gteBigNum(multicells, segCost)) {
      totalBought += buy;
      totalCostBN = addBigNum(totalCostBN, segCost);
      curLv += buy;
      const leftover = subBigNum(multicells, totalCostBN);
      remBudgetLog = log10ToNumber(leftover);
    } else if (buy > 1) {
      const safeBuy = buy - 1;
      const safeLog =
        safeBuy * logRatio > 15
          ? firstLog + (safeBuy - 1) * logRatio - Math.log10(1 - 1 / ratio)
          : firstLog + Math.log10((Math.pow(ratio, safeBuy) - 1) / (ratio - 1));
      totalBought += safeBuy;
      totalCostBN = addBigNum(totalCostBN, pow10BigNum(fromNumber(safeLog)));
      return { count: totalBought, totalCost: totalCostBN };
    } else {
      return { count: 1, totalCost: nextCost };
    }
  }

  // Segment 2: 5000 .. 10000
  if (
    curLv >= RUNE_UPGRADE_SPLIT_LEVEL &&
    curLv < RUNE_UPGRADE_MAX_LEVEL &&
    Number.isFinite(remBudgetLog)
  ) {
    const segCap = RUNE_UPGRADE_MAX_LEVEL - curLv;
    const firstLog = getRuneUpgradeCostLog10(id, curLv);
    if (remBudgetLog >= firstLog - 1e-9) {
      const ratio = RUNE_UPGRADE_GROWTH_P2;
      const logRatio = LOG10_G2;
      const maxExp = remBudgetLog - firstLog;
      let buy: number;
      if (maxExp > 290) {
        buy = segCap;
      } else {
        const term = Math.pow(10, maxExp) * (ratio - 1) + 1;
        const rawCount = term <= 1 ? 0 : Math.floor(Math.log10(term) / logRatio + 1e-9);
        buy = Math.max(0, Math.min(segCap, rawCount));
      }
      if (buy > 0) {
        // Compute sum cost stably in log space for large buy
        const segCostLog =
          buy * logRatio > 15
            ? firstLog + (buy - 1) * logRatio - Math.log10(1 - 1 / ratio)
            : firstLog + Math.log10((Math.pow(ratio, buy) - 1) / (ratio - 1));
        const segCost = pow10BigNum(fromNumber(segCostLog));
        const combined = addBigNum(totalCostBN, segCost);
        if (gteBigNum(multicells, combined)) {
          totalBought += buy;
          totalCostBN = combined;
        } else if (buy > 1) {
          const safeBuy = buy - 1;
          const safeLog =
            safeBuy * logRatio > 15
              ? firstLog + (safeBuy - 1) * logRatio - Math.log10(1 - 1 / ratio)
              : firstLog + Math.log10((Math.pow(ratio, safeBuy) - 1) / (ratio - 1));
          totalBought += safeBuy;
          totalCostBN = addBigNum(totalCostBN, pow10BigNum(fromNumber(safeLog)));
        }
      }
    }
  }

  return { count: Math.max(0, totalBought), totalCost: totalCostBN };
}

export function getRuneChanceLog10(def: RuneDefinition): number {
  if (typeof def.chanceLog10 === 'number' && Number.isFinite(def.chanceLog10)) {
    return def.chanceLog10;
  }
  return Math.log10(Math.max(1, def.chanceDenom));
}

export function getRuneReqGrowthLog10(def: RuneDefinition): number {
  if (
    typeof def.reqGrowthLog10 === 'number' &&
    Number.isFinite(def.reqGrowthLog10)
  ) {
    return def.reqGrowthLog10;
  }
  return Math.log10(Math.max(1.0001, def.reqGrowth));
}

export const RUNE_DEFINITIONS: ReadonlyArray<RuneDefinition> = [
  {
    id: 'genesis',
    order: 1,
    name: 'Genesis',
    subtitle: 'The beginning of life',
    rarity: 'Common',
    chanceDenom: 1,
    mcBonusL1: 0.01,
    scMultL1: 1.05,
    ch1MultL1: 1.01,
    mcExpPerLevel: 1.18,
    scExpPerLevel: 1.22,
    ch1ExpPerLevel: 1.12,
    reqBase: 2,
    reqGrowth: 1.55,
    maxLevel: 50,
    accentHex: '#dfd5c5',
    secondaryHex: '#b39e82',
    glowRgba: 'rgba(223, 213, 197, 0.22)',
    borderRgba: 'rgba(223, 213, 197, 0.42)',
  },
  {
    id: 'cellular',
    order: 2,
    name: 'Cellular',
    subtitle: 'The building block of existence',
    rarity: 'Common',
    chanceDenom: 5,
    mcBonusL1: 0.02,
    scMultL1: 1.15,
    ch1MultL1: 1.03,
    mcExpPerLevel: 1.3,
    scExpPerLevel: 1.38,
    ch1ExpPerLevel: 1.24,
    reqBase: 2,
    reqGrowth: 1.65,
    maxLevel: 50,
    accentHex: '#dfc08d',
    secondaryHex: '#9ba882',
    glowRgba: 'rgba(223, 192, 141, 0.26)',
    borderRgba: 'rgba(223, 192, 141, 0.46)',
  },
  {
    id: 'mutation',
    order: 3,
    name: 'Mutation',
    subtitle: 'Unpredictable biological change',
    rarity: 'Uncommon',
    chanceDenom: 25,
    mcBonusL1: 0.03,
    scMultL1: 1.35,
    ch1MultL1: 1.08,
    mcExpPerLevel: 1.48,
    scExpPerLevel: 1.62,
    ch1ExpPerLevel: 1.4,
    reqBase: 2,
    reqGrowth: 1.75,
    maxLevel: 50,
    accentHex: '#5ee389',
    secondaryHex: '#bef264',
    glowRgba: 'rgba(94, 227, 137, 0.34)',
    borderRgba: 'rgba(94, 227, 137, 0.56)',
  },
  {
    id: 'symbiosis',
    order: 4,
    name: 'Symbiosis',
    subtitle: 'Life working together',
    rarity: 'Uncommon',
    chanceDenom: 100,
    mcBonusL1: 0.05,
    scMultL1: 1.75,
    ch1MultL1: 1.15,
    mcExpPerLevel: 1.68,
    scExpPerLevel: 1.92,
    ch1ExpPerLevel: 1.62,
    reqBase: 2,
    reqGrowth: 1.85,
    maxLevel: 50,
    accentHex: '#2dd4bf',
    secondaryHex: '#7ef7e6',
    glowRgba: 'rgba(45, 212, 191, 0.38)',
    borderRgba: 'rgba(45, 212, 191, 0.6)',
  },
  {
    id: 'adaptation',
    order: 5,
    name: 'Adaptation',
    subtitle: 'Survival through evolution',
    rarity: 'Rare',
    chanceDenom: 500,
    mcBonusL1: 0.07,
    scMultL1: 2.5,
    ch1MultL1: 1.3,
    mcExpPerLevel: 1.9,
    scExpPerLevel: 2.38,
    ch1ExpPerLevel: 1.92,
    reqBase: 2,
    reqGrowth: 1.92,
    maxLevel: 50,
    accentHex: '#38bdf8',
    secondaryHex: '#818cf8',
    glowRgba: 'rgba(56, 189, 248, 0.45)',
    borderRgba: 'rgba(96, 196, 255, 0.66)',
    textGradient: 'linear-gradient(120deg, #e0f2fe 0%, #38bdf8 48%, #818cf8 100%)',
  },
  {
    id: 'chromosome',
    order: 6,
    name: 'Chromosome',
    subtitle: 'The blueprint of life',
    rarity: 'Rare',
    chanceDenom: 2_500,
    mcBonusL1: 0.1,
    scMultL1: 4,
    ch1MultL1: 1.6,
    mcExpPerLevel: 2.2,
    scExpPerLevel: 3.0,
    ch1ExpPerLevel: 2.4,
    reqBase: 2,
    reqGrowth: 1.98,
    maxLevel: 50,
    accentHex: '#c084fc',
    secondaryHex: '#818cf8',
    glowRgba: 'rgba(168, 85, 247, 0.5)',
    borderRgba: 'rgba(192, 132, 252, 0.72)',
    textGradient: 'linear-gradient(120deg, #f3e8ff 0%, #c084fc 48%, #818cf8 100%)',
  },
  {
    id: 'ascension',
    order: 7,
    name: 'Ascension',
    subtitle: 'Evolution beyond limits',
    rarity: 'Legendary',
    chanceDenom: 15_000,
    mcBonusL1: 0.15,
    scMultL1: 8,
    ch1MultL1: 2.5,
    mcExpPerLevel: 2.65,
    scExpPerLevel: 3.9,
    ch1ExpPerLevel: 3.15,
    reqBase: 1,
    reqGrowth: 2.05,
    maxLevel: 50,
    accentHex: '#fcd34d',
    secondaryHex: '#f59e0b',
    glowRgba: 'rgba(251, 191, 36, 0.58)',
    borderRgba: 'rgba(252, 211, 77, 0.8)',
    textGradient:
      'linear-gradient(115deg, #fffbeb 0%, #fde68a 26%, #fbbf24 58%, #f59e0b 100%)',
  },
  {
    id: 'primordial',
    order: 8,
    name: 'Primordial',
    subtitle: 'Ancient origins of existence',
    rarity: 'Legendary',
    chanceDenom: 100_000,
    mcBonusL1: 0.2,
    scMultL1: 15,
    ch1MultL1: 5,
    mcExpPerLevel: 3.2,
    scExpPerLevel: 5.0,
    ch1ExpPerLevel: 4.2,
    reqBase: 1,
    reqGrowth: 2.12,
    maxLevel: 50,
    accentHex: '#fb7185',
    secondaryHex: '#f97316',
    glowRgba: 'rgba(251, 113, 133, 0.62)',
    borderRgba: 'rgba(253, 134, 116, 0.84)',
    textGradient:
      'linear-gradient(115deg, #ffe4e6 0%, #fb7185 32%, #f97316 68%, #fde047 100%)',
  },
  {
    id: 'transcendence',
    order: 9,
    name: 'Transcendence',
    subtitle: 'Beyond biological evolution',
    rarity: 'Mythical',
    chanceDenom: 1_000_000,
    mcBonusL1: 0.3,
    scMultL1: 35,
    ch1MultL1: 15,
    mcExpPerLevel: 3.9,
    scExpPerLevel: 6.8,
    ch1ExpPerLevel: 5.8,
    reqBase: 1,
    reqGrowth: 2.2,
    maxLevel: 50,
    accentHex: '#f472b6',
    secondaryHex: '#22d3ee',
    glowRgba: 'rgba(217, 70, 239, 0.68)',
    borderRgba: 'rgba(244, 114, 182, 0.88)',
    textGradient:
      'linear-gradient(110deg, #fce7f3 0%, #f472b6 28%, #a78bfa 56%, #22d3ee 86%, #cffafe 100%)',
  },
  {
    id: 'omnigenesis',
    order: 10,
    name: 'Omnigenesis',
    subtitle: 'The ultimate origin of all life',
    rarity: 'Mythical',
    chanceDenom: 10_000_000,
    mcBonusL1: 0.5,
    scMultL1: 100,
    ch1MultL1: 50,
    mcExpPerLevel: 5.0,
    scExpPerLevel: 9.5,
    ch1ExpPerLevel: 8.5,
    reqBase: 1,
    reqGrowth: 2.3,
    maxLevel: 50,
    accentHex: '#fef08a',
    secondaryHex: '#67e8f9',
    glowRgba: 'rgba(253, 224, 71, 0.72)',
    borderRgba: 'rgba(254, 240, 138, 0.94)',
    textGradient:
      'linear-gradient(105deg, #ffffff 0%, #fde68a 20%, #f9a8d4 44%, #c4b5fd 66%, #67e8f9 86%, #fef9c3 100%)',
  },
  // ===== 8 Divinity Runes (Golden Shining White, post-Lv 5000 progression) =====
  // Every Divinity rune opens cleanly right after the previous maxed rune with zero dead zones,
  // boosting Multicell, Single Cell, and Chapter 1 multipliers from Lv 1 all the way past
  // Master & Lottery Lv 10,000 (~1e158.2 MC).
  {
    id: 'solstice',
    order: 11,
    name: 'Solstice',
    subtitle: 'First dawn of divinity',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 700,
    mcBonusL1: 1,
    mcLog10L1: 34.7,
    scMultL1: 1e4,
    scLogLog10L1: 49.0,
    ch1MultL1: 1e3,
    ch1LogLog10L1: 46.5,
    mcExpPerLevel: 2.0,
    scExpPerLevel: 1.8,
    ch1ExpPerLevel: 1.76,
    reqBase: 2,
    reqGrowth: 7.08,
    reqGrowthLog10: 0.85,
    maxLevel: 60,
    accentHex: '#fff9e6',
    secondaryHex: '#f5d061',
    glowRgba: 'rgba(255, 244, 200, 0.76)',
    borderRgba: 'rgba(255, 246, 204, 0.92)',
    textGradient:
      'linear-gradient(108deg, #ffffff 0%, #fef3c7 30%, #f5d061 62%, #fffbeb 100%)',
  },
  {
    id: 'aetheris',
    order: 12,
    name: 'Aetheris',
    subtitle: 'Breath of the gilded sky',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 790,
    mcBonusL1: 1,
    mcLog10L1: 53.5,
    scMultL1: 1e6,
    scLogLog10L1: 65.0,
    ch1MultL1: 1e5,
    ch1LogLog10L1: 62.0,
    mcExpPerLevel: 1.72,
    scExpPerLevel: 1.72,
    ch1ExpPerLevel: 1.72,
    reqBase: 2,
    reqGrowth: 8.91,
    reqGrowthLog10: 0.95,
    maxLevel: 65,
    accentHex: '#fffdf2',
    secondaryHex: '#fcd34d',
    glowRgba: 'rgba(255, 248, 214, 0.78)',
    borderRgba: 'rgba(255, 242, 186, 0.94)',
    textGradient:
      'linear-gradient(108deg, #fffdf5 0%, #fde68a 26%, #ffffff 54%, #f5c84c 82%, #fffbeb 100%)',
  },
  {
    id: 'luminara',
    order: 13,
    name: 'Luminara',
    subtitle: 'Pillar of unblemished light',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 880,
    mcBonusL1: 1,
    mcLog10L1: 69.5,
    scMultL1: 1e9,
    scLogLog10L1: 81.0,
    ch1MultL1: 1e7,
    ch1LogLog10L1: 78.0,
    mcExpPerLevel: 1.65,
    scExpPerLevel: 1.65,
    ch1ExpPerLevel: 1.65,
    reqBase: 2,
    reqGrowth: 10,
    reqGrowthLog10: 1.0,
    maxLevel: 70,
    accentHex: '#ffffff',
    secondaryHex: '#fbbf24',
    glowRgba: 'rgba(254, 243, 199, 0.82)',
    borderRgba: 'rgba(255, 250, 224, 0.95)',
    textGradient:
      'linear-gradient(108deg, #ffffff 0%, #fef9c3 28%, #fbbf24 58%, #ffffff 86%, #fef3c7 100%)',
  },
  {
    id: 'seraphim',
    order: 14,
    name: 'Seraphim',
    subtitle: 'Choir of ascending stars',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 970,
    mcBonusL1: 1,
    mcLog10L1: 85.5,
    scMultL1: 1e12,
    scLogLog10L1: 97.0,
    ch1MultL1: 1e10,
    ch1LogLog10L1: 94.0,
    mcExpPerLevel: 1.59,
    scExpPerLevel: 1.59,
    ch1ExpPerLevel: 1.59,
    reqBase: 2,
    reqGrowth: 10.47,
    reqGrowthLog10: 1.02,
    maxLevel: 75,
    accentHex: '#fffbeb',
    secondaryHex: '#eab308',
    glowRgba: 'rgba(255, 238, 173, 0.84)',
    borderRgba: 'rgba(255, 247, 205, 0.96)',
    textGradient:
      'linear-gradient(106deg, #ffffff 0%, #fde68a 24%, #fffef5 48%, #eab308 74%, #fef9c3 100%)',
  },
  {
    id: 'empyrean',
    order: 15,
    name: 'Empyrean',
    subtitle: 'Vault above all galaxies',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 1060,
    mcBonusL1: 1,
    mcLog10L1: 101.5,
    scMultL1: 1e16,
    scLogLog10L1: 113.0,
    ch1MultL1: 1e13,
    ch1LogLog10L1: 110.0,
    mcExpPerLevel: 1.55,
    scExpPerLevel: 1.55,
    ch1ExpPerLevel: 1.55,
    reqBase: 2,
    reqGrowth: 10.96,
    reqGrowthLog10: 1.04,
    maxLevel: 80,
    accentHex: '#ffffff',
    secondaryHex: '#f59e0b',
    glowRgba: 'rgba(254, 240, 138, 0.86)',
    borderRgba: 'rgba(255, 251, 224, 0.97)',
    textGradient:
      'linear-gradient(105deg, #fffdf0 0%, #ffffff 24%, #fcd34d 50%, #fef9c3 76%, #f59e0b 100%)',
  },
  {
    id: 'halcyon',
    order: 16,
    name: 'Halcyon',
    subtitle: 'Stillness of the golden age',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 1150,
    mcBonusL1: 1,
    mcLog10L1: 117.5,
    scMultL1: 1e20,
    scLogLog10L1: 129.0,
    ch1MultL1: 1e17,
    ch1LogLog10L1: 126.0,
    mcExpPerLevel: 1.51,
    scExpPerLevel: 1.51,
    ch1ExpPerLevel: 1.51,
    reqBase: 2,
    reqGrowth: 11.48,
    reqGrowthLog10: 1.06,
    maxLevel: 85,
    accentHex: '#fffef7',
    secondaryHex: '#fde047',
    glowRgba: 'rgba(255, 246, 185, 0.88)',
    borderRgba: 'rgba(255, 252, 232, 0.98)',
    textGradient:
      'linear-gradient(105deg, #ffffff 0%, #fef3c7 22%, #fde047 46%, #ffffff 72%, #f5d061 100%)',
  },
  {
    id: 'celestia',
    order: 17,
    name: 'Celestia',
    subtitle: 'Crown of pure white gold',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 1240,
    mcBonusL1: 1,
    mcLog10L1: 133.5,
    scMultL1: 1e25,
    scLogLog10L1: 145.0,
    ch1MultL1: 1e22,
    ch1LogLog10L1: 142.0,
    mcExpPerLevel: 1.47,
    scExpPerLevel: 1.47,
    ch1ExpPerLevel: 1.47,
    reqBase: 2,
    reqGrowth: 12.02,
    reqGrowthLog10: 1.08,
    maxLevel: 90,
    accentHex: '#ffffff',
    secondaryHex: '#f6d365',
    glowRgba: 'rgba(255, 248, 200, 0.9)',
    borderRgba: 'rgba(255, 253, 240, 0.99)',
    textGradient:
      'linear-gradient(104deg, #ffffff 0%, #fef08a 20%, #fffdf5 44%, #f6d365 68%, #ffffff 90%, #fde68a 100%)',
  },
  {
    id: 'eternity',
    order: 18,
    name: 'Eternity',
    subtitle: 'Sovereign light without end',
    rarity: 'Divinity',
    chanceDenom: 1,
    chanceLog10: 1300,
    mcBonusL1: 1,
    mcLog10L1: 149.5,
    scMultL1: 1e32,
    scLogLog10L1: 161.0,
    ch1MultL1: 1e28,
    ch1LogLog10L1: 158.0,
    mcExpPerLevel: 1.56,
    scExpPerLevel: 1.75,
    ch1ExpPerLevel: 1.75,
    reqBase: 2,
    reqGrowth: 4.57,
    reqGrowthLog10: 0.66,
    maxLevel: 100,
    accentHex: '#ffffff',
    secondaryHex: '#ffd700',
    glowRgba: 'rgba(255, 245, 168, 0.94)',
    borderRgba: 'rgba(255, 255, 255, 1)',
    textGradient:
      'linear-gradient(102deg, #ffffff 0%, #fef9c3 18%, #ffd700 38%, #ffffff 58%, #fde68a 78%, #ffffff 100%)',
  },
  // 5 blood-crimson Sentiental runes (Evolution Tier 4, strictly capped at Lv 1000, immune to Enchant)
  {
    id: 'bloodspire',
    order: 19,
    name: 'Bloodspire',
    subtitle: 'Crimson pulse of the awakened vein',
    rarity: 'Sentiental',
    unlockTier: 4,
    excludeFromEnchant: true,
    chanceDenom: 1,
    chanceLog10: 1350,
    mcBonusL1: 1,
    mcLog10L1: 170.0,
    scMultL1: 1,
    scLogLog10L1: 558.5,
    ch1MultL1: 1,
    ch1LogLog10L1: 220.0,
    mcExpPerLevel: 10.0,
    scExpPerLevel: 1.005,
    ch1ExpPerLevel: 1.25,
    bulkExpBonusPerLv: 0.0002, // +0.02%/lv -> ^1.20 Bulk at Lv 1000
    targetTotalHits: 102_000, // ~17.0m at 100 rolls/s (Forger Lv 25)
    reqBase: 2,
    reqGrowth: 1.202,
    reqGrowthLog10: 0.08,
    maxLevel: 1000,
    accentHex: '#ef4444',
    secondaryHex: '#991b1b',
    glowRgba: 'rgba(220, 38, 38, 0.72)',
    borderRgba: 'rgba(248, 113, 113, 0.92)',
    textGradient:
      'linear-gradient(104deg, #fecaca 0%, #ef4444 30%, #7f1d1d 60%, #fca5a5 88%, #dc2626 100%)',
  },
  {
    id: 'hematarch',
    order: 20,
    name: 'Hematarch',
    subtitle: 'Sovereign engine of crimson bulk',
    rarity: 'Sentiental',
    unlockTier: 4,
    excludeFromEnchant: true,
    chanceDenom: 1,
    chanceLog10: 1390,
    mcBonusL1: 1,
    mcLog10L1: 210.0,
    scMultL1: 1,
    scLogLog10L1: 560.5,
    ch1MultL1: 1,
    ch1LogLog10L1: 250.0,
    mcExpPerLevel: 12.0,
    scExpPerLevel: 1.006,
    ch1ExpPerLevel: 1.3,
    bulkExpBonusPerLv: 0.0006, // +0.06%/lv -> ^1.60 Bulk at Lv 1000
    targetTotalHits: 128_100, // ~21.5m at 100 rolls/s
    reqBase: 2,
    reqGrowth: 1.38,
    reqGrowthLog10: 0.14,
    maxLevel: 1000,
    accentHex: '#dc2626',
    secondaryHex: '#7f1d1d',
    glowRgba: 'rgba(185, 28, 28, 0.78)',
    borderRgba: 'rgba(239, 68, 68, 0.94)',
    textGradient:
      'linear-gradient(104deg, #fee2e2 0%, #dc2626 28%, #450a0a 58%, #f87171 84%, #b91c1c 100%)',
  },
  {
    id: 'scarlet_omen',
    order: 21,
    name: 'Scarlet Omen',
    subtitle: 'Bleeding eye of impossible fortune',
    rarity: 'Sentiental',
    unlockTier: 4,
    excludeFromEnchant: true,
    chanceDenom: 1,
    chanceLog10: 1450,
    mcBonusL1: 1,
    mcLog10L1: 260.0,
    scMultL1: 1,
    scLogLog10L1: 562.5,
    ch1MultL1: 1,
    ch1LogLog10L1: 280.0,
    mcExpPerLevel: 15.0,
    scExpPerLevel: 1.007,
    ch1ExpPerLevel: 1.35,
    luckExpBonusPerLv: 0.0008, // +0.08%/lv -> ^1.80 Luck at Lv 1000
    targetTotalHits: 150_900, // ~26.0m at 100 rolls/s
    reqBase: 2,
    reqGrowth: 1.66,
    reqGrowthLog10: 0.22,
    maxLevel: 1000,
    accentHex: '#f43f5e',
    secondaryHex: '#881337',
    glowRgba: 'rgba(225, 29, 72, 0.8)',
    borderRgba: 'rgba(251, 113, 133, 0.95)',
    textGradient:
      'linear-gradient(104deg, #ffe4e6 0%, #f43f5e 30%, #4c0519 60%, #fb7185 84%, #e11d48 100%)',
  },
  {
    id: 'abyssal_clot',
    order: 22,
    name: 'Abyssal Clot',
    subtitle: 'Pentational rupture of all matter',
    rarity: 'Sentiental',
    unlockTier: 4,
    excludeFromEnchant: true,
    chanceDenom: 1,
    chanceLog10: 1560,
    mcBonusL1: 1,
    mcLog10L1: 320.0,
    scMultL1: 1,
    scLogLog10L1: 565.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 320.0,
    mcExpPerLevel: 18.0,
    scExpPerLevel: 1.008,
    ch1ExpPerLevel: 1.4,
    matterPentBaseLog10: 205, // 10↑↑↑1e205 at base -> 10↑↑↑1e3.2k at Lv 1000
    matterPentPerLvLog10: 3.0,
    targetTotalHits: 169_900, // ~30.5m at 100 rolls/s
    reqBase: 2,
    reqGrowth: 2.19,
    reqGrowthLog10: 0.34,
    maxLevel: 1000,
    accentHex: '#b91c1c',
    secondaryHex: '#450a0a',
    glowRgba: 'rgba(220, 38, 38, 0.86)',
    borderRgba: 'rgba(248, 113, 113, 0.96)',
    textGradient:
      'linear-gradient(102deg, #ffffff 0%, #fca5a5 20%, #b91c1c 46%, #450a0a 72%, #ef4444 100%)',
  },
  {
    id: 'crimson_sentient',
    order: 23,
    name: 'Crimson Sentient',
    subtitle: 'Living scarlet apex beyond eternity',
    rarity: 'Sentiental',
    unlockTier: 4,
    excludeFromEnchant: true,
    chanceDenom: 1,
    chanceLog10: 1700,
    mcBonusL1: 1,
    mcLog10L1: 400.0,
    scMultL1: 1,
    scLogLog10L1: 568.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 360.0,
    mcExpPerLevel: 25.0,
    scExpPerLevel: 1.01,
    ch1ExpPerLevel: 1.5,
    bulkExpBonusPerLv: 0.0005, // +0.05%/lv -> ^1.50 Bulk at Lv 1000
    luckExpBonusPerLv: 0.0005, // +0.05%/lv -> ^1.50 Luck at Lv 1000
    matterPentBaseLog10: 250, // 10↑↑↑1e250 at base -> 10↑↑↑1e6.25k at Lv 1000
    matterPentPerLvLog10: 6.0,
    targetTotalHits: 184_200, // Exact 35.0m (2,100s) total cascade at 100 rolls/s!
    reqBase: 2,
    reqGrowth: 3.16,
    reqGrowthLog10: 0.5,
    maxLevel: 1000,
    accentHex: '#ff2e4c',
    secondaryHex: '#450a0a',
    glowRgba: 'rgba(255, 30, 66, 0.92)',
    borderRgba: 'rgba(255, 138, 152, 1)',
    textGradient:
      'linear-gradient(100deg, #ffffff 0%, #fecdd3 16%, #ff2e4c 40%, #7f1d1d 64%, #fca5a5 84%, #dc2626 100%)',
  },
  // 6 Secretency runes (Evolution Tier 5, 2 per tab, max Lv 5000, strictly immune to Enchant, Bulk & Luck)
  // Discovery uses raw independent 1/chanceDenom per roll action with a strict <= 3 hour hard pity cap.
  {
    id: 'null_cipher',
    order: 24,
    name: 'Null Cipher',
    subtitle: 'The erased zeroth glyph',
    rarity: 'Secretency',
    tabGroup: 'origins',
    unlockTier: 5,
    excludeFromEnchant: true,
    unaffectedByBulkAndLuck: true,
    chanceDenom: 50_000, // avg 8.3m at 100/s
    secretPityMax: 190_000, // guaranteed within 31.7m (<3h)
    mcBonusL1: 1,
    mcLog10L1: 18_500,
    mcSuperExp: 1.003,
    scMultL1: 1,
    scLogLog10L1: 583.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 600.0,
    mcExpPerLevel: 1,
    scExpPerLevel: 1.004,
    ch1ExpPerLevel: 1.05,
    bulkExpBonusPerLv: 0.001, // +0.1%/lv -> ^6.00 Bulk at Lv 5000
    matterPentBaseLog10: 12_000,
    matterPentPerLvLog10: 25,
    targetTotalHits: 150_000, // 25m post-discovery to Lv 5000
    reqBase: 2,
    reqGrowth: 1.15,
    maxLevel: 5_000,
    accentHex: '#d4d4d8',
    secondaryHex: '#3f3f46',
    glowRgba: 'rgba(161, 161, 170, 0.55)',
    borderRgba: 'rgba(113, 113, 122, 0.92)',
    textGradient:
      'linear-gradient(102deg, #f4f4f5 0%, #52525b 24%, #18181b 50%, #a1a1aa 76%, #27272a 100%)',
  },
  {
    id: 'void_redact',
    order: 25,
    name: 'Void Redact',
    subtitle: 'Deleted from the cycle',
    rarity: 'Secretency',
    tabGroup: 'origins',
    unlockTier: 5,
    excludeFromEnchant: true,
    unaffectedByBulkAndLuck: true,
    chanceDenom: 95_000, // avg 15.8m at 100/s
    secretPityMax: 360_000, // guaranteed within 60m (<3h)
    mcBonusL1: 1,
    mcLog10L1: 22_000,
    mcSuperExp: 1.0035,
    scMultL1: 1,
    scLogLog10L1: 586.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 650.0,
    mcExpPerLevel: 1,
    scExpPerLevel: 1.0045,
    ch1ExpPerLevel: 1.06,
    luckExpBonusPerLv: 0.001, // +0.1%/lv -> ^6.00 Luck at Lv 5000
    matterPentBaseLog10: 18_000,
    matterPentPerLvLog10: 35,
    targetTotalHits: 180_000, // 30m post-discovery to Lv 5000
    reqBase: 2,
    reqGrowth: 1.15,
    maxLevel: 5_000,
    accentHex: '#a1a1aa',
    secondaryHex: '#27272a',
    glowRgba: 'rgba(113, 113, 122, 0.62)',
    borderRgba: 'rgba(82, 82, 91, 0.95)',
    textGradient:
      'linear-gradient(102deg, #e4e4e7 0%, #3f3f46 28%, #09090b 54%, #71717a 78%, #f4f4f5 100%)',
  },
  {
    id: 'black_eclipse',
    order: 26,
    name: 'Black Eclipse',
    subtitle: 'Shadow behind the throne',
    rarity: 'Secretency',
    tabGroup: 'divinity',
    unlockTier: 5,
    excludeFromEnchant: true,
    unaffectedByBulkAndLuck: true,
    chanceDenom: 140_000, // avg 23.3m at 100/s
    secretPityMax: 530_000, // guaranteed within 88.3m (<3h)
    mcBonusL1: 1,
    mcLog10L1: 27_000,
    mcSuperExp: 1.004,
    scMultL1: 1,
    scLogLog10L1: 589.5,
    ch1MultL1: 1,
    ch1LogLog10L1: 720.0,
    mcExpPerLevel: 1,
    scExpPerLevel: 1.005,
    ch1ExpPerLevel: 1.07,
    bulkExpBonusPerLv: 0.0015, // +0.15%/lv -> ^8.50 Bulk at Lv 5000
    matterPentBaseLog10: 26_000,
    matterPentPerLvLog10: 48,
    targetTotalHits: 210_000, // 35m post-discovery to Lv 5000
    reqBase: 2,
    reqGrowth: 1.15,
    maxLevel: 5_000,
    accentHex: '#e4e4e7',
    secondaryHex: '#18181b',
    glowRgba: 'rgba(161, 161, 170, 0.65)',
    borderRgba: 'rgba(161, 161, 170, 0.9)',
    textGradient:
      'linear-gradient(102deg, #ffffff 0%, #71717a 22%, #09090b 48%, #a1a1aa 74%, #27272a 100%)',
  },
  {
    id: 'ash_seraph',
    order: 27,
    name: 'Ash Seraph',
    subtitle: 'Silenced angel of static',
    rarity: 'Secretency',
    tabGroup: 'divinity',
    unlockTier: 5,
    excludeFromEnchant: true,
    unaffectedByBulkAndLuck: true,
    chanceDenom: 185_000, // avg 30.8m at 100/s
    secretPityMax: 700_000, // guaranteed within 116.7m (<3h)
    mcBonusL1: 1,
    mcLog10L1: 33_000,
    mcSuperExp: 1.0045,
    scMultL1: 1,
    scLogLog10L1: 593.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 790.0,
    mcExpPerLevel: 1,
    scExpPerLevel: 1.0055,
    ch1ExpPerLevel: 1.08,
    luckExpBonusPerLv: 0.0015, // +0.15%/lv -> ^8.50 Luck at Lv 5000
    matterPentBaseLog10: 36_000,
    matterPentPerLvLog10: 65,
    targetTotalHits: 240_000, // 40m post-discovery to Lv 5000
    reqBase: 2,
    reqGrowth: 1.15,
    maxLevel: 5_000,
    accentHex: '#cbd5e1',
    secondaryHex: '#0f172a',
    glowRgba: 'rgba(148, 163, 184, 0.65)',
    borderRgba: 'rgba(100, 116, 139, 0.94)',
    textGradient:
      'linear-gradient(102deg, #f8fafc 0%, #475569 26%, #020617 52%, #94a3b8 78%, #1e293b 100%)',
  },
  {
    id: 'dead_pulse',
    order: 28,
    name: 'Dead Pulse',
    subtitle: 'Static inside the vein',
    rarity: 'Secretency',
    tabGroup: 'sentiental',
    unlockTier: 5,
    excludeFromEnchant: true,
    unaffectedByBulkAndLuck: true,
    chanceDenom: 230_000, // avg 38.3m at 100/s
    secretPityMax: 870_000, // guaranteed within 145m (<3h)
    mcBonusL1: 1,
    mcLog10L1: 41_000,
    mcSuperExp: 1.005,
    scMultL1: 1,
    scLogLog10L1: 597.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 870.0,
    mcExpPerLevel: 1,
    scExpPerLevel: 1.006,
    ch1ExpPerLevel: 1.09,
    bulkExpBonusPerLv: 0.002, // +0.2%/lv -> ^11.0 Bulk at Lv 5000
    luckExpBonusPerLv: 0.002, // +0.2%/lv -> ^11.0 Luck at Lv 5000
    matterPentBaseLog10: 50_000,
    matterPentPerLvLog10: 90,
    targetTotalHits: 270_000, // 45m post-discovery to Lv 5000
    reqBase: 2,
    reqGrowth: 1.15,
    maxLevel: 5_000,
    accentHex: '#9ca3af',
    secondaryHex: '#111827',
    glowRgba: 'rgba(156, 163, 175, 0.72)',
    borderRgba: 'rgba(75, 85, 99, 0.96)',
    textGradient:
      'linear-gradient(102deg, #f3f4f6 0%, #374151 24%, #030712 52%, #d1d5db 78%, #1f2937 100%)',
  },
  {
    id: 'classified_zero',
    order: 29,
    name: 'Classified Zero',
    subtitle: '[DATA EXPUNGED]',
    rarity: 'Secretency',
    tabGroup: 'sentiental',
    unlockTier: 5,
    excludeFromEnchant: true,
    unaffectedByBulkAndLuck: true,
    chanceDenom: 270_000, // avg 45.0m at 100/s
    secretPityMax: 1_020_000, // guaranteed within 2.83h (<3h strict!)
    mcBonusL1: 1,
    mcLog10L1: 52_000,
    mcSuperExp: 1.006,
    scMultL1: 1,
    scLogLog10L1: 602.0,
    ch1MultL1: 1,
    ch1LogLog10L1: 960.0,
    mcExpPerLevel: 1,
    scExpPerLevel: 1.007,
    ch1ExpPerLevel: 1.1,
    bulkExpBonusPerLv: 0.0025, // +0.25%/lv -> ^13.5 Bulk at Lv 5000
    luckExpBonusPerLv: 0.0025, // +0.25%/lv -> ^13.5 Luck at Lv 5000
    matterPentBaseLog10: 70_000,
    matterPentPerLvLog10: 130,
    targetTotalHits: 300_000, // 50m post-discovery to Lv 5000
    reqBase: 2,
    reqGrowth: 1.15,
    maxLevel: 5_000,
    accentHex: '#ffffff',
    secondaryHex: '#09090b',
    glowRgba: 'rgba(212, 212, 216, 0.78)',
    borderRgba: 'rgba(161, 161, 170, 1)',
    textGradient:
      'linear-gradient(100deg, #ffffff 0%, #52525b 18%, #000000 44%, #a1a1aa 68%, #18181b 86%, #f4f4f5 100%)',
  },
];

export const RUNE_DEFINITION_MAP: Record<RuneId, RuneDefinition> =
  RUNE_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.id] = def;
      return acc;
    },
    {} as Record<RuneId, RuneDefinition>
  );

export type RuneCopiesMap = Record<RuneId, BigNum>;
export type RuneEnchantHitsMap = Partial<Record<RuneId, number>>;

export interface MytosisState {
  multicells: BigNum;
  totalResets: number;
  totalRolls: BigNum;
  automateRunes: boolean;
  autoRollEnabled: boolean;
  runeMasterLevel: number;
  runeLotteryLevel: number;
  runeForgerLevel: number;
  autoScUpgradesUnlocked: boolean;
  autoScUpgradesEnabled: boolean;
  autoTreeUnlocked: boolean;
  autoTreeEnabled: boolean;
  enchantLevel: number;
  absoluteCellsLevel: number;
  treeOfHeavensUnlocked: boolean;
  // Evolution Tier 5 Mytosis upgrades
  absoluteEnchantLevel: number;
  rollsBulkLevel: number;
  infirmaryUnlocked: boolean;
  /** Roll actions elapsed toward hard pity discovery for each Secretency rune. */
  secretPityRolls: Partial<Record<RuneId, number>>;
  runeCopies: RuneCopiesMap;
  /** Fresh roll hits accumulated after reaching base maxLevel while The Enchant is active (or targetTotalHits progress). */
  enchantedHits: RuneEnchantHitsMap;
}

export interface RunePullResult {
  runeId: RuneId;
  amount: BigNum;
  isNew: boolean;
  leveledUp: boolean;
  newLevel: number;
  totalCopies: BigNum;
}

export function createInitialRuneCopies(): RuneCopiesMap {
  return {
    genesis: ZERO,
    cellular: ZERO,
    mutation: ZERO,
    symbiosis: ZERO,
    adaptation: ZERO,
    chromosome: ZERO,
    ascension: ZERO,
    primordial: ZERO,
    transcendence: ZERO,
    omnigenesis: ZERO,
    solstice: ZERO,
    aetheris: ZERO,
    luminara: ZERO,
    seraphim: ZERO,
    empyrean: ZERO,
    halcyon: ZERO,
    celestia: ZERO,
    eternity: ZERO,
    bloodspire: ZERO,
    hematarch: ZERO,
    scarlet_omen: ZERO,
    abyssal_clot: ZERO,
    crimson_sentient: ZERO,
    null_cipher: ZERO,
    void_redact: ZERO,
    black_eclipse: ZERO,
    ash_seraph: ZERO,
    dead_pulse: ZERO,
    classified_zero: ZERO,
  };
}

export function createInitialMytosisState(): MytosisState {
  return {
    multicells: ZERO,
    totalResets: 0,
    totalRolls: ZERO,
    automateRunes: false,
    autoRollEnabled: true,
    runeMasterLevel: 0,
    runeLotteryLevel: 0,
    runeForgerLevel: 0,
    autoScUpgradesUnlocked: false,
    autoScUpgradesEnabled: true,
    autoTreeUnlocked: false,
    autoTreeEnabled: true,
    enchantLevel: 0,
    absoluteCellsLevel: 0,
    treeOfHeavensUnlocked: false,
    absoluteEnchantLevel: 0,
    rollsBulkLevel: 0,
    infirmaryUnlocked: false,
    secretPityRolls: {},
    runeCopies: createInitialRuneCopies(),
    enchantedHits: {},
  };
}

/** Safe helper to coerce saved numbers or BigNums into a normalized BigNum copy count. */
export function toRuneCopiesBigNum(val: unknown): BigNum {
  if (typeof val === 'number') {
    if (!Number.isFinite(val) || val <= 0) return ZERO;
    return fromNumber(Math.floor(val));
  }
  if (val && typeof val === 'object') {
    const obj = val as { mantissa?: unknown; exponent?: unknown; layer?: unknown; hyper?: unknown };
    const m = Number(obj.mantissa);
    const e = Number(obj.exponent);
    const l = Number(obj.layer ?? 0);
    const h = Number(obj.hyper ?? 0);
    if (Number.isFinite(m) && Number.isFinite(e) && m > 0) {
      return normalizeBigNum(
        m,
        e,
        Number.isFinite(l) && l > 0 ? l : 0,
        Number.isFinite(h) && h >= 2 ? h : 0
      );
    }
  }
  return ZERO;
}

export interface RuneLevelProgress {
  level: number;
  copies: BigNum;
  copiesIntoLevel: BigNum;
  copiesForNext: BigNum;
  progress: number; // 0..1
  isMaxed: boolean;
  /** True when the rune has completed base levels and is unlocking Enchanted bonus levels via fresh rolls. */
  isEnchantZone?: boolean;
}

/**
 * Computes rune level & progress toward the next level.
 * Base levels (0..def.maxLevel) use lifetime copies (up to 1e969+).
 * Enchanted bonus levels (def.maxLevel+1..def.maxLevel+enchantLevel*100) strictly
 * require fresh roll hits earned after purchasing The Enchant.
 */
export function getRuneLevelProgress(
  def: RuneDefinition,
  rawCopies: BigNum | number,
  enchantLevel = 0,
  rawEnchantHits = 0,
  absoluteEnchantLevel = 0
): RuneLevelProgress {
  const safeEnchant = def.excludeFromEnchant
    ? 0
    : Math.max(0, Math.min(ENCHANT_MAX_LEVEL, Math.floor(enchantLevel)));
  const safeAbsEnchant =
    def.rarity === 'Sentiental'
      ? Math.max(0, Math.min(ABSOLUTE_ENCHANT_MAX_LEVEL, Math.floor(absoluteEnchantLevel)))
      : 0;
  const copies =
    typeof rawCopies === 'number'
      ? rawCopies <= 0
        ? ZERO
        : fromNumber(Math.floor(rawCopies))
      : rawCopies;

  if (copies.mantissa <= 0) {
    return {
      level: 0,
      copies: ZERO,
      copiesIntoLevel: ZERO,
      copiesForNext: ONE,
      progress: 0,
      isMaxed: false,
      isEnchantZone: false,
    };
  }

  // Hit-paced progression curve (Sentiental Lv 1..1000 + optional Absolute Enchant bonus levels,
  // and Secretency Lv 1..5000 completely unaffected by Enchant/Bulk/Luck).
  if (typeof def.targetTotalHits === 'number' && def.targetTotalHits > 0) {
    const total = def.targetTotalHits;
    const maxSteps = Math.max(1, def.maxLevel - 1);
    const hits = Math.max(0, Math.floor(Number.isFinite(rawEnchantHits) ? rawEnchantHits : 0));
    const curveExp = 1.35;
    if (hits >= total) {
      if (safeAbsEnchant > 0 && def.rarity === 'Sentiental') {
        const bonusProg = getSentientalBonusProgressFromHits(safeAbsEnchant, hits - total);
        return {
          level: def.maxLevel + bonusProg.bonusLevel,
          copies,
          copiesIntoLevel: fromNumber(bonusProg.hitsIntoLevel),
          copiesForNext: fromNumber(bonusProg.hitsForNext),
          progress: bonusProg.progress,
          isMaxed: bonusProg.isMaxed,
          isEnchantZone: !bonusProg.isMaxed,
        };
      }
      return {
        level: def.maxLevel,
        copies,
        copiesIntoLevel: fromNumber(total),
        copiesForNext: fromNumber(total),
        progress: 1,
        isMaxed: true,
        isEnchantZone: false,
      };
    }
    const level = Math.min(
      def.maxLevel - 1,
      1 + Math.floor(maxSteps * Math.pow(hits / total, 1 / curveExp))
    );
    const prevThreshold = Math.round(total * Math.pow((level - 1) / maxSteps, curveExp));
    const nextThreshold = Math.round(total * Math.pow(level / maxSteps, curveExp));
    const into = Math.max(0, hits - prevThreshold);
    const need = Math.max(1, nextThreshold - prevThreshold);
    return {
      level,
      copies,
      copiesIntoLevel: fromNumber(into),
      copiesForNext: fromNumber(need),
      progress: Math.max(0, Math.min(1, into / need)),
      isMaxed: false,
      isEnchantZone: false,
    };
  }

  const resolveBaseMaxed = (): RuneLevelProgress => {
    if (safeEnchant <= 0) {
      const baseMaxNeedLog =
        Math.log10(Math.max(1, def.reqBase)) +
        Math.max(0, def.maxLevel - 2) * getRuneReqGrowthLog10(def);
      const maxNeed = pow10BigNum(fromNumber(baseMaxNeedLog));
      return {
        level: def.maxLevel,
        copies,
        copiesIntoLevel: maxNeed,
        copiesForNext: maxNeed,
        progress: 1,
        isMaxed: true,
        isEnchantZone: false,
      };
    }
    const enProg = getEnchantedProgressFromHits(def, safeEnchant, rawEnchantHits);
    return {
      level: def.maxLevel + enProg.bonusLevel,
      copies,
      copiesIntoLevel: fromNumber(enProg.hitsIntoLevel),
      copiesForNext: fromNumber(enProg.hitsForNext),
      progress: enProg.progress,
      isMaxed: enProg.isMaxed,
      isEnchantZone: !enProg.isMaxed,
    };
  };

  // Exact fast path for the original 10 runes when copy counts fit comfortably in JS doubles
  if (!def.reqGrowthLog10 && !isLayeredBigNum(copies) && copies.exponent < 15) {
    const safeCopies = Math.max(0, Math.floor(copies.mantissa * Math.pow(10, copies.exponent)));
    if (safeCopies <= 0) {
      return {
        level: 0,
        copies: ZERO,
        copiesIntoLevel: ZERO,
        copiesForNext: ONE,
        progress: 0,
        isMaxed: false,
        isEnchantZone: false,
      };
    }

    let level = 1;
    let used = 1;
    let needed = def.reqBase;

    while (safeCopies - used >= needed && level < def.maxLevel) {
      used += needed;
      level += 1;
      needed = Math.max(2, Math.ceil(def.reqBase * Math.pow(def.reqGrowth, level - 1)));
    }

    if (level >= def.maxLevel) {
      return resolveBaseMaxed();
    }

    const into = safeCopies - used;
    return {
      level,
      copies,
      copiesIntoLevel: fromNumber(into),
      copiesForNext: fromNumber(needed),
      progress: Math.max(0, Math.min(1, into / needed)),
      isMaxed: false,
      isEnchantZone: false,
    };
  }

  // Log-space path for huge copy counts and hyper-scaling Divinity runes
  const logC = log10ToNumber(copies);
  const logBase = Math.log10(Math.max(1, def.reqBase));
  const logG = getRuneReqGrowthLog10(def);
  const gVal = Math.pow(10, Math.min(50, logG));
  const seriesOffset = logG > 3 ? 0 : Math.log10(gVal / (gVal - 1));
  const baseMaxStepLog = logBase + (def.maxLevel - 2) * logG + seriesOffset;

  if (!Number.isFinite(logC) || logC >= baseMaxStepLog - 1e-9) {
    return resolveBaseMaxed();
  }

  // At least 1 copy => Lv 1
  if (logC < logBase - 1e-9) {
    const nextNeed = fromNumber(def.reqBase);
    return {
      level: 1,
      copies,
      copiesIntoLevel: ZERO,
      copiesForNext: nextNeed,
      progress: 0,
      isMaxed: false,
      isEnchantZone: false,
    };
  }

  // Base level zone: 1 .. def.maxLevel - 1
  const approxLevel = Math.floor((logC - logBase - seriesOffset) / logG + 2 + 1e-9);
  const level = Math.max(1, Math.min(def.maxLevel - 1, approxLevel));
  const prevUsedLog =
    level >= 2 ? logBase + (level - 2) * logG + seriesOffset : 0;
  const needLog = logBase + (level - 1) * logG;
  const copiesForNext = pow10BigNum(fromNumber(needLog));
  const prevUsed = level >= 2 ? pow10BigNum(fromNumber(prevUsedLog)) : ONE;
  const copiesIntoLevel = subBigNum(copies, prevUsed);

  let progress = 0;
  if (copiesIntoLevel.mantissa > 0) {
    const ratioLog = log10ToNumber(copiesIntoLevel) - needLog;
    progress = ratioLog >= 0 ? 1 : Math.max(0, Math.min(1, Math.pow(10, ratioLog)));
  }

  return {
    level,
    copies,
    copiesIntoLevel,
    copiesForNext,
    progress,
    isMaxed: false,
    isEnchantZone: false,
  };
}

export interface SingleRuneBoosts {
  /** Additive multicell bonus as a limitless BigNum (e.g. 0.01 = +1%) */
  multicellAdd: BigNum;
  /** Multiplicative Single Cell boost (exact BigNum) */
  singleCellMult: BigNum;
  /** Multiplicative Chapter 1 boost (exact BigNum) */
  ch1Mult: BigNum;
}

/**
 * Exact Level 1 values match the Rune rarity table; higher levels scale
 * exponentially — gently for Common runes, explosively for Mythical/Divinity.
 */
export function getSingleRuneBoosts(
  def: RuneDefinition,
  level: number
): SingleRuneBoosts {
  if (level <= 0) {
    return {
      multicellAdd: ZERO,
      singleCellMult: ONE,
      ch1Mult: ONE,
    };
  }
  const delta = Math.max(0, level - 1);
  const mcBaseLog =
    typeof def.mcLog10L1 === 'number' && Number.isFinite(def.mcLog10L1)
      ? def.mcLog10L1
      : Math.log10(Math.max(1e-12, def.mcBonusL1));
  const mcLogBN =
    typeof def.mcSuperExp === 'number' && def.mcSuperExp > 1
      ? mulBigNum(
          fromNumber(mcBaseLog),
          powBigNum(fromNumber(def.mcSuperExp), delta)
        )
      : addBigNum(
          fromNumber(mcBaseLog),
          mulBigNum(fromNumber(delta), fromNumber(Math.log10(Math.max(1, def.mcExpPerLevel))))
        );

  const scLogL1 =
    typeof def.scLogLog10L1 === 'number' && Number.isFinite(def.scLogLog10L1)
      ? pow10BigNum(fromNumber(def.scLogLog10L1))
      : fromNumber(Math.log10(Math.max(1, def.scMultL1)));
  const scLogBN = mulBigNum(
    scLogL1,
    powBigNum(fromNumber(Math.max(1, def.scExpPerLevel)), delta)
  );

  const ch1LogL1 =
    typeof def.ch1LogLog10L1 === 'number' && Number.isFinite(def.ch1LogLog10L1)
      ? pow10BigNum(fromNumber(def.ch1LogLog10L1))
      : fromNumber(Math.log10(Math.max(1, def.ch1MultL1)));
  const ch1LogBN = mulBigNum(
    ch1LogL1,
    powBigNum(fromNumber(Math.max(1, def.ch1ExpPerLevel)), delta)
  );

  return {
    multicellAdd: pow10BigNum(mcLogBN),
    singleCellMult: pow10BigNum(scLogBN),
    ch1Mult: pow10BigNum(ch1LogBN),
  };
}

export interface TotalRuneBonuses {
  /** Total Multicell multiplier (1 + sum of additive rune bonuses) */
  multicellMult: BigNum;
  /** Total Single Cell multiplier (product of all owned rune SC boosts) */
  singleCellMult: BigNum;
  /** Total Chapter 1 multiplier (product of all owned rune Ch.1 boosts) */
  ch1Mult: BigNum;
  /** Exponent applied to Rune Bulk from Sentiental runes (1 = base) */
  bulkExp: number;
  /** Exponent applied to Rune Luck from Sentiental runes (1 = base) */
  luckExp: number;
  /** Strongest Knuth 3-arrow pentation Matter value granted by Sentiental runes */
  matterPentVal: BigNum;
  /** Count of distinct runes discovered */
  discoveredCount: number;
  /** Sum of all rune levels */
  totalLevels: number;
}

export function computeRuneBonuses(
  copiesMap: RuneCopiesMap,
  enchantLevel = 0,
  enchantedHitsMap?: RuneEnchantHitsMap,
  absoluteEnchantLevel = 0
): TotalRuneBonuses {
  let mcAddTotal = ONE;
  let singleCellMult = ONE;
  let ch1Mult = ONE;
  let bulkExp = 1;
  let luckExp = 1;
  let matterPentVal = ZERO;
  let discoveredCount = 0;
  let totalLevels = 0;

  for (const def of RUNE_DEFINITIONS) {
    const prog = getRuneLevelProgress(
      def,
      copiesMap[def.id] ?? ZERO,
      enchantLevel,
      enchantedHitsMap?.[def.id] ?? 0,
      absoluteEnchantLevel
    );
    if (prog.level <= 0) continue;
    discoveredCount += 1;
    totalLevels += prog.level;
    const b = getSingleRuneBoosts(def, prog.level);
    mcAddTotal = addBigNum(mcAddTotal, b.multicellAdd);
    singleCellMult = mulBigNum(singleCellMult, b.singleCellMult);
    ch1Mult = mulBigNum(ch1Mult, b.ch1Mult);
    if (def.bulkExpBonusPerLv) {
      bulkExp += def.bulkExpBonusPerLv * prog.level;
    }
    if (def.luckExpBonusPerLv) {
      luckExp += def.luckExpBonusPerLv * prog.level;
    }
    if (
      typeof def.matterPentBaseLog10 === 'number' &&
      typeof def.matterPentPerLvLog10 === 'number'
    ) {
      const argLog10 = def.matterPentBaseLog10 + def.matterPentPerLvLog10 * prog.level;
      const candidate = makeHyperBigNum(3, normalizeBigNum(1, argLog10, 0, 0), 1);
      if (cmpBigNum(candidate, matterPentVal) > 0) {
        matterPentVal = candidate;
      }
    }
  }

  return {
    multicellMult: mcAddTotal,
    singleCellMult,
    ch1Mult,
    bulkExp,
    luckExp,
    matterPentVal,
    discoveredCount,
    totalLevels,
  };
}

/** Log10 Single Cell threshold required for `count` base Multicells on reset. */
export function getMulticellReqLog10(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return MULTICELL_BASE_SC_EXP;
  return (
    MULTICELL_BASE_SC_EXP +
    MULTICELL_COST_STEP *
      ((Math.pow(MULTICELL_COST_GROWTH, count - 1) - 1) /
        (MULTICELL_COST_GROWTH - 1))
  );
}

/** Exact limitless BigNum Single Cell cost required for `count` base Multicells. */
export function getMulticellThresholdBigNum(count: BigNum | number): BigNum {
  const countBN = typeof count === 'number' ? fromNumber(count) : count;
  if (countBN.mantissa <= 0) return ZERO;
  if (cmpBigNum(countBN, ONE) <= 0) {
    return pow10BigNum(fromNumber(MULTICELL_BASE_SC_EXP));
  }
  // Exact fast path for modest counts
  if (!isLayeredBigNum(countBN) && countBN.exponent < 4) {
    const c = countBN.mantissa * Math.pow(10, countBN.exponent);
    const logVal = getMulticellReqLog10(c);
    if (Number.isFinite(logVal)) {
      return pow10BigNum(fromNumber(logVal));
    }
  }
  // Limitless hyper-log path (never overflows past 44,600 Multicells)
  const gBN = fromNumber(MULTICELL_COST_GROWTH);
  const factor = MULTICELL_COST_STEP / (MULTICELL_COST_GROWTH - 1);
  const powTerm = powBigNum(gBN, subBigNum(countBN, ONE));
  const excessLog = mulBigNum(subBigNum(powTerm, ONE), fromNumber(factor));
  const logScBN = addBigNum(fromNumber(MULTICELL_BASE_SC_EXP), excessLog);
  return pow10BigNum(logScBN);
}

/** Base Multicells earned from a Mytosis reset before multipliers (limitless BigNum). */
export function getBaseMulticellsOnReset(singleCells: BigNum): BigNum {
  if (singleCells.mantissa <= 0) return ZERO;
  if (isLayeredBigNum(singleCells)) {
    const logScBN = log10BigNum(singleCells);
    const logOfLog = log10BigNum(logScBN);
    const factor = MULTICELL_COST_STEP / (MULTICELL_COST_GROWTH - 1);
    const lnVal = subBigNum(
      mulBigNum(logOfLog, fromNumber(Math.LN10)),
      fromNumber(Math.log(factor))
    );
    const count = addBigNum(
      ONE,
      mulBigNum(lnVal, fromNumber(1 / Math.log(MULTICELL_COST_GROWTH)))
    );
    if (count.mantissa <= 0) return ONE;
    return !isLayeredBigNum(count) && count.exponent < 15
      ? fromNumber(
          Math.max(
            1,
            Math.floor(count.mantissa * Math.pow(10, count.exponent) + 1e-9)
          )
        )
      : count;
  }
  const logSc = singleCells.exponent + Math.log10(singleCells.mantissa);
  if (logSc < MULTICELL_BASE_SC_EXP - 1e-9) return ZERO;
  const excess = Math.max(0, logSc - MULTICELL_BASE_SC_EXP);
  const val =
    1 + (excess * (MULTICELL_COST_GROWTH - 1)) / MULTICELL_COST_STEP;
  return fromNumber(
    Math.max(
      1,
      Math.floor(1 + Math.log(val) / Math.log(MULTICELL_COST_GROWTH) + 1e-9)
    )
  );
}

/** Total Multicells awarded on Mytosis reset (includes Rune Multicell, Admin multiplier, and optional Evolution exponent). */
export function getMulticellsOnReset(
  singleCells: BigNum,
  runeBonuses: TotalRuneBonuses,
  adminMult: BigNum | number = 1,
  multicellExp = 1
): {
  baseGain: BigNum;
  totalGain: BigNum;
  nextThreshold: BigNum;
} {
  const baseGain = getBaseMulticellsOnReset(singleCells);
  if (baseGain.mantissa <= 0) {
    return {
      baseGain: ZERO,
      totalGain: ZERO,
      nextThreshold: getMulticellThresholdBigNum(ONE),
    };
  }
  const adminBN =
    typeof adminMult === 'number'
      ? fromNumber(Math.max(1, adminMult))
      : cmpBigNum(adminMult, ONE) > 0
        ? adminMult
        : ONE;
  const scaled = mulBigNum(
    mulBigNum(baseGain, runeBonuses.multicellMult),
    adminBN
  );
  const safeMulticellExp =
    Number.isFinite(multicellExp) && multicellExp > 1 ? multicellExp : 1;
  const powered =
    safeMulticellExp > 1 && cmpBigNum(scaled, ONE) > 0
      ? powBigNum(scaled, safeMulticellExp)
      : scaled;
  const totalGain =
    !isLayeredBigNum(powered) && powered.exponent < 12
      ? fromNumber(
          Math.max(1, Math.floor(powered.mantissa * Math.pow(10, powered.exponent)))
        )
      : powered;
  return {
    baseGain,
    totalGain,
    nextThreshold: getMulticellThresholdBigNum(addBigNum(baseGain, ONE)),
  };
}

function sampleGaussian(): number {
  const u1 = Math.max(1e-12, Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function samplePoisson(lambda: number): number {
  if (lambda <= 0) return 0;
  if (lambda > 25) {
    return Math.max(0, Math.round(lambda + sampleGaussian() * Math.sqrt(lambda)));
  }
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= Math.random();
  } while (p > L && k < 200);
  return k - 1;
}

/**
 * Rolls one rune using exact 1-in-X base chances scaled by `luck` (from rarest
 * to commonest, falling back to guaranteed Genesis 1/1).
 * The very first roll (`isFirstRoll`) always yields Genesis.
 */
export function rollRuneId(
  isFirstRoll: boolean,
  luck: BigNum | number = BASE_RUNE_LUCK,
  evolutionTier = 0
): RuneId {
  if (isFirstRoll) return 'genesis';
  const logLuck = Math.max(
    0,
    typeof luck === 'number' ? Math.log10(Math.max(1, luck)) : log10ToNumber(luck)
  );
  // Check rarer runes (> 1/1) first; pick evenly among all guaranteed 1/1 tiers
  // so no single 1/1 rune ever blocks or permanently starves any other rune.
  const guaranteed: RuneId[] = ['genesis'];
  for (let i = RUNE_DEFINITIONS.length - 1; i >= 1; i--) {
    const def = RUNE_DEFINITIONS[i];
    if ((def.unlockTier ?? 0) > evolutionTier) continue;
    if (def.unaffectedByBulkAndLuck) continue;
    const logP = Math.min(0, logLuck - getRuneChanceLog10(def));
    if (logP >= 0) {
      guaranteed.push(def.id);
    } else if (logP > -16 && Math.random() < Math.pow(10, logP)) {
      return def.id;
    }
  }
  return guaranteed[Math.floor(Math.random() * guaranteed.length)];
}

/**
 * O(1)-per-rune exact/statistical batch roller for arbitrarily massive Rune Bulk
 * (from 1 up to 1e969+ and beyond). Every single roll in `bulk` is accounted for.
 */
export function rollRuneBatch(
  isFirstRoll: boolean,
  bulk: BigNum,
  luck: BigNum,
  evolutionTier = 0
): Array<{ runeId: RuneId; count: BigNum }> {
  if (bulk.mantissa <= 0) return [];
  const logLuck = Math.max(0, log10ToNumber(luck));
  const logBulk = log10ToNumber(bulk);

  if (isFirstRoll && Number.isFinite(logBulk) && logBulk <= 1e-6) {
    return [{ runeId: 'genesis', count: ONE }];
  }

  const granted = new Map<RuneId, BigNum>();
  if (isFirstRoll) {
    granted.set('genesis', ONE);
  }

  const isSmallBatch =
    Number.isFinite(logBulk) && logBulk <= Math.log10(20) + 1e-9;
  const smallCount = isSmallBatch
    ? Math.max(1, Math.round(Math.pow(10, logBulk)))
    : 0;

  for (let i = 0; i < RUNE_DEFINITIONS.length; i++) {
    const def = RUNE_DEFINITIONS[i];
    if ((def.unlockTier ?? 0) > evolutionTier) continue;
    if (def.unaffectedByBulkAndLuck) continue;
    if (isFirstRoll && def.id === 'genesis' && isSmallBatch && smallCount === 1) {
      continue;
    }
    const effectiveBulk =
      isFirstRoll && def.id === 'genesis' ? subBigNum(bulk, ONE) : bulk;
    if (effectiveBulk.mantissa <= 0) continue;

    // Strictly clamp probability at 1 / 1 (100% max): odds never drop lower than 1 / 1.
    const logP = Math.min(0, logLuck - getRuneChanceLog10(def));

    // At 1 / 1 (100% chance): guaranteed drop of `effectiveBulk` copies every roll
    // without blocking or starving any other rune!
    if (logP >= 0) {
      granted.set(def.id, addBigNum(granted.get(def.id) ?? ZERO, effectiveBulk));
      continue;
    }

    if (isSmallBatch) {
      if (logP <= -16) continue;
      const p = Math.pow(10, logP);
      const trials =
        isFirstRoll && def.id === 'genesis' ? smallCount - 1 : smallCount;
      let hits = 0;
      for (let t = 0; t < trials; t++) {
        if (Math.random() < p) hits += 1;
      }
      if (hits > 0) {
        granted.set(
          def.id,
          addBigNum(granted.get(def.id) ?? ZERO, fromNumber(hits))
        );
      }
      continue;
    }

    const logRem = log10ToNumber(effectiveBulk);
    if (!Number.isFinite(logRem)) {
      const slice = mulBigNum(effectiveBulk, pow10BigNum(fromNumber(logP)));
      if (slice.mantissa > 0) {
        granted.set(def.id, addBigNum(granted.get(def.id) ?? ZERO, slice));
      }
      continue;
    }

    const logExpected = logRem + logP;
    if (logExpected > 12) {
      const slice = pow10BigNum(fromNumber(logExpected));
      const bounded = cmpBigNum(slice, effectiveBulk) >= 0 ? effectiveBulk : slice;
      granted.set(def.id, addBigNum(granted.get(def.id) ?? ZERO, bounded));
    } else if (logExpected > -14) {
      const expected = Math.pow(10, logExpected);
      const count =
        expected >= 25
          ? Math.max(
              0,
              Math.round(expected + sampleGaussian() * Math.sqrt(expected))
            )
          : samplePoisson(expected);
      if (count > 0) {
        const countBN = fromNumber(count);
        const bounded =
          cmpBigNum(countBN, effectiveBulk) >= 0 ? effectiveBulk : countBN;
        granted.set(def.id, addBigNum(granted.get(def.id) ?? ZERO, bounded));
      }
    }
  }

  const out: Array<{ runeId: RuneId; count: BigNum }> = [];
  for (const def of RUNE_DEFINITIONS) {
    const c = granted.get(def.id);
    if (c && c.mantissa > 0) out.push({ runeId: def.id, count: c });
  }
  return out;
}

export function formatChanceOneIn(
  def: RuneDefinition | number,
  luck: BigNum | number = 1,
  notation: NotationMode = 'static'
): string {
  const baseLog =
    typeof def === 'number'
      ? Math.log10(Math.max(1, def))
      : getRuneChanceLog10(def);
  const luckLog =
    typeof luck === 'number'
      ? Math.log10(Math.max(1, luck))
      : Math.max(0, log10ToNumber(luck));
  const effLog = Math.max(0, baseLog - luckLog);

  if (effLog <= 0.0001) return '1 / 1';
  if (effLog < 3) {
    const val = Math.pow(10, effLog);
    return `1 / ${Number(val.toFixed(val < 10 ? 1 : 0))}`;
  }
  if (effLog < 6) {
    return `1 / ${Math.round(Math.pow(10, effLog)).toLocaleString()}`;
  }
  if (effLog < 9) {
    const m = Math.pow(10, effLog - 6);
    return `1 / ${Number(m.toFixed(m < 10 ? 1 : 0))}M`;
  }
  if (effLog < 12) {
    const b = Math.pow(10, effLog - 9);
    return `1 / ${Number(b.toFixed(b < 10 ? 1 : 0))}B`;
  }
  return `1 / ${formatMatter(pow10BigNum(fromNumber(effLog)), notation)}`;
}

export function formatPercentBonus(
  addFrac: BigNum | number,
  notation: NotationMode = 'static'
): string {
  if (typeof addFrac === 'number') {
    const pct = addFrac * 100;
    if (pct >= 1_000_000) return `+${formatMatter(fromNumber(pct), notation)}%`;
    if (pct >= 1000) return `+${Math.round(pct).toLocaleString()}%`;
    if (pct >= 10) return `+${Number(pct.toFixed(1))}%`;
    return `+${Number(pct.toFixed(2))}%`;
  }
  if (addFrac.mantissa <= 0) return '+0%';
  const pct = mulBigNum(addFrac, fromNumber(100));
  const logPct = log10ToNumber(pct);
  if (Number.isFinite(logPct) && logPct < 6) {
    const raw = Math.pow(10, logPct);
    if (raw >= 1000) return `+${Math.round(raw).toLocaleString()}%`;
    if (raw >= 10) return `+${Number(raw.toFixed(1))}%`;
    return `+${Number(raw.toFixed(2))}%`;
  }
  return `+${formatMatter(pct, notation)}%`;
}
