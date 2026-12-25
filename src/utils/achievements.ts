import { type BigNum, gteBigNum, normalizeBigNum } from './bignum';
import {
  type ElectronResearchCompleted,
  type NeutronUpgradeLevels,
  type ProtonUpgradeLevels,
  type ReactorUpgradeLevels,
} from './deatomize';
import {
  type AtomUpgradeLevels,
  FASTER_MATTER_MAX_LEVEL,
  type SpecialUpgradeLevels,
  type UpgradeLevels,
} from './upgrades';

import {
  BASE_TREE_BRANCH_DEFINITIONS,
  CORE_TREE_BRANCH_IDS,
  INFIRMARY_TREE_BRANCH_DEFINITIONS,
  INFINITY_TREE_BRANCH_ID,
  SINGLE_CELL_UPGRADE_DEFINITIONS,
  type SingleCellUpgradeLevels,
  TREE_BRANCH_DEFINITIONS,
  type TreeOfLifeLevels,
  getEffectiveSingleCellUpgradeMaxLevel,
  getEffectiveTreeBranchMaxLevel,
} from './chapter2';
import { type HyperGrowthState } from './hyperGrowth';
import {
  ABSOLUTE_CELLS_MAX_LEVEL,
  ABSOLUTE_ENCHANT_LEVELS_PER_TIER,
  ABSOLUTE_ENCHANT_MAX_LEVEL,
  ENCHANT_LEVELS_PER_TIER,
  ENCHANT_MAX_LEVEL,
  ROLLS_BULK_MAX_LEVEL,
  type MytosisState,
  RUNE_DEFINITIONS,
  RUNE_FORGER_MAX_LEVEL,
  RUNE_UPGRADE_MAX_LEVEL,
  type RuneDefinition,
  getRuneLevelProgress,
} from './mytosis';

export type AchievementRewardType = 'matter' | 'atoms' | 'overall' | 'gametime';
export type AchievementTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export interface AchievementRewardBase {
  type: AchievementRewardType;
  percent: number;
}

export interface AchievementReward extends AchievementRewardBase {
  /** Second random boost granted on Tier 9+ achievements */
  secondary?: AchievementRewardBase;
  /** Fixed 3rd multiplicative Chapter 2 Single Cell boost (50%–125%) on Tier 9+ */
  ch2Percent?: number;
}

export interface AchievementEvalContext {
  matter: BigNum;
  upgrades: UpgradeLevels;
  atomUpgrades: AtomUpgradeLevels;
  specialUpgrades: SpecialUpgradeLevels;
  fasterLevel: number;
  gameTimeSeconds: number;
  totalClicks: number;
  totalAtomsCollected: number;
  protons: BigNum;
  neutrons: BigNum;
  electrons: BigNum;
  protonUpgrades: ProtonUpgradeLevels;
  neutronUpgrades: NeutronUpgradeLevels;
  electronCompleted: ElectronResearchCompleted;
  reactorUpgrades: ReactorUpgradeLevels;
  evolutionTier: number;
  singleCellOrganisms: BigNum;
  singleCellUpgrades: SingleCellUpgradeLevels;
  treeOfLife: TreeOfLifeLevels;
  mytosis: MytosisState;
  hyperGrowth: HyperGrowthState;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  tier: AchievementTier;
  isUnlocked: (ctx: AchievementEvalContext) => boolean;
}

export interface AchievementBonuses {
  matterMult: number;
  atomsMult: number;
  gameSpeedMult: number;
  ch2Mult: number;
  matterPercent: number;
  atomsPercent: number;
  gameSpeedPercent: number;
}

function getTreeBranchTotalLevels(tree: TreeOfLifeLevels): number {
  let total = 0;
  for (const def of TREE_BRANCH_DEFINITIONS) {
    total += tree.branches[def.id] ?? 0;
  }
  return total;
}

function areCoreTreeBranchesMaxed(tree: TreeOfLifeLevels): boolean {
  return CORE_TREE_BRANCH_IDS.every((id) => {
    const def = TREE_BRANCH_DEFINITIONS.find((b) => b.id === id);
    return def ? (tree.branches[id] ?? 0) >= def.maxLevel : false;
  });
}

function areAllTreeBranchesMaxed(tree: TreeOfLifeLevels): boolean {
  return BASE_TREE_BRANCH_DEFINITIONS.every(
    (def) => (tree.branches[def.id] ?? 0) >= def.maxLevel
  );
}

function getDiscoveredRuneCount(mytosis: MytosisState): number {
  let count = 0;
  for (const def of RUNE_DEFINITIONS) {
    if ((mytosis.runeCopies[def.id]?.mantissa ?? 0) > 0) count += 1;
  }
  return count;
}

function getTotalRuneLevels(mytosis: MytosisState): number {
  let total = 0;
  for (const def of RUNE_DEFINITIONS) {
    total += getRuneLevelProgress(
      def,
      mytosis.runeCopies[def.id],
      0,
      mytosis.enchantedHits?.[def.id] ?? 0
    ).level;
  }
  return total;
}

function getMaxSingleRuneLevel(mytosis: MytosisState): number {
  let best = 0;
  for (const def of RUNE_DEFINITIONS) {
    const lv = getRuneLevelProgress(
      def,
      mytosis.runeCopies[def.id],
      0,
      mytosis.enchantedHits?.[def.id] ?? 0,
      mytosis.absoluteEnchantLevel ?? 0
    ).level;
    if (lv > best) best = lv;
  }
  return best;
}

function getDivinityDiscoveredCount(mytosis: MytosisState): number {
  let count = 0;
  for (const def of RUNE_DEFINITIONS) {
    if (def.rarity === 'Divinity' && (mytosis.runeCopies[def.id]?.mantissa ?? 0) > 0) {
      count += 1;
    }
  }
  return count;
}

function areAllDivinityRunesMaxed(mytosis: MytosisState): boolean {
  return RUNE_DEFINITIONS.filter((d) => d.rarity === 'Divinity').every(
    (def) => getRuneLevelProgress(def, mytosis.runeCopies[def.id]).isMaxed
  );
}

function areAllRunesMaxed(mytosis: MytosisState): boolean {
  return RUNE_DEFINITIONS.filter((def) => !def.excludeFromEnchant).every(
    (def) => getRuneLevelProgress(def, mytosis.runeCopies[def.id], 0, 0).isMaxed
  );
}

/** Bonus enchanted levels earned on a single rune strictly above its base maxLevel. */
function getRuneEnchantBonusLevel(
  def: RuneDefinition,
  mytosis: MytosisState
): number {
  if (def.rarity === 'Secretency') return 0;
  if (def.rarity === 'Sentiental') {
    if ((mytosis.absoluteEnchantLevel ?? 0) <= 0) return 0;
  } else if (mytosis.enchantLevel <= 0) {
    return 0;
  }
  const prog = getRuneLevelProgress(
    def,
    mytosis.runeCopies[def.id],
    mytosis.enchantLevel,
    mytosis.enchantedHits?.[def.id] ?? 0,
    mytosis.absoluteEnchantLevel ?? 0
  );
  return Math.max(0, prog.level - def.maxLevel);
}

function getTotalEnchantBonusLevels(mytosis: MytosisState): number {
  if (mytosis.enchantLevel <= 0) return 0;
  let total = 0;
  for (const def of RUNE_DEFINITIONS) {
    if (def.excludeFromEnchant) continue;
    total += getRuneEnchantBonusLevel(def, mytosis);
  }
  return total;
}

function areAllRunesEnchantedMaxed(mytosis: MytosisState): boolean {
  if (mytosis.enchantLevel < ENCHANT_MAX_LEVEL) return false;
  return RUNE_DEFINITIONS.filter((def) => !def.excludeFromEnchant).every(
    (def) =>
      getRuneEnchantBonusLevel(def, mytosis) >=
      ENCHANT_MAX_LEVEL * ENCHANT_LEVELS_PER_TIER
  );
}

function areAllScUpgradesMaxedWithAbsolute(
  scUpgrades: SingleCellUpgradeLevels,
  absoluteCellsLevel: number
): boolean {
  if (absoluteCellsLevel < ABSOLUTE_CELLS_MAX_LEVEL) return false;
  return SINGLE_CELL_UPGRADE_DEFINITIONS.every(
    (def) =>
      (scUpgrades[def.id] ?? 0) >=
      getEffectiveSingleCellUpgradeMaxLevel(def, absoluteCellsLevel)
  );
}

function hasAnyOldTreeBranchBonus(
  tree: TreeOfLifeLevels,
  treeOfHeavensUnlocked: boolean
): boolean {
  if (!treeOfHeavensUnlocked) return false;
  return BASE_TREE_BRANCH_DEFINITIONS.some(
    (def) => (tree.branches[def.id] ?? 0) > def.maxLevel
  );
}

function areAllOldTreeBranchesBonusMaxed(
  tree: TreeOfLifeLevels,
  treeOfHeavensUnlocked: boolean
): boolean {
  if (!treeOfHeavensUnlocked) return false;
  return BASE_TREE_BRANCH_DEFINITIONS.every(
    (def) =>
      (tree.branches[def.id] ?? 0) >=
      getEffectiveTreeBranchMaxLevel(def, true)
  );
}

function areAll18TreeBranchesMaxed(
  tree: TreeOfLifeLevels,
  treeOfHeavensUnlocked: boolean
): boolean {
  if (!treeOfHeavensUnlocked) return false;
  return TREE_BRANCH_DEFINITIONS.filter(
    (def) => !def.isInfirmary && !def.isInfinity
  ).every(
    (def) =>
      (tree.branches[def.id] ?? 0) >=
      getEffectiveTreeBranchMaxLevel(def, true)
  );
}

export interface MaxCompletionInput {
  evolutionTier: number;
  singleCellUpgrades: SingleCellUpgradeLevels;
  treeOfLife: TreeOfLifeLevels;
  mytosis: MytosisState;
  hyperGrowth: HyperGrowthState;
}

function areAllSentientalMaxedWithAbsolute(mytosis: MytosisState): boolean {
  if ((mytosis.absoluteEnchantLevel ?? 0) < ABSOLUTE_ENCHANT_MAX_LEVEL) {
    return false;
  }
  const requiredBonus =
    ABSOLUTE_ENCHANT_MAX_LEVEL * ABSOLUTE_ENCHANT_LEVELS_PER_TIER;
  return RUNE_DEFINITIONS.filter((def) => def.rarity === 'Sentiental').every(
    (def) => getSentientalBonusLevel(def, mytosis) >= requiredBonus
  );
}

function areAllSecretencyRunesUnlocked(mytosis: MytosisState): boolean {
  return RUNE_DEFINITIONS.filter((def) => def.rarity === 'Secretency').every(
    (def) => (mytosis.runeCopies[def.id]?.mantissa ?? 0) > 0
  );
}

function areAllSecretencyRunesMaxed(mytosis: MytosisState): boolean {
  return RUNE_DEFINITIONS.filter((def) => def.rarity === 'Secretency').every(
    (def) =>
      getRuneLevelProgress(
        def,
        mytosis.runeCopies[def.id],
        0,
        mytosis.enchantedHits?.[def.id] ?? 0,
        0
      ).level >= def.maxLevel
  );
}

function areAllInfirmaryBranchesMaxed(
  tree: TreeOfLifeLevels,
  infirmaryUnlocked: boolean
): boolean {
  if (!infirmaryUnlocked) return false;
  return INFIRMARY_TREE_BRANCH_DEFINITIONS.every(
    (def) => (tree.branches[def.id] ?? 0) >= def.maxLevel
  );
}

/** True once every Evolution I–V system (Secretency unlock-only, HG Lv 1,500) is maxed so Hyper-Growth Lv 1,500 → 25,000+ can progress without soft-locking. */
export function isTier5HyperGrowthMaxed(ctx: MaxCompletionInput): boolean {
  return (
    ctx.evolutionTier >= 5 &&
    ctx.hyperGrowth.exponent >= 1500 &&
    ctx.hyperGrowth.tetration >= 1500 &&
    ctx.hyperGrowth.pentation >= 1500 &&
    ctx.treeOfLife.automateCh1 &&
    ctx.mytosis.treeOfHeavensUnlocked &&
    Boolean(ctx.mytosis.infirmaryUnlocked) &&
    ctx.mytosis.absoluteCellsLevel >= ABSOLUTE_CELLS_MAX_LEVEL &&
    areAllScUpgradesMaxedWithAbsolute(
      ctx.singleCellUpgrades,
      ctx.mytosis.absoluteCellsLevel
    ) &&
    areAll18TreeBranchesMaxed(
      ctx.treeOfLife,
      ctx.mytosis.treeOfHeavensUnlocked
    ) &&
    areAllInfirmaryBranchesMaxed(
      ctx.treeOfLife,
      Boolean(ctx.mytosis.infirmaryUnlocked)
    ) &&
    ctx.mytosis.automateRunes &&
    ctx.mytosis.autoScUpgradesUnlocked &&
    ctx.mytosis.autoTreeUnlocked &&
    ctx.mytosis.runeForgerLevel >= RUNE_FORGER_MAX_LEVEL &&
    ctx.mytosis.runeMasterLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    ctx.mytosis.runeLotteryLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    ctx.mytosis.enchantLevel >= ENCHANT_MAX_LEVEL &&
    (ctx.mytosis.absoluteEnchantLevel ?? 0) >= ABSOLUTE_ENCHANT_MAX_LEVEL &&
    (ctx.mytosis.rollsBulkLevel ?? 0) >= ROLLS_BULK_MAX_LEVEL &&
    areAllRunesMaxed(ctx.mytosis) &&
    areAllRunesEnchantedMaxed(ctx.mytosis) &&
    areAllSentientalMaxedWithAbsolute(ctx.mytosis) &&
    areAllSecretencyRunesUnlocked(ctx.mytosis) &&
    gteBigNum(ctx.mytosis.totalRolls, bn(1, 975))
  );
}

/** True once every system through Evolution Tier 6 (including HG Lv 25,000, ALL 6 Secretency runes maxed at Lv 5,000, and Roots of Infinity purchased) is conquered. */
export function isEverythingMaxed(ctx: MaxCompletionInput): boolean {
  return (
    ctx.evolutionTier >= 6 &&
    ctx.hyperGrowth.exponent >= 25_000 &&
    ctx.hyperGrowth.tetration >= 25_000 &&
    ctx.hyperGrowth.pentation >= 25_000 &&
    ctx.treeOfLife.automateCh1 &&
    ctx.mytosis.treeOfHeavensUnlocked &&
    Boolean(ctx.mytosis.infirmaryUnlocked) &&
    (ctx.treeOfLife.branches[INFINITY_TREE_BRANCH_ID] ?? 0) >= 1 &&
    ctx.mytosis.absoluteCellsLevel >= ABSOLUTE_CELLS_MAX_LEVEL &&
    areAllScUpgradesMaxedWithAbsolute(
      ctx.singleCellUpgrades,
      ctx.mytosis.absoluteCellsLevel
    ) &&
    areAll18TreeBranchesMaxed(
      ctx.treeOfLife,
      ctx.mytosis.treeOfHeavensUnlocked
    ) &&
    areAllInfirmaryBranchesMaxed(
      ctx.treeOfLife,
      Boolean(ctx.mytosis.infirmaryUnlocked)
    ) &&
    ctx.mytosis.automateRunes &&
    ctx.mytosis.autoScUpgradesUnlocked &&
    ctx.mytosis.autoTreeUnlocked &&
    ctx.mytosis.runeForgerLevel >= RUNE_FORGER_MAX_LEVEL &&
    ctx.mytosis.runeMasterLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    ctx.mytosis.runeLotteryLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    ctx.mytosis.enchantLevel >= ENCHANT_MAX_LEVEL &&
    (ctx.mytosis.absoluteEnchantLevel ?? 0) >= ABSOLUTE_ENCHANT_MAX_LEVEL &&
    (ctx.mytosis.rollsBulkLevel ?? 0) >= ROLLS_BULK_MAX_LEVEL &&
    areAllRunesMaxed(ctx.mytosis) &&
    areAllRunesEnchantedMaxed(ctx.mytosis) &&
    areAllSentientalMaxedWithAbsolute(ctx.mytosis) &&
    areAllSecretencyRunesMaxed(ctx.mytosis) &&
    gteBigNum(ctx.mytosis.totalRolls, bn(1, 975))
  );
}

/**
 * Showable across Evolution Tier 2, 3, 4, 5+ once the original Tier 2 core systems
 * (the tier that introduced the "the infinity awaits...." teaser) are maxed out.
 * Keeps the teaser visible on every subsequent Evolution tier while leaving
 * strict `isEverythingMaxed` untouched for the Tier 14 endgame achievement.
 */
export function isInfinityAwaitsUnlocked(ctx: MaxCompletionInput): boolean {
  if (ctx.evolutionTier < 2) return false;
  return (
    ctx.treeOfLife.automateCh1 &&
    ctx.mytosis.treeOfHeavensUnlocked &&
    ctx.mytosis.absoluteCellsLevel >= ABSOLUTE_CELLS_MAX_LEVEL &&
    areAllScUpgradesMaxedWithAbsolute(
      ctx.singleCellUpgrades,
      ctx.mytosis.absoluteCellsLevel
    ) &&
    areAll18TreeBranchesMaxed(
      ctx.treeOfLife,
      ctx.mytosis.treeOfHeavensUnlocked
    ) &&
    ctx.mytosis.automateRunes &&
    ctx.mytosis.autoScUpgradesUnlocked &&
    ctx.mytosis.autoTreeUnlocked &&
    ctx.mytosis.runeForgerLevel >= RUNE_FORGER_MAX_LEVEL &&
    ctx.mytosis.runeMasterLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    ctx.mytosis.runeLotteryLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    ctx.mytosis.enchantLevel >= ENCHANT_MAX_LEVEL &&
    areAllRunesMaxed(ctx.mytosis) &&
    areAllRunesEnchantedMaxed(ctx.mytosis) &&
    gteBigNum(ctx.mytosis.totalRolls, bn(1, 975))
  );
}

const ENCHANTED_RUNE_MILESTONES: ReadonlyArray<{
  bonus: number;
  prefix: string;
}> = [
  { bonus: 1, prefix: 'Awakened' },
  { bonus: 100, prefix: 'Sealed' },
  { bonus: 200, prefix: 'Tempered' },
  { bonus: 300, prefix: 'Refracted' },
  { bonus: 400, prefix: 'Ascended' },
  { bonus: 500, prefix: 'Max Enchanted' },
];

/** 145 Tier 12 Chapter 2 achievements for Enchanted rune level ups (18 classic + 5 Sentiental)x6 + 7 global. Secretency excluded. */
const TIER_12_ENCHANTED_RUNE_ACHIEVEMENTS: ReadonlyArray<AchievementDefinition> = [
  ...RUNE_DEFINITIONS.filter((def) => def.rarity !== 'Secretency').flatMap((def) =>
    ENCHANTED_RUNE_MILESTONES.map((ms) => ({
      id: `ch2_t12_en_${def.id}_${ms.bonus}`,
      title: `${ms.prefix} ${def.name}`,
      description: `Reach Enchanted +${ms.bonus} on the ${def.name} rune (Lv ${def.maxLevel + ms.bonus}).`,
      tier: 12 as const,
      isUnlocked: (ctx: AchievementEvalContext) =>
        getRuneEnchantBonusLevel(def, ctx.mytosis) >= ms.bonus,
    }))
  ),
  {
    id: 'ch2_t12_en_total_1',
    title: 'First Arcane Echo',
    description: 'Unlock 1 total bonus Enchanted rune level.',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 1,
  },
  {
    id: 'ch2_t12_en_total_250',
    title: 'Runic Overcharge',
    description: 'Reach 250 total bonus Enchanted rune levels across all runes.',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 250,
  },
  {
    id: 'ch2_t12_en_total_1000',
    title: 'Thousandfold Sigils',
    description: 'Reach 1,000 total bonus Enchanted rune levels across all runes.',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 1000,
  },
  {
    id: 'ch2_t12_en_total_2500',
    title: 'Prismatic Codex',
    description: 'Reach 2,500 total bonus Enchanted rune levels across all runes.',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 2500,
  },
  {
    id: 'ch2_t12_en_total_5000',
    title: 'Five Thousand Seals',
    description: 'Reach 5,000 total bonus Enchanted rune levels across all runes.',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 5000,
  },
  {
    id: 'ch2_t12_en_total_7500',
    title: 'Sovereign Pantheon',
    description: 'Reach 7,500 total bonus Enchanted rune levels across all runes.',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 7500,
  },
  {
    id: 'ch2_t12_en_total_9000',
    title: 'Nine Thousand Stars',
    description: 'Max every bonus Enchanted rune level across all 18 runes (9,000/9,000).',
    tier: 12,
    isUnlocked: (ctx) => getTotalEnchantBonusLevels(ctx.mytosis) >= 9000,
  },
];

const bn = (m: number, e: number): BigNum => normalizeBigNum(m, e);

export const ACHIEVEMENTS: ReadonlyArray<AchievementDefinition> = [
  // Tier 1: Start of the game (1 - 10)
  {
    id: 'click_1',
    title: 'First Spark',
    description: 'Click the +matter button 1 time.',
    tier: 1,
    isUnlocked: (ctx) => ctx.totalClicks >= 1,
  },
  {
    id: 'click_25',
    title: 'Kinetic Habit',
    description: 'Click the +matter button 25 times.',
    tier: 1,
    isUnlocked: (ctx) => ctx.totalClicks >= 25,
  },
  {
    id: 'gen_1',
    title: 'First Generator',
    description: 'Buy The Matter Generator Lv 1.',
    tier: 1,
    isUnlocked: (ctx) => ctx.upgrades.generator >= 1,
  },
  {
    id: 'matter_100',
    title: 'Humble Condensation',
    description: 'Hold at least 100 Matter.',
    tier: 1,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 2)),
  },
  {
    id: 'expo_1',
    title: 'Power Awakening',
    description: 'Buy The Expo Matter Lv 1.',
    tier: 1,
    isUnlocked: (ctx) => ctx.upgrades.expo >= 1,
  },
  {
    id: 'dup_1',
    title: 'Double Trouble',
    description: 'Buy The Matter Duplicator Lv 1.',
    tier: 1,
    isUnlocked: (ctx) => ctx.upgrades.duplicator >= 1,
  },
  {
    id: 'matter_10k',
    title: 'Kilo Scale',
    description: 'Hold at least 10k Matter.',
    tier: 1,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 4)),
  },
  {
    id: 'click_100',
    title: 'Particle Driver',
    description: 'Click the +matter button 100 times.',
    tier: 1,
    isUnlocked: (ctx) => ctx.totalClicks >= 100,
  },
  {
    id: 'matter_1m',
    title: 'Millionaire',
    description: 'Hold at least 1m Matter.',
    tier: 1,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 6)),
  },
  {
    id: 'matter_1b',
    title: 'Billionaire',
    description: 'Hold at least 1b Matter.',
    tier: 1,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 9)),
  },

  // Tier 2: Early-Mid progression (11 - 20)
  {
    id: 'matter_1t',
    title: 'Trillionaire',
    description: 'Hold at least 1T Matter.',
    tier: 2,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 12)),
  },
  {
    id: 'gen_25',
    title: 'Steady Stream',
    description: 'Reach The Matter Generator Lv 25.',
    tier: 2,
    isUnlocked: (ctx) => ctx.upgrades.generator >= 25,
  },
  {
    id: 'matter_1qa',
    title: 'Quadrillion Leap',
    description: 'Hold at least 1qa Matter.',
    tier: 2,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 15)),
  },
  {
    id: 'expo_25',
    title: 'Exponential Rise',
    description: 'Reach The Expo Matter Lv 25.',
    tier: 2,
    isUnlocked: (ctx) => ctx.upgrades.expo >= 25,
  },
  {
    id: 'dup_25',
    title: 'Cascading Doubler',
    description: 'Reach The Matter Duplicator Lv 25.',
    tier: 2,
    isUnlocked: (ctx) => ctx.upgrades.duplicator >= 25,
  },
  {
    id: 'matter_1e30',
    title: 'Cosmic Compression',
    description: 'Hold at least 1e30 Matter.',
    tier: 2,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 30)),
  },
  {
    id: 'gen_50',
    title: 'Industrial Core',
    description: 'Reach The Matter Generator Lv 50.',
    tier: 2,
    isUnlocked: (ctx) => ctx.upgrades.generator >= 50,
  },
  {
    id: 'click_250',
    title: 'Dedicated Clicker',
    description: 'Click the +matter button 250 times.',
    tier: 2,
    isUnlocked: (ctx) => ctx.totalClicks >= 250,
  },
  {
    id: 'matter_1e75',
    title: 'Galactic Reserve',
    description: 'Hold at least 1e75 Matter.',
    tier: 2,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 75)),
  },
  {
    id: 'gen_max',
    title: 'Generator Mastery',
    description: 'Max out The Matter Generator (Lv 75).',
    tier: 2,
    isUnlocked: (ctx) => ctx.upgrades.generator >= 75,
  },

  // Tier 3: Mid-Late Matterfication & Base Caps (21 - 31)
  {
    id: 'expo_50',
    title: 'Halfway Exponent',
    description: 'Reach The Expo Matter Lv 50.',
    tier: 3,
    isUnlocked: (ctx) => ctx.upgrades.expo >= 50,
  },
  {
    id: 'dup_75',
    title: 'Multiplier Cascade',
    description: 'Reach The Matter Duplicator Lv 75.',
    tier: 3,
    isUnlocked: (ctx) => ctx.upgrades.duplicator >= 75,
  },
  {
    id: 'matter_1e150',
    title: 'Matterfication Threshold',
    description: 'Hold at least 1e150 Matter.',
    tier: 3,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 150)),
  },
  {
    id: 'special_matterfication',
    title: 'Self-Sustaining',
    description: 'Unlock the matterfication.',
    tier: 3,
    isUnlocked: (ctx) => ctx.specialUpgrades.matterfication >= 1,
  },
  {
    id: 'dup_150',
    title: 'Quantum Doubling',
    description: 'Reach The Matter Duplicator Lv 150.',
    tier: 3,
    isUnlocked: (ctx) => ctx.upgrades.duplicator >= 150,
  },
  {
    id: 'matter_1e220',
    title: 'Deep Void Matter',
    description: 'Hold at least 1e220 Matter.',
    tier: 3,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 220)),
  },
  {
    id: 'expo_100',
    title: 'Century Exponent',
    description: 'Reach The Expo Matter Lv 100.',
    tier: 3,
    isUnlocked: (ctx) => ctx.upgrades.expo >= 100,
  },
  {
    id: 'dup_275',
    title: 'Original Limit',
    description: 'Reach The Matter Duplicator Lv 275.',
    tier: 3,
    isUnlocked: (ctx) => ctx.upgrades.duplicator >= 275,
  },
  {
    id: 'special_unmatterize',
    title: 'Unmatterized',
    description: 'Unlock THE UNMATTERIZE.',
    tier: 3,
    isUnlocked: (ctx) => ctx.specialUpgrades.unmatterize >= 1,
  },
  {
    id: 'faster_1',
    title: 'Overclocked',
    description: 'Buy matter get faster! Lv 1.',
    tier: 3,
    isUnlocked: (ctx) => ctx.fasterLevel >= 1,
  },
  {
    id: 'special_mystery',
    title: 'Into the Unknown',
    description: 'Unlock The ????????.',
    tier: 3,
    isUnlocked: (ctx) => ctx.specialUpgrades.mystery >= 1,
  },

  // Tier 4: Post-Unmatterize Acceleration & Caps (32 - 38)
  {
    id: 'matter_1e309',
    title: 'Beyond Uncentillion',
    description: 'Hold at least 1e309 Matter.',
    tier: 4,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 309)),
  },
  {
    id: 'faster_1000',
    title: 'Hyper Acceleration',
    description: 'Reach matter get faster! Lv 1,000.',
    tier: 4,
    isUnlocked: (ctx) => ctx.fasterLevel >= 1000,
  },
  {
    id: 'expo_175',
    title: 'Unmatterized Power',
    description: 'Reach The Expo Matter Lv 175.',
    tier: 4,
    isUnlocked: (ctx) => ctx.upgrades.expo >= 175,
  },
  {
    id: 'faster_5000',
    title: 'Temporal Surge',
    description: 'Reach matter get faster! Lv 5,000.',
    tier: 4,
    isUnlocked: (ctx) => ctx.fasterLevel >= 5000,
  },
  {
    id: 'expo_max',
    title: 'Expo Ascendant',
    description: 'Max out The Expo Matter (Lv 250).',
    tier: 4,
    isUnlocked: (ctx) => ctx.upgrades.expo >= 250,
  },
  {
    id: 'dup_max',
    title: 'Infinite Echo',
    description: 'Max out The Matter Duplicator (Lv 425).',
    tier: 4,
    isUnlocked: (ctx) => ctx.upgrades.duplicator >= 425,
  },
  {
    id: 'faster_max',
    title: 'Maximum Velocity',
    description: 'Max out matter get faster! (Lv 9,999).',
    tier: 4,
    isUnlocked: (ctx) => ctx.fasterLevel >= FASTER_MATTER_MAX_LEVEL,
  },

  // Tier 5: Atoms & Early De-Atomize (39 - 50)
  {
    id: 'atom_1',
    title: 'First Atom',
    description: 'Collect your first atom in the ???????? field.',
    tier: 5,
    isUnlocked: (ctx) => ctx.totalAtomsCollected >= 1,
  },
  {
    id: 'atom_100',
    title: 'Atomic Collector',
    description: 'Collect 100 total atoms.',
    tier: 5,
    isUnlocked: (ctx) => ctx.totalAtomsCollected >= 100,
  },
  {
    id: 'atomizer_max',
    title: 'Atomizer Master',
    description: 'Max out the atomizer (Lv 10).',
    tier: 5,
    isUnlocked: (ctx) => ctx.atomUpgrades.atomizer >= 10,
  },
  {
    id: 'atom_maker_max',
    title: 'Dark Particle Forge',
    description: 'Max out the atom maker (Lv 10).',
    tier: 5,
    isUnlocked: (ctx) => ctx.atomUpgrades.atomMaker >= 10,
  },
  {
    id: 'atom_1500',
    title: 'Quantum Harvester',
    description: 'Collect 1,500 total atoms.',
    tier: 5,
    isUnlocked: (ctx) => ctx.totalAtomsCollected >= 1500,
  },
  {
    id: 'ultimacy_10',
    title: 'Ultimacy Awakened',
    description: 'Reach the ultimacy atom Lv 10.',
    tier: 5,
    isUnlocked: (ctx) => ctx.atomUpgrades.ultimacyAtom >= 10,
  },
  {
    id: 'ultimacy_max',
    title: 'Heart of the Atom',
    description: 'Max out the ultimacy atom (Lv 25).',
    tier: 5,
    isUnlocked: (ctx) => ctx.atomUpgrades.ultimacyAtom >= 25,
  },
  {
    id: 'atom_passive_maker_1',
    title: 'Chromatic Genesis',
    description: 'Unlock ATOM MAKER (Lv 1) right after the ultimacy atom.',
    tier: 5,
    isUnlocked: (ctx) => ctx.atomUpgrades.atomPassiveMaker >= 1,
  },
  {
    id: 'deatomize_first',
    title: 'Split the Core',
    description: 'De-Atomize for Protons, Neutrons, and Electrons.',
    tier: 5,
    isUnlocked: (ctx) =>
      ctx.protons.mantissa > 0 &&
      ctx.neutrons.mantissa > 0 &&
      ctx.electrons.mantissa > 0,
  },
  {
    id: 'electron_auto_collect',
    title: 'Hands-Free Field',
    description: 'Complete the Auto-Collect Field research.',
    tier: 5,
    isUnlocked: (ctx) => ctx.electronCompleted.autoCollect,
  },
  {
    id: 'proton_up_first',
    title: 'Green Surge',
    description: 'Buy Proton Charge Lv 1.',
    tier: 5,
    isUnlocked: (ctx) => ctx.protonUpgrades.protonCharge >= 1,
  },
  {
    id: 'neutron_up_first',
    title: 'Crimson Pulse',
    description: 'Buy Neutron Pulse Lv 1.',
    tier: 5,
    isUnlocked: (ctx) => ctx.neutronUpgrades.neutronPulse >= 1,
  },

  // Tier 6: Sub-Atomic Mastery & Reactor Awakening (51 - 59)
  {
    id: 'electron_auto_all',
    title: 'Full Atom Automation',
    description: 'Complete all 4 atom upgrade auto-buy researches.',
    tier: 6,
    isUnlocked: (ctx) =>
      ctx.electronCompleted.autoAtomizer &&
      ctx.electronCompleted.autoMaker &&
      ctx.electronCompleted.autoUltimacy &&
      ctx.electronCompleted.autoPassiveMaker,
  },
  {
    id: 'proton_charge_max',
    title: 'Charged Singularity',
    description: 'Max out Proton Charge (Lv 15).',
    tier: 6,
    isUnlocked: (ctx) => ctx.protonUpgrades.protonCharge >= 15,
  },
  {
    id: 'neutron_pulse_max',
    title: 'Pulse Overload',
    description: 'Max out Neutron Pulse (Lv 10).',
    tier: 6,
    isUnlocked: (ctx) => ctx.neutronUpgrades.neutronPulse >= 10,
  },
  {
    id: 'protons_max_all',
    title: 'Master of Protons',
    description: 'Max out all 5 Proton Boost upgrades.',
    tier: 6,
    isUnlocked: (ctx) =>
      ctx.protonUpgrades.protonCharge >= 15 &&
      ctx.protonUpgrades.quarkDensity >= 15 &&
      ctx.protonUpgrades.nucleonBinding >= 15 &&
      ctx.protonUpgrades.baryonSurge >= 15 &&
      ctx.protonUpgrades.protonSingularity >= 15,
  },
  {
    id: 'neutrons_max_all',
    title: 'Master of Neutrons',
    description: 'Max out all 3 Neutron Speed upgrades.',
    tier: 6,
    isUnlocked: (ctx) =>
      ctx.neutronUpgrades.neutronPulse >= 10 &&
      ctx.neutronUpgrades.chainReaction >= 10 &&
      ctx.neutronUpgrades.fissionTempo >= 10,
  },
  {
    id: 'electron_base_all',
    title: 'Subatomic Lab',
    description: 'Complete all 8 base Electron researches.',
    tier: 6,
    isUnlocked: (ctx) =>
      ctx.electronCompleted.autoCollect &&
      ctx.electronCompleted.autoAtomizer &&
      ctx.electronCompleted.autoMaker &&
      ctx.electronCompleted.autoUltimacy &&
      ctx.electronCompleted.autoPassiveMaker &&
      ctx.electronCompleted.orbitalResonance &&
      ctx.electronCompleted.rapidSweep &&
      ctx.electronCompleted.electronOverdrive,
  },
  {
    id: 'matter_1e500',
    title: 'Reactor Ignition',
    description: 'Hold at least 1e500 Matter.',
    tier: 6,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 500)),
  },
  {
    id: 'matter_1e2000',
    title: 'Hypercore Output',
    description: 'Hold at least 1e2000 Matter.',
    tier: 6,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 2000)),
  },
  {
    id: 'pne_100no',
    title: 'Nonillion Threshold',
    description: 'Hold at least 100no Protons, Neutrons, or Electrons.',
    tier: 6,
    isUnlocked: (ctx) =>
      gteBigNum(ctx.protons, bn(1, 32)) ||
      gteBigNum(ctx.neutrons, bn(1, 32)) ||
      gteBigNum(ctx.electrons, bn(1, 32)),
  },

  // Tier 7: Reactor Gods & Advanced Research (60 - 70)
  {
    id: 'proton_god_1',
    title: 'Glitched Emerald',
    description: 'Ascend THE PROTON GOD to Lv 1.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.protonGod >= 1,
  },
  {
    id: 'neutron_god_1',
    title: 'Glitched Crimson',
    description: 'Ascend THE NEUTRON GOD to Lv 1.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.neutronGod >= 1,
  },
  {
    id: 'electron_god_1',
    title: 'Glitched Azure',
    description: 'Ascend THE ELECTRON GOD to Lv 1.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronGod >= 1,
  },
  {
    id: 'proton_enhancer_1',
    title: 'Emerald Amplifier',
    description: 'Buy THE PROTON ENHANCER in The Reactor.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.protonEnhancer >= 1,
  },
  {
    id: 'neutron_enhancer_1',
    title: 'Crimson Amplifier',
    description: 'Buy NEUTRON ENHANCER in The Reactor.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.neutronEnhancer >= 1,
  },
  {
    id: 'electron_enhancer_1',
    title: 'Azure Amplifier',
    description: 'Buy ELECTRON ENHANCER in The Reactor.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronEnhancer >= 1,
  },
  {
    id: 'matter_1e100k',
    title: 'Notation Breaker',
    description: 'Exceed 1e100k Matter.',
    tier: 7,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 100_000)),
  },
  {
    id: 'electron_god_5',
    title: 'Deep Lab Access',
    description: 'Reach THE ELECTRON GOD Lv 5.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronGod >= 5,
  },
  {
    id: 'electron_god_10',
    title: 'Research Architect',
    description: 'Reach THE ELECTRON GOD Lv 10 to unlock all 10 new researches.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronGod >= 10,
  },
  {
    id: 'electron_all_17',
    title: 'Grand Theorist',
    description: 'Complete all 18 Electron researches.',
    tier: 7,
    isUnlocked: (ctx) =>
      ctx.electronCompleted.autoCollect &&
      ctx.electronCompleted.autoAtomizer &&
      ctx.electronCompleted.autoMaker &&
      ctx.electronCompleted.autoUltimacy &&
      ctx.electronCompleted.autoPassiveMaker &&
      ctx.electronCompleted.orbitalResonance &&
      ctx.electronCompleted.rapidSweep &&
      ctx.electronCompleted.electronOverdrive &&
      ctx.electronCompleted.leptonLattice &&
      ctx.electronCompleted.mesonCatalyst &&
      ctx.electronCompleted.positronSurge &&
      ctx.electronCompleted.autoProtonBuy &&
      ctx.electronCompleted.autoNeutronBuy &&
      ctx.electronCompleted.bosonHarmonics &&
      ctx.electronCompleted.tachyonField &&
      ctx.electronCompleted.vacuumCondenser &&
      ctx.electronCompleted.hyperIonization &&
      ctx.electronCompleted.omegaSingularity,
  },
  {
    id: 'electron_god_25',
    title: 'Godlike Overclock',
    description: 'Reach THE ELECTRON GOD Lv 25.',
    tier: 7,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronGod >= 25,
  },

  // Tier 8: Pantheon Apex & Current Endgame (71 - 79)
  {
    id: 'proton_god_50',
    title: 'Emerald Ascension',
    description: 'Reach THE PROTON GOD Lv 50.',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.protonGod >= 50,
  },
  {
    id: 'neutron_god_50',
    title: 'Crimson Ascension',
    description: 'Reach THE NEUTRON GOD Lv 50.',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.neutronGod >= 50,
  },
  {
    id: 'electron_god_50',
    title: 'Azure Ascension',
    description: 'Reach THE ELECTRON GOD Lv 50.',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronGod >= 50,
  },
  {
    id: 'matter_1e500k',
    title: 'Halfway to the Million',
    description: 'Hold at least 1e500k Matter.',
    tier: 8,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 500_000)),
  },
  {
    id: 'proton_god_100',
    title: 'Absolute Proton',
    description: 'Max out THE PROTON GOD (Lv 100).',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.protonGod >= 100,
  },
  {
    id: 'neutron_god_100',
    title: 'Absolute Neutron',
    description: 'Max out THE NEUTRON GOD (Lv 100).',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.neutronGod >= 100,
  },
  {
    id: 'electron_god_100',
    title: 'Absolute Electron',
    description: 'Max out THE ELECTRON GOD (Lv 100).',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.electronGod >= 100,
  },
  {
    id: 'matter_1e1m',
    title: 'Megascale Matter',
    description: 'Hold at least 1e1M Matter.',
    tier: 8,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 1_000_000)),
  },
  {
    id: 'overheat_break_universe',
    title: 'Break the Universe',
    description:
      'Buy THE OVERHEAT to unlock the BREAK UNIVERSE button and complete the current endgame.',
    tier: 8,
    isUnlocked: (ctx) => ctx.reactorUpgrades.overheat >= 1,
  },

  // Tier 9: Chapter 2 — Evolution, Single Cell Organism & Tree of Life (80 - 104)
  {
    id: 'ch2_evolve_1',
    title: 'Primordial Awakening',
    description: 'Unlock Evolution Tier 1 in Chapter 2.',
    tier: 9,
    isUnlocked: (ctx) => ctx.evolutionTier >= 1,
  },
  {
    id: 'ch2_cell_1',
    title: 'First Lifeform',
    description: 'Hold at least 1 Single Cell Organism.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 0)),
  },
  {
    id: 'ch2_cell_1k',
    title: 'Microbial Colony',
    description: 'Hold at least 1k Single Cell Organisms.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 3)),
  },
  {
    id: 'ch2_cell_100k',
    title: 'Sentient Broth',
    description: 'Hold at least 100k Single Cell Organisms.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 5)),
  },
  {
    id: 'ch2_tree_auto_ch1',
    title: 'Roots of Automation',
    description:
      'Unlock "Automate everything in chapter 1" in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => ctx.treeOfLife.automateCh1,
  },
  {
    id: 'ch2_somany_10',
    title: 'Mitosis Spark',
    description: 'Reach so many cells Lv 10.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.soManyCells >= 10,
  },
  {
    id: 'ch2_happy_1',
    title: 'Joyful Membrane',
    description: 'Buy cells be happy :D Lv 1.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsBeHappy >= 1,
  },
  {
    id: 'ch2_household_1',
    title: 'First Terrarium',
    description: 'Buy cells household Lv 1.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsHousehold >= 1,
  },
  {
    id: 'ch2_cell_1e15',
    title: 'Quadrillion Culture',
    description: 'Hold at least 1e15 Single Cell Organisms.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 15)),
  },
  {
    id: 'ch2_somany_25',
    title: 'Petri Overload',
    description: 'Reach so many cells Lv 25.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.soManyCells >= 25,
  },
  {
    id: 'ch2_happy_3',
    title: 'Euphoric Bloom',
    description: 'Reach cells be happy :D Lv 3.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsBeHappy >= 3,
  },
  {
    id: 'ch2_cell_1e45',
    title: 'Bio-Ocean',
    description: 'Hold at least 1e45 Single Cell Organisms.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 45)),
  },
  {
    id: 'ch2_tree_branch_1',
    title: 'First Sprout',
    description: 'Upgrade any Tree of Life branch to Lv 1.',
    tier: 9,
    isUnlocked: (ctx) => getTreeBranchTotalLevels(ctx.treeOfLife) >= 1,
  },
  {
    id: 'ch2_somany_50',
    title: 'Half-Century Cells',
    description: 'Reach so many cells Lv 50.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.soManyCells >= 50,
  },
  {
    id: 'ch2_tree_total_100',
    title: 'Living Network',
    description: 'Reach 100 total levels across Tree of Life branches.',
    tier: 9,
    isUnlocked: (ctx) => getTreeBranchTotalLevels(ctx.treeOfLife) >= 100,
  },
  {
    id: 'ch2_household_10',
    title: 'Bustling Ecosystem',
    description: 'Reach cells household Lv 10.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsHousehold >= 10,
  },
  {
    id: 'ch2_cell_1e100',
    title: 'Googol Cells',
    description: 'Hold at least 1e100 Single Cell Organisms.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 100)),
  },
  {
    id: 'ch2_somany_75',
    title: 'Dense Biomass',
    description: 'Reach so many cells Lv 75.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.soManyCells >= 75,
  },
  {
    id: 'ch2_tree_total_250',
    title: 'World-Tree Canopy',
    description: 'Reach 250 total levels across Tree of Life branches.',
    tier: 9,
    isUnlocked: (ctx) => getTreeBranchTotalLevels(ctx.treeOfLife) >= 250,
  },
  {
    id: 'ch2_tree_max_all',
    title: 'Arborist Supreme',
    description: 'Max out the 5 core Tree of Life branches (315 total levels).',
    tier: 9,
    isUnlocked: (ctx) => areCoreTreeBranchesMaxed(ctx.treeOfLife),
  },
  {
    id: 'ch2_somany_100',
    title: 'Infinite Mitosis',
    description: 'Max out so many cells (Lv 100).',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.soManyCells >= 100,
  },
  {
    id: 'ch2_happy_8',
    title: 'Blissful Singularity',
    description: 'Reach cells be happy :D Lv 8.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsBeHappy >= 8,
  },
  {
    id: 'ch2_household_35',
    title: 'Biosphere Estate',
    description: 'Reach cells household Lv 35.',
    tier: 9,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsHousehold >= 35,
  },
  {
    id: 'ch2_cell_1e250',
    title: 'Galactic Biosphere',
    description: 'Hold at least 1e250 Single Cell Organisms.',
    tier: 9,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 250)),
  },
  {
    id: 'ch2_apex_cell',
    title: 'Apex Microbe',
    description:
      'Max out both cells be happy :D (Lv 13) and cells household (Lv 60).',
    tier: 9,
    isUnlocked: (ctx) =>
      ctx.singleCellUpgrades.cellsBeHappy >= 13 &&
      ctx.singleCellUpgrades.cellsHousehold >= 60,
  },

  // Tier 9: The 6 Insanely Hard Endgame Tree Branches (105 - 110)
  {
    id: 'ch2_endgame_dna_helix',
    title: 'Double-Helix Sovereign',
    description: 'Max out Genesis Double-Helix (Lv 21) in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.dnaHelix ?? 0) >= 21,
  },
  {
    id: 'ch2_endgame_ribosome',
    title: 'Citadel of Synthesis',
    description: 'Max out Ribosome Citadel (Lv 16) in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.ribosome ?? 0) >= 16,
  },
  {
    id: 'ch2_endgame_mitochondria',
    title: 'Powerhouse Overlord',
    description: 'Max out Mitochondrial Core (Lv 24) in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.mitochondria ?? 0) >= 24,
  },
  {
    id: 'ch2_endgame_neuron',
    title: 'Awakened Neural Web',
    description: 'Max out Proto-Neural Web (Lv 12) in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.neuron ?? 0) >= 12,
  },
  {
    id: 'ch2_endgame_extremophile',
    title: 'Survivor of the Void',
    description: 'Max out Void Extremophile (Lv 9) in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.extremophile ?? 0) >= 9,
  },
  {
    id: 'ch2_endgame_primordial_apex',
    title: 'Heart of the Biosphere',
    description: 'Max out Heart of the Biosphere (Lv 19) in the Tree of Life.',
    tier: 9,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.primordialApex ?? 0) >= 19,
  },

  // Tier 10: 50 Chapter 2 Expansion Achievements (111 - 160)
  // Evolution Tier 2 & Power Boosts
  {
    id: 'ch2_t10_evo_2',
    title: 'Ascendant Evolution',
    description: 'Unlock Evolution Tier 2 (1e415.5B Matter).',
    tier: 10,
    isUnlocked: (ctx) => ctx.evolutionTier >= 2,
  },
  {
    id: 'ch2_t10_ch1_power_matter',
    title: 'Hyper-Dimensional Matter',
    description: 'Hold at least 1e1T Matter using Tier 2 power.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.matter, bn(1, 1_000_000_000_000)),
  },
  {
    id: 'ch2_t10_cell_1e1000',
    title: 'Millennial Colony',
    description: 'Hold at least 1e1000 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 1000)),
  },
  {
    id: 'ch2_t10_cell_1e1883',
    title: 'Threshold of Division',
    description: 'Hold at least 1e1883 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 1883)),
  },

  // The 3 Final Crown Upgrade Trees (Tree of Life)
  {
    id: 'ch2_t10_cosmic_photo_1',
    title: 'First Starlight Leaf',
    description: 'Upgrade Cosmic Photosynthesis to Lv 1.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.cosmicPhotosynthesis ?? 0) >= 1,
  },
  {
    id: 'ch2_t10_cosmic_photo_7',
    title: 'Solar Canopy',
    description: 'Upgrade Cosmic Photosynthesis to Lv 7.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.cosmicPhotosynthesis ?? 0) >= 7,
  },
  {
    id: 'ch2_t10_cosmic_photo_max',
    title: 'Starlight Sovereign',
    description: 'Max out Cosmic Photosynthesis (Lv 14).',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.cosmicPhotosynthesis ?? 0) >= 14,
  },
  {
    id: 'ch2_t10_cell_sing_1',
    title: 'Event-Horizon Membrane',
    description: 'Upgrade Cellular Singularity to Lv 1.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.cellularSingularity ?? 0) >= 1,
  },
  {
    id: 'ch2_t10_cell_sing_11',
    title: 'Gravitational Nucleus',
    description: 'Upgrade Cellular Singularity to Lv 11.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.cellularSingularity ?? 0) >= 11,
  },
  {
    id: 'ch2_t10_cell_sing_max',
    title: 'Singularity Architect',
    description: 'Max out Cellular Singularity (Lv 22).',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.cellularSingularity ?? 0) >= 22,
  },
  {
    id: 'ch2_t10_genesis_omega_1',
    title: 'Dawn of Omega',
    description: 'Upgrade Omega Biosphere to Lv 1.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.genesisOmega ?? 0) >= 1,
  },
  {
    id: 'ch2_t10_genesis_omega_8',
    title: 'Omega Bloom',
    description: 'Upgrade Omega Biosphere to Lv 8.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.genesisOmega ?? 0) >= 8,
  },
  {
    id: 'ch2_t10_genesis_omega_max',
    title: 'Omega Biosphere Master',
    description: 'Max out Omega Biosphere (Lv 17).',
    tier: 10,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.genesisOmega ?? 0) >= 17,
  },

  // Full World Tree Mastery
  {
    id: 'ch2_t10_tree_total_450',
    title: 'Living Monolith',
    description: 'Reach 450 total levels across all 14 Tree of Life branches.',
    tier: 10,
    isUnlocked: (ctx) => getTreeBranchTotalLevels(ctx.treeOfLife) >= 450,
  },
  {
    id: 'ch2_t10_tree_max_all_14',
    title: 'Sovereign Arborist',
    description: 'Max out the Tree of Life root and all 14 branches.',
    tier: 10,
    isUnlocked: (ctx) =>
      ctx.treeOfLife.automateCh1 && areAllTreeBranchesMaxed(ctx.treeOfLife),
  },

  // Post-Tier-2 Single Cell Milestones
  {
    id: 'ch2_t10_cell_1e2000',
    title: 'Dual-Millennium Cells',
    description: 'Hold at least 1e2000 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 2000)),
  },
  {
    id: 'ch2_t10_cell_1e2500',
    title: 'Biosphere Titan',
    description: 'Hold at least 1e2500 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 2500)),
  },
  {
    id: 'ch2_t10_cell_1e3500',
    title: 'Hyper-Cellular Epoch',
    description: 'Hold at least 1e3500 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 3500)),
  },
  {
    id: 'ch2_t10_cell_1e5000',
    title: 'Five-Thousandth Power',
    description: 'Hold at least 1e5000 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 5000)),
  },
  {
    id: 'ch2_t10_cell_1e10000',
    title: 'Infinite Genesis Sea',
    description: 'Hold at least 1e10000 Single Cell Organisms.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.singleCellOrganisms, bn(1, 10000)),
  },

  // Mytosis Resets
  {
    id: 'ch2_t10_mytosis_1',
    title: 'First Division',
    description: 'Perform your first Mytosis reset.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.totalResets >= 1,
  },
  {
    id: 'ch2_t10_mytosis_5',
    title: 'Cellular Cycle',
    description: 'Perform 5 Mytosis resets.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.totalResets >= 5,
  },
  {
    id: 'ch2_t10_mytosis_15',
    title: 'Relentless Division',
    description: 'Perform 15 Mytosis resets.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.totalResets >= 15,
  },
  {
    id: 'ch2_t10_mytosis_40',
    title: 'Architect of Life',
    description: 'Perform 40 Mytosis resets.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.totalResets >= 40,
  },
  {
    id: 'ch2_t10_mytosis_100',
    title: 'Centurion of Mytosis',
    description: 'Perform 100 Mytosis resets.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.totalResets >= 100,
  },

  // Multicells Currency Milestones
  {
    id: 'ch2_t10_mc_10',
    title: 'Ten-Fold Colony',
    description: 'Hold at least 10 Multicells.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.multicells, bn(1, 1)),
  },
  {
    id: 'ch2_t10_mc_100',
    title: 'Century of Multicells',
    description: 'Hold at least 100 Multicells.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.multicells, bn(1, 2)),
  },
  {
    id: 'ch2_t10_mc_1k',
    title: 'Thousand-Cell Dynasty',
    description: 'Hold at least 1,000 Multicells.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.multicells, bn(1, 3)),
  },
  {
    id: 'ch2_t10_mc_10k',
    title: 'Myriad Multitude',
    description: 'Hold at least 10,000 Multicells.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.multicells, bn(1, 4)),
  },
  {
    id: 'ch2_t10_mc_100k',
    title: 'Ocean of Multicells',
    description: 'Hold at least 100,000 Multicells.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.multicells, bn(1, 5)),
  },

  // Rune of Cycle Rolls & Automation
  {
    id: 'ch2_t10_roll_1',
    title: 'Carved in Stone',
    description: 'Open your first rune in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 0)),
  },
  {
    id: 'ch2_t10_roll_25',
    title: 'Cycle Apprentice',
    description: 'Open 25 runes in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(2.5, 1)),
  },
  {
    id: 'ch2_t10_roll_100',
    title: 'Runic Scholar',
    description: 'Open 100 runes in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 2)),
  },
  {
    id: 'ch2_t10_automate_runes',
    title: 'Self-Carving Altar',
    description: 'Purchase Automate Runes (100 Multicells).',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.automateRunes,
  },
  {
    id: 'ch2_t10_roll_1000',
    title: 'Millennial Scribe',
    description: 'Open 1,000 runes in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 3)),
  },
  {
    id: 'ch2_t10_roll_9000',
    title: 'Eternal Cycle Keeper',
    description: 'Open 9,000 runes in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(9, 3)),
  },

  // Discovering Each of the 10 Runes
  {
    id: 'ch2_t10_rune_genesis',
    title: 'Alabaster Dawn',
    description: 'Discover the Genesis rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.genesis?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_cellular',
    title: 'Quartz Foundation',
    description: 'Discover the Cellular rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.cellular?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_mutation',
    title: 'Emerald Shift',
    description: 'Discover the Mutation rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.mutation?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_symbiosis',
    title: 'Lagoon Harmony',
    description: 'Discover the Symbiosis rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.symbiosis?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_adaptation',
    title: 'Sapphire Evolution',
    description: 'Discover the Adaptation rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.adaptation?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_chromosome',
    title: 'Amethyst Blueprint',
    description: 'Discover the Chromosome rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.chromosome?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_ascension',
    title: 'Golden Ascension',
    description: 'Discover the Ascension rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.ascension?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_primordial',
    title: 'Molten Primordial',
    description: 'Discover the Primordial rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.primordial?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_transcendence',
    title: 'Aurora Transcendence',
    description: 'Discover the Transcendence rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.transcendence?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_omnigenesis',
    title: 'Opal Omnigenesis',
    description: 'Discover the mythical Omnigenesis rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.omnigenesis?.mantissa ?? 0) > 0,
  },

  // Rune Codex Mastery & Leveling
  {
    id: 'ch2_t10_rune_discover_5',
    title: 'Half the Codex',
    description: 'Discover 5 distinct runes in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => getDiscoveredRuneCount(ctx.mytosis) >= 5,
  },
  {
    id: 'ch2_t10_rune_discover_10',
    title: 'Complete Runic Codex',
    description: 'Discover all 10 runes through Omnigenesis in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => getDiscoveredRuneCount(ctx.mytosis) >= 10,
  },
  {
    id: 'ch2_t10_rune_total_lv_25',
    title: 'Resonating Stones',
    description: 'Reach 25 total levels across all discovered runes.',
    tier: 10,
    isUnlocked: (ctx) => getTotalRuneLevels(ctx.mytosis) >= 25,
  },
  {
    id: 'ch2_t10_rune_any_lv_10',
    title: 'Master Carver',
    description: 'Level any single rune to Lv 10.',
    tier: 10,
    isUnlocked: (ctx) => getMaxSingleRuneLevel(ctx.mytosis) >= 10,
  },

  // 15 New Tier 10 Chapter 2 Achievements: Rune Master, Rune Lottery & Divinity
  {
    id: 'ch2_t10_rune_master_1',
    title: 'Diamond Initiate',
    description: 'Buy Lv 1 of The Rune Master.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeMasterLevel >= 1,
  },
  {
    id: 'ch2_t10_rune_master_100',
    title: 'Faceted Carver',
    description: 'Reach Lv 100 in The Rune Master.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeMasterLevel >= 100,
  },
  {
    id: 'ch2_t10_rune_master_1000',
    title: 'Prism Architect',
    description: 'Reach Lv 1,000 in The Rune Master.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeMasterLevel >= 1000,
  },
  {
    id: 'ch2_t10_rune_master_5000',
    title: 'Sovereign of Bulk',
    description: 'Reach Lv 5,000 in The Rune Master.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeMasterLevel >= 5000,
  },
  {
    id: 'ch2_t10_rune_master_7500',
    title: 'Diamond Ascendant',
    description: 'Reach Lv 7,500 in The Rune Master.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeMasterLevel >= 7500,
  },
  {
    id: 'ch2_t10_rune_lottery_1',
    title: 'Emerald Spark',
    description: 'Buy Lv 1 of The Rune Lottery.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeLotteryLevel >= 1,
  },
  {
    id: 'ch2_t10_rune_lottery_100',
    title: 'Weighted Odds',
    description: 'Reach Lv 100 in The Rune Lottery.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeLotteryLevel >= 100,
  },
  {
    id: 'ch2_t10_rune_lottery_1000',
    title: 'Lucky Sovereign',
    description: 'Reach Lv 1,000 in The Rune Lottery.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeLotteryLevel >= 1000,
  },
  {
    id: 'ch2_t10_rune_lottery_5000',
    title: 'Fate Bender',
    description: 'Reach Lv 5,000 in The Rune Lottery.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeLotteryLevel >= 5000,
  },
  {
    id: 'ch2_t10_rune_lottery_7500',
    title: 'Emerald Oracle',
    description: 'Reach Lv 7,500 in The Rune Lottery.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeLotteryLevel >= 7500,
  },
  {
    id: 'ch2_t10_rune_bulk_1e100',
    title: 'Googol Draws',
    description: 'Open 1e100 total rune rolls in the Rune of Cycle.',
    tier: 10,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 100)),
  },
  {
    id: 'ch2_t10_divinity_first',
    title: 'Touched by Divinity',
    description: 'Discover your first Divinity rune.',
    tier: 10,
    isUnlocked: (ctx) => getDivinityDiscoveredCount(ctx.mytosis) >= 1,
  },
  {
    id: 'ch2_t10_rune_solstice',
    title: 'Golden Solstice',
    description: 'Discover the Solstice Divinity rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.solstice?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_aetheris',
    title: 'Gilded Aetheris',
    description: 'Discover the Aetheris Divinity rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.aetheris?.mantissa ?? 0) > 0,
  },
  {
    id: 'ch2_t10_rune_luminara',
    title: 'Unblemished Luminara',
    description: 'Discover the Luminara Divinity rune.',
    tier: 10,
    isUnlocked: (ctx) => (ctx.mytosis.runeCopies.luminara?.mantissa ?? 0) > 0,
  },
  // 3 Tier 10 Chapter 2 Achievements: The Rune Forger
  {
    id: 'ch2_t10_rune_forger_1',
    title: 'Ember Ignited',
    description: 'Reach Lv 1 in The Rune Forger.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeForgerLevel >= 1,
  },
  {
    id: 'ch2_t10_rune_forger_10',
    title: 'White-Hot Anvil',
    description: 'Reach Lv 10 in The Rune Forger.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeForgerLevel >= 10,
  },
  {
    id: 'ch2_t10_rune_forger_25',
    title: 'Hundredth of a Second',
    description: 'Max out The Rune Forger (Lv 25, 0.01s/roll).',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.runeForgerLevel >= 25,
  },
  // 2 Tier 10 Chapter 2 Achievements: One-Time Automation Upgrades
  {
    id: 'ch2_t10_auto_sc_upgrades',
    title: 'Hands Off the Petri Dish',
    description: 'Unlock Singlecells no longer manual!',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.autoScUpgradesUnlocked,
  },
  {
    id: 'ch2_t10_autotree',
    title: 'Self-Growing Canopy',
    description: 'Unlock The Autotree.',
    tier: 10,
    isUnlocked: (ctx) => ctx.mytosis.autoTreeUnlocked,
  },

  // 5 New Tier 11 Chapter 2 Achievements: Divinity Mastery & Cap Upgrades
  {
    id: 'ch2_t11_divinity_all_8',
    title: 'Pantheon of Light',
    description: 'Discover all 8 Divinity runes (Solstice through Eternity).',
    tier: 11,
    isUnlocked: (ctx) => getDivinityDiscoveredCount(ctx.mytosis) >= 8,
  },
  {
    id: 'ch2_t11_rune_eternity_lv100',
    title: 'Light Without End',
    description: 'Max out the Eternity Divinity rune (Lv 100).',
    tier: 11,
    isUnlocked: (ctx) => {
      const def = RUNE_DEFINITIONS.find((d) => d.id === 'eternity');
      return def ? getRuneLevelProgress(def, ctx.mytosis.runeCopies.eternity).isMaxed : false;
    },
  },
  {
    id: 'ch2_t11_divinity_all_max',
    title: 'Absolute Divinity',
    description: 'Reach max level on all 8 Divinity runes.',
    tier: 11,
    isUnlocked: (ctx) => areAllDivinityRunesMaxed(ctx.mytosis),
  },
  {
    id: 'ch2_t11_rune_master_10000',
    title: 'Master of Ten Thousand',
    description: 'Max out The Rune Master (Lv 10,000).',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.runeMasterLevel >= 10000,
  },
  {
    id: 'ch2_t11_rune_lottery_10000',
    title: 'Lord of Infinite Odds',
    description: 'Max out The Rune Lottery (Lv 10,000).',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.runeLotteryLevel >= 10000,
  },
  // 8 Insanely Hard Tier 11 Chapter 2 Achievements: Total Runes of Cycle Opened
  {
    id: 'ch2_t11_rolls_1e500',
    title: 'Half-Millennium Epoch',
    description: 'Open 1e500 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 500)),
  },
  {
    id: 'ch2_t11_rolls_1e600',
    title: 'Six Hundred Zeroes',
    description: 'Open 1e600 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 600)),
  },
  {
    id: 'ch2_t11_rolls_1e700',
    title: 'Sevenfold Abyss',
    description: 'Open 1e700 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 700)),
  },
  {
    id: 'ch2_t11_rolls_1e800',
    title: 'Eighth Celestial Veil',
    description: 'Open 1e800 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 800)),
  },
  {
    id: 'ch2_t11_rolls_1e900',
    title: 'Nine-Hundredth Horizon',
    description: 'Open 1e900 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 900)),
  },
  {
    id: 'ch2_t11_rolls_1e950',
    title: 'Edge of the Kilopower',
    description: 'Open 1e950 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 950)),
  },
  {
    id: 'ch2_t11_rolls_1e972',
    title: 'Forged Eternity',
    description: 'Open 1e972 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 972)),
  },
  {
    id: 'ch2_t11_rolls_1e975',
    title: 'Unfathomable Archive',
    description: 'Open 1e975 total Runes of Cycle.',
    tier: 11,
    isUnlocked: (ctx) => gteBigNum(ctx.mytosis.totalRolls, bn(1, 975)),
  },

  // 25 New Tier 11 Chapter 2 Achievements: Mytosis Upgrades, Absolute Cells & The Tree of Heavens
  {
    id: 'ch2_t11_enchant_1',
    title: 'Arcane Seal',
    description: 'Purchase The Enchant Lv 1.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.enchantLevel >= 1,
  },
  {
    id: 'ch2_t11_enchant_2',
    title: 'Prismatic Seal',
    description: 'Purchase The Enchant Lv 2.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.enchantLevel >= 2,
  },
  {
    id: 'ch2_t11_enchant_3',
    title: 'Chromatic Fracture',
    description: 'Purchase The Enchant Lv 3.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.enchantLevel >= 3,
  },
  {
    id: 'ch2_t11_enchant_4',
    title: 'Amethyst Resonance',
    description: 'Purchase The Enchant Lv 4.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.enchantLevel >= 4,
  },
  {
    id: 'ch2_t11_enchant_5',
    title: 'Fifth Enchantment',
    description: 'Max out The Enchant (Lv 5, +500 cap on all 18 runes).',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.enchantLevel >= 5,
  },
  {
    id: 'ch2_t11_abs_cells_1',
    title: 'Cell Transcendence',
    description: 'Purchase Absolute Cells Lv 1.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.absoluteCellsLevel >= 1,
  },
  {
    id: 'ch2_t11_abs_cells_3',
    title: 'Triple Membrane',
    description: 'Reach Absolute Cells Lv 3.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.absoluteCellsLevel >= 3,
  },
  {
    id: 'ch2_t11_abs_cells_5',
    title: 'Nucleus Apex',
    description: 'Reach Absolute Cells Lv 5.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.absoluteCellsLevel >= 5,
  },
  {
    id: 'ch2_t11_abs_cells_8',
    title: 'Hyper-Mitotic',
    description: 'Reach Absolute Cells Lv 8.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.absoluteCellsLevel >= 8,
  },
  {
    id: 'ch2_t11_abs_cells_10',
    title: 'Absolute Organism',
    description: 'Max out Absolute Cells (Lv 10, +500 cap to all 3 SC upgrades).',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.absoluteCellsLevel >= 10,
  },
  {
    id: 'ch2_t11_sc_somany_600',
    title: 'Legion of Six Hundred',
    description: 'Max So many cells! at Lv 600.',
    tier: 11,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.soManyCells >= 600,
  },
  {
    id: 'ch2_t11_sc_happy_513',
    title: 'Euphoric Colony',
    description: 'Max Cells be happy! at Lv 513.',
    tier: 11,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsBeHappy >= 513,
  },
  {
    id: 'ch2_t11_sc_house_560',
    title: 'Infinite Mansion',
    description: 'Max Cells household at Lv 560.',
    tier: 11,
    isUnlocked: (ctx) => ctx.singleCellUpgrades.cellsHousehold >= 560,
  },
  {
    id: 'ch2_t11_tree_heavens',
    title: 'Skyward Canopy',
    description: 'Unlock The Tree of Heavens.',
    tier: 11,
    isUnlocked: (ctx) => ctx.mytosis.treeOfHeavensUnlocked,
  },
  {
    id: 'ch2_t11_heavenly_astral_14',
    title: 'Starlight Bud',
    description: 'Reach Astral Canopy Lv 14.',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.astralCanopy ?? 0) >= 14,
  },
  {
    id: 'ch2_t11_heavenly_astral_28',
    title: 'Astral Crown',
    description: 'Max Astral Canopy (Lv 28).',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.astralCanopy ?? 0) >= 28,
  },
  {
    id: 'ch2_t11_heavenly_empyrean_17',
    title: 'Golden Vein',
    description: 'Reach Empyrean Sap Lv 17.',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.empyreanSap ?? 0) >= 17,
  },
  {
    id: 'ch2_t11_heavenly_empyrean_34',
    title: 'Empyrean Flood',
    description: 'Max Empyrean Sap (Lv 34).',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.empyreanSap ?? 0) >= 34,
  },
  {
    id: 'ch2_t11_heavenly_celestial_20',
    title: 'Firmament Grip',
    description: 'Reach Celestial Root Lv 20.',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.celestialRoot ?? 0) >= 20,
  },
  {
    id: 'ch2_t11_heavenly_celestial_39',
    title: 'Celestial Anchor',
    description: 'Max Celestial Root (Lv 39).',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.celestialRoot ?? 0) >= 39,
  },
  {
    id: 'ch2_t11_heavenly_sovereign_20',
    title: 'Passive Harvest',
    description: 'Reach Sovereign Bloom Lv 20 (+20% passive MC/s).',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.sovereignBloom ?? 0) >= 20,
  },
  {
    id: 'ch2_t11_heavenly_sovereign_43',
    title: 'Sovereign Harvest',
    description: 'Max Sovereign Bloom (Lv 43, +43% passive MC/s).',
    tier: 11,
    isUnlocked: (ctx) => (ctx.treeOfLife.branches.sovereignBloom ?? 0) >= 43,
  },
  {
    id: 'ch2_t11_tree_old_bonus_any',
    title: 'Above the Old Canopy',
    description: 'Push any classic Tree of Life branch past its original max level.',
    tier: 11,
    isUnlocked: (ctx) =>
      hasAnyOldTreeBranchBonus(ctx.treeOfLife, ctx.mytosis.treeOfHeavensUnlocked),
  },
  {
    id: 'ch2_t11_tree_old_bonus_all',
    title: 'Fifty Rings Higher',
    description: 'Max all 14 classic Tree of Life branches with the +50 Heavenly bonus.',
    tier: 11,
    isUnlocked: (ctx) =>
      areAllOldTreeBranchesBonusMaxed(
        ctx.treeOfLife,
        ctx.mytosis.treeOfHeavensUnlocked
      ),
  },
  {
    id: 'ch2_t11_tree_all_18_max',
    title: 'World Tree Complete',
    description: 'Max every branch across the Tree of Life & Tree of Heavens (all 18 branches).',
    tier: 11,
    isUnlocked: (ctx) =>
      areAll18TreeBranchesMaxed(ctx.treeOfLife, ctx.mytosis.treeOfHeavensUnlocked),
  },

  // 115 Tier 12 Chapter 2 Achievements: Fresh Enchanted Rune Level Ups
  ...TIER_12_ENCHANTED_RUNE_ACHIEVEMENTS,

  // Tier 13 Chapter 2 Achievements: Evolution V, Absolute Enchant, Sentiental Enchanted, Rolls Bulk, The Infirmary, Secretency Runes & Post-T5 Hyper-Growth Levels
  // (Strictly ZERO achievements for Secretency enchanted levels.)
  ...buildTier13Achievements(),

  // Tier 14 Chapter 2 Achievement: Unlock the Infinity
  {
    id: 't14_unlock_the_infinity',
    title: 'unlock the infinity',
    description:
      'Break through the cracked Upgrade Tree of Life at Evolution Tier 6 and manually purchase Roots of Infinity.',
    tier: 14,
    isUnlocked: (ctx) =>
      (ctx.treeOfLife.branches[INFINITY_TREE_BRANCH_ID] ?? 0) >= 1,
  },

  // Tier 15: Transcendent Endgame Sovereign Achievement — Pure Prestige, NO Boosts
  // Brand-new ID intentionally re-locks this achievement for anyone who held the old Tier 14 version.
  {
    id: 'endgame_infinite_threshold_t15',
    title: 'Current Endgame Complete',
    description:
      'Conquer the broken threshold: Evolution Tier 6, Roots of Infinity purchased manually in the cracked Upgrade Tree of Life, all 3 Hyper-Growth Ascension upgrades at Lv 25k, ALL 6 Secretency runes fully maxed at Lv 5,000, The Enchant Lv 5 with all 18 classic runes maxed (+500 Enchanted each), The Absolute Enchant Lv 10 with all 5 Sentiental runes maxed at Lv 11,000, Rolls Bulk Lv 5, Absolute Cells Lv 10 with all 3 Single Cell upgrades maxed, The Tree of Heavens & The Infirmary... with every classic (+50), Heavenly, and Infirmary branch maxed, all automation unlocked, Forger Lv 25, Master & Lottery Lv 10,000, and 1e975 total Runes of Cycle.',
    tier: 15,
    isUnlocked: (ctx) => isEverythingMaxed(ctx),
  },
];

function getSentientalBonusLevel(
  def: RuneDefinition,
  mytosis: MytosisState
): number {
  if ((mytosis.absoluteEnchantLevel ?? 0) <= 0) return 0;
  const prog = getRuneLevelProgress(
    def,
    mytosis.runeCopies[def.id],
    mytosis.enchantLevel,
    mytosis.enchantedHits?.[def.id] ?? 0,
    mytosis.absoluteEnchantLevel ?? 0
  );
  return Math.max(0, prog.level - def.maxLevel);
}

function getSecretencyDiscoveredCount(mytosis: MytosisState): number {
  let count = 0;
  for (const def of RUNE_DEFINITIONS) {
    if (def.rarity !== 'Secretency') continue;
    if ((mytosis.runeCopies[def.id]?.mantissa ?? 0) > 0) count += 1;
  }
  return count;
}

function buildTier13Achievements(): AchievementDefinition[] {
  const list: AchievementDefinition[] = [];

  // 1) Evolution Tier 5 milestones (4)
  list.push(
    {
      id: 't14_hg_all_1500',
      title: 'Apex of Hyper-Growth',
      description: 'Reach Lv 1,500 on all three Hyper-Growth Ascension upgrades.',
      tier: 13,
      isUnlocked: (ctx) =>
        ctx.hyperGrowth.exponent >= 1500 &&
        ctx.hyperGrowth.tetration >= 1500 &&
        ctx.hyperGrowth.pentation >= 1500,
    },
    {
      id: 't14_evo_tier_5',
      title: 'Fifth Evolution',
      description: 'Evolve to Evolution Tier 5.',
      tier: 13,
      isUnlocked: (ctx) => ctx.evolutionTier >= 5,
    },
    {
      id: 't14_evo5_matter_10k',
      title: 'Pentation Beyond Measure',
      description: 'Reach 10↑↑↑1e10k Matter.',
      tier: 13,
      isUnlocked: (ctx) =>
        gteBigNum(ctx.matter, normalizeBigNum(1, 10_000, 0, 3)),
    },
    {
      id: 't14_evo5_sc_580',
      title: 'Infirmary Harvest',
      description: 'Reach 1e1e580 Single Cell Organisms.',
      tier: 13,
      isUnlocked: (ctx) =>
        gteBigNum(ctx.singleCellOrganisms, normalizeBigNum(1, 580, 1, 0)),
    }
  );

  // 2) The Absolute Enchant Lv 1..10 (10)
  for (let lv = 1; lv <= ABSOLUTE_ENCHANT_MAX_LEVEL; lv++) {
    list.push({
      id: `t14_abs_enchant_${lv}`,
      title: `Absolute Enchant ${lv}`,
      description: `Upgrade The Absolute Enchant to Lv ${lv} (+${(lv * ABSOLUTE_ENCHANT_LEVELS_PER_TIER).toLocaleString()} Sentiental max levels).`,
      tier: 13,
      isUnlocked: (ctx) => (ctx.mytosis.absoluteEnchantLevel ?? 0) >= lv,
    });
  }

  // 3) Sentiental Enchanted bonus levels: 5 runes x 5 thresholds = 25 + 2 group = (27)
  const sentDefs = RUNE_DEFINITIONS.filter((d) => d.rarity === 'Sentiental');
  const sentThresholds = [500, 1_000, 2_000, 5_000, 10_000] as const;
  for (const def of sentDefs) {
    for (const bonus of sentThresholds) {
      list.push({
        id: `t14_sent_${def.id}_ench_${bonus}`,
        title: `${def.name} +${bonus.toLocaleString()}`,
        description: `Reach +${bonus.toLocaleString()} Absolute Enchanted levels on ${def.name} (Lv ${(def.maxLevel + bonus).toLocaleString()}).`,
        tier: 13,
        isUnlocked: (ctx) => getSentientalBonusLevel(def, ctx.mytosis) >= bonus,
      });
    }
  }
  list.push(
    {
      id: 't14_sent_ench_total_10k',
      title: 'Crimson Chorus',
      description: 'Accumulate 10,000 total Absolute Enchanted levels across Sentiental runes.',
      tier: 13,
      isUnlocked: (ctx) =>
        sentDefs.reduce((s, d) => s + getSentientalBonusLevel(d, ctx.mytosis), 0) >=
        10_000,
    },
    {
      id: 't14_sent_ench_all_max',
      title: 'Absolute Bloodline',
      description: 'Max all 5 Sentiental runes at Lv 11,000 (+10,000 Absolute Enchanted each).',
      tier: 13,
      isUnlocked: (ctx) =>
        (ctx.mytosis.absoluteEnchantLevel ?? 0) >= ABSOLUTE_ENCHANT_MAX_LEVEL &&
        sentDefs.every(
          (d) =>
            getSentientalBonusLevel(d, ctx.mytosis) >=
            ABSOLUTE_ENCHANT_MAX_LEVEL * ABSOLUTE_ENCHANT_LEVELS_PER_TIER
        ),
    }
  );

  // 4) Rolls Bulk Lv 1..5 (5)
  for (let lv = 1; lv <= ROLLS_BULK_MAX_LEVEL; lv++) {
    list.push({
      id: `t14_rolls_bulk_${lv}`,
      title: `Rolls Bulk ${lv}`,
      description: `Upgrade Rolls Bulk to Lv ${lv} (^${lv} roll bulk on all non-secret runes).`,
      tier: 13,
      isUnlocked: (ctx) => (ctx.mytosis.rollsBulkLevel ?? 0) >= lv,
    });
  }

  // 5) The Infirmary... unlock (1)
  list.push({
    id: 't14_infirmary_unlock',
    title: 'Admitted to the Infirmary',
    description: 'Unlock The Infirmary... Mytosis upgrade.',
    tier: 13,
    isUnlocked: (ctx) => Boolean(ctx.mytosis.infirmaryUnlocked),
  });

  // 6) 10 Infirmary Tree of Life branches: half + max (20) + all-10-maxed (1) = (21)
  for (const branch of INFIRMARY_TREE_BRANCH_DEFINITIONS) {
    const half = Math.ceil(branch.maxLevel / 2);
    list.push(
      {
        id: `t14_inf_tree_${branch.id}_half`,
        title: `${branch.name} I`,
        description: `Reach Lv ${half} on ${branch.name} in The Infirmary.`,
        tier: 13,
        isUnlocked: (ctx) => (ctx.treeOfLife.branches[branch.id] ?? 0) >= half,
      },
      {
        id: `t14_inf_tree_${branch.id}_max`,
        title: `${branch.name} Mastered`,
        description: `Max ${branch.name} at Lv ${branch.maxLevel} in The Infirmary.`,
        tier: 13,
        isUnlocked: (ctx) =>
          (ctx.treeOfLife.branches[branch.id] ?? 0) >= branch.maxLevel,
      }
    );
  }
  list.push({
    id: 't14_inf_tree_all_max',
    title: 'Wards Discharged',
    description: 'Max all 10 Infirmary branches in the Upgrade Tree of Life.',
    tier: 13,
    isUnlocked: (ctx) =>
      Boolean(ctx.mytosis.infirmaryUnlocked) &&
      INFIRMARY_TREE_BRANCH_DEFINITIONS.every(
        (b) => (ctx.treeOfLife.branches[b.id] ?? 0) >= b.maxLevel
      ),
  });

  // 7) 6 Secretency runes: Lv 1, 100, 1000, 2500, 5000 (30) + 2 group = (32)
  // NOTE: Zero Secretency enchanted-level achievements — Secretency cannot be enchanted.
  const secretDefs = RUNE_DEFINITIONS.filter((d) => d.rarity === 'Secretency');
  const secretLevels = [1, 100, 1_000, 2_500, 5_000] as const;
  for (const def of secretDefs) {
    for (const lv of secretLevels) {
      list.push({
        id: `t14_secret_${def.id}_lv_${lv}`,
        title:
          lv === 1
            ? `Classified: ${def.name}`
            : `${def.name} Lv ${lv.toLocaleString()}`,
        description:
          lv === 1
            ? `Discover the Secretency rune ${def.name}.`
            : `Reach Lv ${lv.toLocaleString()} on Secretency rune ${def.name}.`,
        tier: 13,
        isUnlocked: (ctx) =>
          getRuneLevelProgress(
            def,
            ctx.mytosis.runeCopies[def.id],
            0,
            ctx.mytosis.enchantedHits?.[def.id] ?? 0
          ).level >= lv,
      });
    }
  }
  list.push(
    {
      id: 't14_secret_discover_3',
      title: 'Halfway Redacted',
      description: 'Discover 3 different Secretency runes.',
      tier: 13,
      isUnlocked: (ctx) => getSecretencyDiscoveredCount(ctx.mytosis) >= 3,
    },
    {
      id: 't14_secret_all_max',
      title: 'Total Blackout',
      description: 'Discover and max all 6 Secretency runes at Lv 5,000.',
      tier: 13,
      isUnlocked: (ctx) =>
        secretDefs.every(
          (d) =>
            getRuneLevelProgress(
              d,
              ctx.mytosis.runeCopies[d.id],
              0,
              ctx.mytosis.enchantedHits?.[d.id] ?? 0
            ).level >= d.maxLevel
        ),
    }
  );

  // 8) Post-Tier-5 Hyper-Growth Ascension levels: 3 upgrades x 5 thresholds (15) + 5 group = (20)
  const hgUpgrades: ReadonlyArray<{
    id: 'exponent' | 'tetration' | 'pentation';
    label: string;
  }> = [
    { id: 'exponent', label: 'Exponent Growth' },
    { id: 'tetration', label: 'Tetration Growth' },
    { id: 'pentation', label: 'Pentation Growth' },
  ];
  const hgMilestones: ReadonlyArray<{ lv: number; tag: string; wait: string }> = [
    { lv: 2_500, tag: '2,500', wait: '5m stage' },
    { lv: 5_000, tag: '5,000', wait: '10m stage' },
    { lv: 10_000, tag: '10k', wait: '20m stage' },
    { lv: 25_000, tag: '25k', wait: '30m stage' },
    { lv: 25_001, tag: '25.001k', wait: 'hours wall' },
  ];
  for (const upg of hgUpgrades) {
    for (const ms of hgMilestones) {
      list.push({
        id: `t13_hg_${upg.id}_${ms.lv}`,
        title: `${upg.label} Lv ${ms.tag}`,
        description: `Reach Lv ${ms.tag} on The ${upg.label} (${ms.wait}).`,
        tier: 13,
        isUnlocked: (ctx) => ctx.hyperGrowth[upg.id] >= ms.lv,
      });
    }
  }
  const hgGroupTitles: Record<number, string> = {
    2_500: 'Hyper-Surge Trio',
    5_000: 'Twin-Millennia Ascension',
    10_000: 'Ten-Thousand Resonance',
    25_000: 'Quarter-Hundred Zenith',
    25_001: 'Beyond the Hour Wall',
  };
  for (const ms of hgMilestones) {
    list.push({
      id: `t13_hg_all_${ms.lv}`,
      title: hgGroupTitles[ms.lv],
      description: `Reach Lv ${ms.tag} on all three Hyper-Growth Ascension upgrades.`,
      tier: 13,
      isUnlocked: (ctx) =>
        ctx.hyperGrowth.exponent >= ms.lv &&
        ctx.hyperGrowth.tetration >= ms.lv &&
        ctx.hyperGrowth.pentation >= ms.lv,
    });
  }

  return list;
}

const REWARD_TYPES: ReadonlyArray<AchievementRewardType> = [
  'matter',
  'atoms',
  'overall',
  'gametime',
];

const TIER_RANGES: Record<Exclude<AchievementTier, 14 | 15>, [number, number]> = {
  1: [0.4, 0.8],
  2: [0.6, 1.1],
  3: [0.9, 1.5],
  4: [1.2, 2.0],
  5: [1.5, 2.5],
  6: [1.8, 3.0],
  7: [2.2, 3.6],
  8: [2.6, 4.5],
  9: [6.5, 13.5],
  10: [12.0, 24.0],
  11: [18.0, 36.0],
  12: [26.0, 50.0],
  13: [36.0, 72.0],
};

function rollRewardBase(
  tier: Exclude<AchievementTier, 14 | 15>,
  excludeType?: AchievementRewardType
): AchievementRewardBase {
  const pool = excludeType
    ? REWARD_TYPES.filter((t) => t !== excludeType)
    : REWARD_TYPES;
  const type = pool[Math.floor(Math.random() * pool.length)];
  const [minP, maxP] = TIER_RANGES[tier];
  const raw = minP + Math.random() * (maxP - minP);
  const percent = Math.round(raw * 10) / 10;
  return { type, percent };
}

export function rollCh2BoostPercent(): number {
  return Math.round((50 + Math.random() * 75) * 10) / 10; // 50.0% to 125.0%
}

export function rollSingleReward(
  tier: Exclude<AchievementTier, 14 | 15>
): AchievementReward {
  const primary = rollRewardBase(tier);
  if (tier >= 9) {
    const secondary = rollRewardBase(tier, primary.type);
    const ch2Percent = rollCh2BoostPercent();
    return { ...primary, secondary, ch2Percent };
  }
  return primary;
}

export function rollSecondaryReward(
  tier: Exclude<AchievementTier, 14 | 15>,
  excludeType: AchievementRewardType
): AchievementRewardBase {
  return rollRewardBase(tier, excludeType);
}

export function rollRandomAchievementRewards(): Record<
  string,
  AchievementReward
> {
  const rolled: Record<string, AchievementReward> = {};
  for (const ach of ACHIEVEMENTS) {
    if (ach.tier === 14 || ach.tier === 15) continue; // Tier 14 Infinity unlock & Tier 15 Sovereign Endgame grant NO stat boosts
    rolled[ach.id] = rollSingleReward(ach.tier);
  }
  return rolled;
}

function formatRewardBase(reward: AchievementRewardBase): string {
  const pct = `+${reward.percent.toFixed(1)}%`;
  switch (reward.type) {
    case 'matter':
      return `${pct} Matter`;
    case 'atoms':
      return `${pct} Atoms`;
    case 'overall':
      return `${pct} Overall Stats`;
    case 'gametime':
      return `${pct} Game Time Speed`;
  }
}

export function formatAchievementReward(reward: AchievementReward): string {
  const parts: string[] = [formatRewardBase(reward)];
  if (reward.secondary) {
    parts.push(formatRewardBase(reward.secondary));
  }
  if (typeof reward.ch2Percent === 'number' && reward.ch2Percent > 0) {
    parts.push(`×${(1 + reward.ch2Percent / 100).toFixed(2)} Ch.2 Cells`);
  }
  return parts.join(' · ');
}

export function computeAchievementBonuses(
  unlockedIds: ReadonlyArray<string>,
  rewardsMap: Record<string, AchievementReward>,
  enabled: boolean
): AchievementBonuses {
  if (!enabled || unlockedIds.length === 0) {
    return {
      matterMult: 1,
      atomsMult: 1,
      gameSpeedMult: 1,
      ch2Mult: 1,
      matterPercent: 0,
      atomsPercent: 0,
      gameSpeedPercent: 0,
    };
  }

  let matterPercent = 0;
  let atomsPercent = 0;
  let gameSpeedPercent = 0;
  let ch2Mult = 1;

  const applyBase = (base: AchievementRewardBase) => {
    if (base.type === 'matter') {
      matterPercent += base.percent;
    } else if (base.type === 'atoms') {
      atomsPercent += base.percent;
    } else if (base.type === 'gametime') {
      gameSpeedPercent += base.percent;
    } else if (base.type === 'overall') {
      matterPercent += base.percent;
      atomsPercent += base.percent;
      gameSpeedPercent += base.percent;
    }
  };

  const noBoostIds = new Set(
    ACHIEVEMENTS.filter((a) => a.tier === 14 || a.tier === 15).map((a) => a.id)
  );

  for (const id of unlockedIds) {
    if (noBoostIds.has(id)) continue;
    const reward = rewardsMap[id];
    if (!reward) continue;
    applyBase(reward);
    if (reward.secondary) {
      applyBase(reward.secondary);
    }
    if (
      typeof reward.ch2Percent === 'number' &&
      Number.isFinite(reward.ch2Percent) &&
      reward.ch2Percent > 0
    ) {
      ch2Mult *= 1 + reward.ch2Percent / 100;
    }
  }

  return {
    matterMult: 1 + matterPercent / 100,
    atomsMult: 1 + atomsPercent / 100,
    gameSpeedMult: 1 + gameSpeedPercent / 100,
    ch2Mult,
    matterPercent,
    atomsPercent,
    gameSpeedPercent,
  };
}
