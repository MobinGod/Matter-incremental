/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Crown,
  Lock,
  Orbit,
  RotateCcw,
  ScrollText,
  Settings,
  Sprout,
  Sun,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import {
  type BigNum,
  ONE,
  ZERO,
  addBigNum,
  cmpBigNum,
  fromNumber,
  isLayeredBigNum,
  gteBigNum,
  mulBigNum,
  normalizeBigNum,
  powBigNum,
  subBigNum,
} from './utils/bignum';
import { AchievementsModal } from './components/AchievementsModal';
import { AtomFieldPanel } from './components/AtomFieldPanel';
import { AtomUpgradesSection } from './components/AtomUpgradesSection';
import { DeAtomizeSection } from './components/DeAtomizeSection';
import { UniverseBreakCutscene } from './components/UniverseBreakCutscene';
import { ChangelogScreen } from './components/ChangelogScreen';
import { TreeOfLifePanel } from './components/TreeOfLifePanel';
import { CellJarPanel } from './components/CellJarPanel';
import { EvolutionBurstAnimation } from './components/EvolutionBurstAnimation';
import { EvolutionTiersCard } from './components/EvolutionTiersCard';
import { InfinityAwaitsBanner } from './components/InfinityAwaitsBanner';
import { InfinityButton } from './components/InfinityButton';
import { InfinityCutscene } from './components/InfinityCutscene';
import {
  InfiniteSealsButton,
  InfiniteSealsScreen,
} from './components/InfiniteSealsScreen';
import { HyperGrowthPanel } from './components/HyperGrowthPanel';
import { MytosisPanel } from './components/MytosisPanel';
import { MytosisUpgradesPanel } from './components/MytosisUpgradesPanel';
import {
  HYPER_GROWTH_MAX_BANKED_SEC,
  HYPER_GROWTH_STORAGE_KEY,
  HYPER_GROWTH_TIER5_GATE_LEVEL,
  type HyperGrowthId,
  type HyperGrowthPrereqStatus,
  type HyperGrowthState,
  applyHyperGrowthToCh1,
  canChargeHyperGrowth,
  createInitialHyperGrowthState,
  getHyperGrowthBandInfo,
  getHyperGrowthBuyMax,
  getHyperGrowthLevelDurationSec,
  getHyperGrowthScCost,
  isHyperGrowthMilestoneMet,
  sanitizeHyperGrowthState,
} from './utils/hyperGrowth';
import {
  ABSOLUTE_CELLS_MAX_LEVEL,
  ABSOLUTE_ENCHANT_MAX_LEVEL,
  AUTOMATE_RUNES_COST,
  AUTO_SC_UPGRADES_COST,
  AUTO_TREE_COST,
  ENCHANT_MAX_LEVEL,
  INFIRMARY_COST,
  ROLLS_BULK_MAX_LEVEL,
  RUNE_DEFINITIONS,
  RUNE_DEFINITION_MAP,
  RUNE_FORGER_MAX_LEVEL,
  RUNE_UPGRADE_MAX_LEVEL,
  TREE_OF_HEAVENS_COST,
  type MytosisState,
  type RunePullResult,
  type RuneUpgradeId,
  type TotalRuneBonuses,
  computeRuneBonuses,
  createInitialMytosisState,
  createInitialRuneCopies,
  getAbsoluteCellsBuyMax,
  getAbsoluteCellsCost,
  getAbsoluteEnchantBuyMax,
  getAbsoluteEnchantCost,
  getEnchantBuyMax,
  getEnchantCost,
  getMulticellsOnReset,
  getRollsBulkBuyMax,
  getRollsBulkCost,
  getRollsBulkExponent,
  getRuneBulk,
  getRuneForgerBuyMax,
  getRuneForgerCost,
  getRuneLevelProgress,
  getRuneLuck,
  getRuneSpeed,
  getRuneUpgradeBuyMax,
  getRuneUpgradeCost,
  getSentientalTotalBonusHitsNeeded,
  getTotalEnchantedHitsNeeded,
  rollRuneBatch,
  toRuneCopiesBigNum,
} from './utils/mytosis';
import {
  EVOLUTION_TIERS,
  SINGLE_CELL_UPGRADE_DEFINITIONS,
  type SingleCellUpgradeId,
  type SingleCellUpgradeLevels,
  INFINITY_TREE_BRANCH_ID,
  TREE_BRANCH_DEFINITIONS,
  TREE_OF_LIFE_UPGRADES,
  type TreeBranchId,
  type TreeOfLifeBonuses,
  type TreeOfLifeLevels,
  type TreeOfLifeUpgradeId,
  applyEvolutionBoost,
  applyEvolutionCh1HyperBoost,
  computeTreeOfLifeBonuses,
  createInitialSingleCellUpgrades,
  createInitialTreeBranches,
  createInitialTreeOfLife,
  formatEtaSeconds,
  getBigNumLogProgress,
  getEffectiveSingleCellUpgradeMaxLevel,
  getEffectiveTreeBranchMaxLevel,
  getEvolutionTierExponents,
  getNextEvolutionTier,
  getSingleCellBaseRatePerSec,
  getSingleCellExponent,
  getSingleCellHouseholdMult,
  getSingleCellUpgradeBuyMax,
  getSingleCellUpgradeCost,
  getTreeBranchBuyMax,
  getTreeBranchCost,
} from './utils/chapter2';
import {
  ACHIEVEMENTS,
  type AchievementReward,
  computeAchievementBonuses,
  formatAchievementReward,
  isEverythingMaxed,
  isInfinityAwaitsUnlocked,
  isTier5HyperGrowthMaxed,
  rollCh2BoostPercent,
  rollRandomAchievementRewards,
  rollSecondaryReward,
  rollSingleReward,
} from './utils/achievements';
import {
  type ActiveElectronResearch,
  ELECTRON_RESEARCH_DEFINITIONS,
  type ElectronResearchCompleted,
  type ElectronResearchId,
  NEUTRON_UPGRADE_DEFINITIONS,
  type NeutronUpgradeId,
  type NeutronUpgradeLevels,
  PROTON_UPGRADE_DEFINITIONS,
  type ProtonUpgradeId,
  type ProtonUpgradeLevels,
  REACTOR_UPGRADE_DEFINITIONS,
  type ReactorUpgradeId,
  type ReactorUpgradeLevels,
  createInitialElectronCompleted,
  createInitialNeutronUpgrades,
  createInitialProtonUpgrades,
  createInitialReactorUpgrades,
  getDeAtomizeCurrencyGains,
  getElectronAtomMultiplier,
  getElectronAutoCollectIntervalSeconds,
  getElectronMatterMultiplier,
  getElectronResearchSpeedMultiplier,
  getElectronSpeedMultiplier,
  getElectronSpeedMultiplierBigNum,
  getNeutronSpeedMultiplier,
  getNeutronUpgradeCost,
  getProtonAtomMultiplier,
  getProtonUpgradeCost,
  getReactorBonuses,
  getReactorUpgradeCost,
} from './utils/deatomize';
import {
  GRAPHICS_PRESETS,
  GRAPHICS_PRESET_MAP,
  GRAPHICS_STORAGE_KEY,
  type GraphicsQuality,
  loadSavedGraphicsQuality,
} from './utils/graphics';
import {
  playGlassBreakingSound,
  preloadGlassBreakingSound,
  preloadInfinityAudio,
  startInfinityMusic,
  stopInfinityMusic,
} from './utils/sound';
import {
  formatMatter,
  type NotationMode,
  setUniverseGlitchActive,
} from './utils/notation';
import {
  SAVE_INTEGRITY_KEY,
  clampAntiCheatDeltaSeconds,
  sealProtectedKeys,
  verifyAdminCode,
  verifyAndSanitizeStorageOnBoot,
} from './utils/integrity';
import {
  ATOM_UPGRADE_DEFINITIONS,
  type AtomUpgradeId,
  type AtomUpgradeLevels,
  FASTER_MATTER_MAX_LEVEL,
  SPECIAL_UPGRADE_DEFINITIONS,
  type SpecialUpgradeId,
  type SpecialUpgradeLevels,
  UPGRADE_DEFINITIONS,
  type UpgradeId,
  type UpgradeLevels,
  computeFasterMatterBulkBuy,
  getAtomCap,
  getAtomGain,
  getAtomSpawnIntervalSeconds,
  getAtomUpgradeCost,
  getClickGain,
  getDuplicatorMultiplier,
  getFasterMatterCost,
  getFasterMatterMultiplier,
  getFasterMatterNextStep,
  getMatterPerSecond,
  getUpgradeCost,
  getUpgradeMaxLevel,
} from './utils/upgrades';

const MATTER_STORAGE_KEY = 'incremental_matter_count';
const NOTATION_STORAGE_KEY = 'incremental_notation_mode';
const UPGRADES_STORAGE_KEY = 'incremental_upgrade_levels';
const SPECIAL_UPGRADES_STORAGE_KEY = 'incremental_special_upgrades';
const FASTER_MATTER_STORAGE_KEY = 'incremental_faster_matter_level';
const AUTOBUY_STORAGE_KEY = 'incremental_autobuy_enabled';
const GAME_TIME_STORAGE_KEY = 'incremental_game_time_seconds';
const SAVE_CREATED_AT_STORAGE_KEY = 'incremental_save_created_at';
const ATOMS_STORAGE_KEY = 'incremental_atoms_count';
const ATOM_UPGRADES_STORAGE_KEY = 'incremental_atom_upgrades';
const PROTONS_STORAGE_KEY = 'incremental_protons_count';
const NEUTRONS_STORAGE_KEY = 'incremental_neutrons_count';
const ELECTRONS_STORAGE_KEY = 'incremental_electrons_count';
const PROTON_UPGRADES_STORAGE_KEY = 'incremental_proton_upgrades';
const NEUTRON_UPGRADES_STORAGE_KEY = 'incremental_neutron_upgrades';
const ELECTRON_COMPLETED_STORAGE_KEY = 'incremental_electron_completed';
const ACTIVE_RESEARCH_STORAGE_KEY = 'incremental_active_research';
const AUTO_COLLECT_ENABLED_STORAGE_KEY = 'incremental_auto_collect_enabled';
const ATOM_AUTOBUY_ENABLED_STORAGE_KEY = 'incremental_atom_autobuy_enabled';
const PN_AUTOBUY_ENABLED_STORAGE_KEY = 'incremental_pn_autobuy_enabled';
const REACTOR_UPGRADES_STORAGE_KEY = 'incremental_reactor_upgrades';
const TOTAL_CLICKS_STORAGE_KEY = 'incremental_total_clicks';
const TOTAL_ATOMS_COLLECTED_STORAGE_KEY = 'incremental_total_atoms_collected';
const UNLOCKED_ACHIEVEMENTS_STORAGE_KEY = 'incremental_unlocked_achievements';
const ACHIEVEMENT_REWARDS_STORAGE_KEY = 'incremental_achievement_rewards';
const ACHIEVEMENT_REWARDS_ENABLED_STORAGE_KEY =
  'incremental_achievement_rewards_enabled';
const UNIVERSE_BROKEN_STORAGE_KEY = 'incremental_universe_broken';
const UNIVERSE_GLITCH_FIXED_STORAGE_KEY = 'incremental_universe_glitch_fixed';
const CHAPTER_2_OPEN_STORAGE_KEY = 'incremental_chapter_2_open';
const EVOLUTION_TIER_STORAGE_KEY = 'incremental_evolution_tier';
const SINGLE_CELL_STORAGE_KEY = 'incremental_single_cell_organisms';
const SINGLE_CELL_UPGRADES_STORAGE_KEY = 'incremental_single_cell_upgrades';
const TREE_OF_LIFE_STORAGE_KEY = 'incremental_tree_of_life';
const MYTOSIS_STORAGE_KEY = 'incremental_mytosis';
const INFINITY_UNLOCKED_STORAGE_KEY = 'incremental_infinity_unlocked';
const INFINITIES_STORAGE_KEY = 'incremental_infinities';

const PROTECTED_STORAGE_KEYS: ReadonlyArray<string> = [
  MATTER_STORAGE_KEY,
  UPGRADES_STORAGE_KEY,
  SPECIAL_UPGRADES_STORAGE_KEY,
  FASTER_MATTER_STORAGE_KEY,
  GAME_TIME_STORAGE_KEY,
  SAVE_CREATED_AT_STORAGE_KEY,
  ATOMS_STORAGE_KEY,
  ATOM_UPGRADES_STORAGE_KEY,
  PROTONS_STORAGE_KEY,
  NEUTRONS_STORAGE_KEY,
  ELECTRONS_STORAGE_KEY,
  PROTON_UPGRADES_STORAGE_KEY,
  NEUTRON_UPGRADES_STORAGE_KEY,
  ELECTRON_COMPLETED_STORAGE_KEY,
  ACTIVE_RESEARCH_STORAGE_KEY,
  REACTOR_UPGRADES_STORAGE_KEY,
  TOTAL_CLICKS_STORAGE_KEY,
  TOTAL_ATOMS_COLLECTED_STORAGE_KEY,
  UNLOCKED_ACHIEVEMENTS_STORAGE_KEY,
  UNIVERSE_BROKEN_STORAGE_KEY,
  UNIVERSE_GLITCH_FIXED_STORAGE_KEY,
  EVOLUTION_TIER_STORAGE_KEY,
  SINGLE_CELL_STORAGE_KEY,
  SINGLE_CELL_UPGRADES_STORAGE_KEY,
  TREE_OF_LIFE_STORAGE_KEY,
  MYTOSIS_STORAGE_KEY,
  HYPER_GROWTH_STORAGE_KEY,
  INFINITY_UNLOCKED_STORAGE_KEY,
  INFINITIES_STORAGE_KEY,
];

// Validate and strip any manually tampered localStorage progression keys before state hydration.
if (typeof window !== 'undefined') {
  verifyAndSanitizeStorageOnBoot(PROTECTED_STORAGE_KEYS);
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface FloatingLabel {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  scale: number;
  text: string;
}

const NOTATION_OPTIONS: ReadonlyArray<{
  id: NotationMode;
  label: string;
  description: string;
}> = [
  {
    id: 'static',
    label: 'STATIC',
    description:
      'Uses standard notation up to 999Uce, switches to scientific, and abbreviates exponents past 1e99999 (1e100k, 1e1M, 1e10B).',
  },
  {
    id: 'standard',
    label: 'STANDARD',
    description: 'Uses standard notation no matter how large the number gets.',
  },
  {
    id: 'scientific',
    label: 'SCIENTIFIC',
    description:
      'Uses scientific notation (1e-1, 1e0, 1e1, 1e100, 1e1000) for all values.',
  },
];

function loadSavedBigNum(key: string): BigNum {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return ZERO;
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed === 'number' && Number.isFinite(parsed) && parsed >= 0) {
      return fromNumber(parsed);
    }
    if (
      parsed &&
      typeof parsed === 'object' &&
      'mantissa' in parsed &&
      'exponent' in parsed
    ) {
      const m = Number((parsed as { mantissa: unknown }).mantissa);
      const e = Number((parsed as { exponent: unknown }).exponent);
      const l = Number((parsed as { layer?: unknown }).layer ?? 0);
      const h = Number((parsed as { hyper?: unknown }).hyper ?? 0);
      if (Number.isFinite(m) && Number.isFinite(e) && m >= 0) {
        return normalizeBigNum(
          m,
          e,
          Number.isFinite(l) && l > 0 ? l : 0,
          Number.isFinite(h) && h >= 2 ? h : 0
        );
      }
    }
    return ZERO;
  } catch {
    return ZERO;
  }
}

function loadSavedProtonUpgrades(): ProtonUpgradeLevels {
  const fallback = createInitialProtonUpgrades();
  try {
    const raw = localStorage.getItem(PROTON_UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<ProtonUpgradeId, unknown>>;
    const result = { ...fallback };
    for (const def of PROTON_UPGRADE_DEFINITIONS) {
      const n = Number(parsed[def.id]);
      if (Number.isFinite(n) && n >= 0) {
        result[def.id] = Math.min(Math.floor(n), def.maxLevel);
      }
    }
    return result;
  } catch {
    return fallback;
  }
}

function loadSavedNeutronUpgrades(): NeutronUpgradeLevels {
  const fallback = createInitialNeutronUpgrades();
  try {
    const raw = localStorage.getItem(NEUTRON_UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<NeutronUpgradeId, unknown>>;
    const result = { ...fallback };
    for (const def of NEUTRON_UPGRADE_DEFINITIONS) {
      const n = Number(parsed[def.id]);
      if (Number.isFinite(n) && n >= 0) {
        result[def.id] = Math.min(Math.floor(n), def.maxLevel);
      }
    }
    return result;
  } catch {
    return fallback;
  }
}

function loadSavedElectronCompleted(): ElectronResearchCompleted {
  const fallback = createInitialElectronCompleted();
  try {
    const raw = localStorage.getItem(ELECTRON_COMPLETED_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<
      Record<ElectronResearchId, unknown>
    >;
    const result = { ...fallback };
    for (const def of ELECTRON_RESEARCH_DEFINITIONS) {
      result[def.id] = parsed[def.id] === true;
    }
    return result;
  } catch {
    return fallback;
  }
}

function loadSavedReactorUpgrades(): ReactorUpgradeLevels {
  const fallback = createInitialReactorUpgrades();
  try {
    const raw = localStorage.getItem(REACTOR_UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<ReactorUpgradeId, unknown>>;
    const result = { ...fallback };
    for (const def of REACTOR_UPGRADE_DEFINITIONS) {
      const n = Number(parsed[def.id]);
      if (Number.isFinite(n) && n >= 0) {
        result[def.id] = Math.min(Math.floor(n), def.maxLevel);
      }
    }
    return result;
  } catch {
    return fallback;
  }
}

function loadSavedActiveResearch(): ActiveElectronResearch | null {
  try {
    const raw = localStorage.getItem(ACTIVE_RESEARCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveElectronResearch>;
    if (!parsed || typeof parsed !== 'object') return null;
    const def = ELECTRON_RESEARCH_DEFINITIONS.find((r) => r.id === parsed.id);
    if (!def) return null;
    const remaining = Number(parsed.remainingSeconds);
    if (!Number.isFinite(remaining) || remaining < 0) return null;
    return {
      id: def.id,
      remainingSeconds: Math.min(remaining, def.durationSeconds),
    };
  } catch {
    return null;
  }
}

function loadSavedBoolean(key: string, defaultValue: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

function loadSavedNotation(): NotationMode {
  try {
    const raw = localStorage.getItem(NOTATION_STORAGE_KEY);
    if (raw === 'static' || raw === 'standard' || raw === 'scientific') {
      return raw;
    }
    return 'static';
  } catch {
    return 'static';
  }
}

function loadSavedSpecials(): SpecialUpgradeLevels {
  const fallback: SpecialUpgradeLevels = {
    matterfication: 0,
    unmatterize: 0,
    mystery: 0,
  };
  try {
    const raw = localStorage.getItem(SPECIAL_UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<SpecialUpgradeId, unknown>>;
    const clampOne = (val: unknown) => (Number(val) >= 1 ? 1 : 0);
    return {
      matterfication: clampOne(parsed.matterfication),
      unmatterize: clampOne(parsed.unmatterize),
      mystery: clampOne(parsed.mystery),
    };
  } catch {
    return fallback;
  }
}

const TIER_3_RELOCK_FLAG_KEY = 'incremental_evolution_t3_relock_v1';

function loadSavedEvolutionTier(): number {
  try {
    const alreadyRelocked = Boolean(localStorage.getItem(TIER_3_RELOCK_FLAG_KEY));
    if (!alreadyRelocked) {
      localStorage.setItem(TIER_3_RELOCK_FLAG_KEY, '1');
    }
    const raw = localStorage.getItem(EVOLUTION_TIER_STORAGE_KEY);
    if (!raw) return 0;
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n) || n < 0) return 0;
    let tier = Math.min(n, EVOLUTION_TIERS.length);
    // One-time re-lock back to Tier 2 so players can experience Tier 3 with the fixed full reset.
    if (!alreadyRelocked && tier >= 3) {
      tier = 2;
    }
    return tier;
  } catch {
    return 0;
  }
}

function loadSavedTreeOfLife(
  treeOfHeavensUnlocked = false,
  infinityUnlocked = false
): TreeOfLifeLevels {
  const fallback = createInitialTreeOfLife();
  if (infinityUnlocked) {
    fallback.branches[INFINITY_TREE_BRANCH_ID] = 1;
  }
  try {
    const raw = localStorage.getItem(TREE_OF_LIFE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<{
      automateCh1: boolean;
      branches: Partial<Record<TreeBranchId, number>>;
    }>;
    const branches = createInitialTreeBranches();
    if (parsed.branches && typeof parsed.branches === 'object') {
      for (const def of TREE_BRANCH_DEFINITIONS) {
        const val = Math.floor(Number(parsed.branches[def.id]));
        const maxLv = getEffectiveTreeBranchMaxLevel(def, treeOfHeavensUnlocked);
        branches[def.id] =
          Number.isFinite(val) && val > 0 ? Math.min(val, maxLv) : 0;
      }
    }
    if (infinityUnlocked) {
      branches[INFINITY_TREE_BRANCH_ID] = 1;
    }
    return {
      automateCh1: Boolean(parsed.automateCh1),
      branches,
    };
  } catch {
    return fallback;
  }
}

function loadSavedMytosis(): MytosisState {
  const fallback = createInitialMytosisState();
  try {
    const raw = localStorage.getItem(MYTOSIS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<{
      multicells: { mantissa?: unknown; exponent?: unknown };
      totalResets: unknown;
      totalRolls: unknown;
      automateRunes: unknown;
      autoRollEnabled: unknown;
      runeCopies: Partial<Record<string, unknown>>;
    }>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    let multicells = ZERO;
    if (parsed.multicells && typeof parsed.multicells === 'object') {
      const m = Number(parsed.multicells.mantissa);
      const e = Number(parsed.multicells.exponent);
      const l = Number((parsed.multicells as { layer?: unknown }).layer ?? 0);
      const h = Number((parsed.multicells as { hyper?: unknown }).hyper ?? 0);
      if (Number.isFinite(m) && Number.isFinite(e) && m > 0) {
        multicells = normalizeBigNum(
          m,
          e,
          Number.isFinite(l) && l > 0 ? l : 0,
          Number.isFinite(h) && h >= 2 ? h : 0
        );
      }
    }

    const totalResetsRaw = Math.floor(Number(parsed.totalResets));
    const totalRolls = toRuneCopiesBigNum(parsed.totalRolls);
    const masterRaw = Math.floor(
      Number((parsed as { runeMasterLevel?: unknown }).runeMasterLevel ?? 0)
    );
    const lotteryRaw = Math.floor(
      Number((parsed as { runeLotteryLevel?: unknown }).runeLotteryLevel ?? 0)
    );
    const forgerRaw = Math.floor(
      Number((parsed as { runeForgerLevel?: unknown }).runeForgerLevel ?? 0)
    );
    const enchantRaw = Math.floor(
      Number((parsed as { enchantLevel?: unknown }).enchantLevel ?? 0)
    );
    const absoluteCellsRaw = Math.floor(
      Number((parsed as { absoluteCellsLevel?: unknown }).absoluteCellsLevel ?? 0)
    );
    const treeOfHeavensUnlocked = Boolean(
      (parsed as { treeOfHeavensUnlocked?: unknown }).treeOfHeavensUnlocked
    );
    const absEnchantRaw = Math.floor(
      Number((parsed as { absoluteEnchantLevel?: unknown }).absoluteEnchantLevel ?? 0)
    );
    const safeAbsoluteEnchantLevel =
      Number.isFinite(absEnchantRaw) && absEnchantRaw > 0
        ? Math.min(ABSOLUTE_ENCHANT_MAX_LEVEL, absEnchantRaw)
        : 0;
    const rollsBulkRaw = Math.floor(
      Number((parsed as { rollsBulkLevel?: unknown }).rollsBulkLevel ?? 0)
    );
    const safeRollsBulkLevel =
      Number.isFinite(rollsBulkRaw) && rollsBulkRaw > 0
        ? Math.min(ROLLS_BULK_MAX_LEVEL, rollsBulkRaw)
        : 0;
    const infirmaryUnlocked = Boolean(
      (parsed as { infirmaryUnlocked?: unknown }).infirmaryUnlocked
    );
    const autoScUpgradesUnlocked = Boolean(
      (parsed as { autoScUpgradesUnlocked?: unknown }).autoScUpgradesUnlocked
    );
    const autoScUpgradesEnabledRaw = (
      parsed as { autoScUpgradesEnabled?: unknown }
    ).autoScUpgradesEnabled;
    const autoTreeUnlocked = Boolean(
      (parsed as { autoTreeUnlocked?: unknown }).autoTreeUnlocked
    );
    const autoTreeEnabledRaw = (parsed as { autoTreeEnabled?: unknown })
      .autoTreeEnabled;
    const safeEnchantLevel =
      Number.isFinite(enchantRaw) && enchantRaw > 0
        ? Math.min(ENCHANT_MAX_LEVEL, enchantRaw)
        : 0;
    const runeCopies = createInitialRuneCopies();
    if (parsed.runeCopies && typeof parsed.runeCopies === 'object') {
      for (const def of RUNE_DEFINITIONS) {
        runeCopies[def.id] = toRuneCopiesBigNum(parsed.runeCopies[def.id]);
      }
    }
    const enchantedHits: MytosisState['enchantedHits'] = {};
    const rawEnchantedHits = (parsed as { enchantedHits?: unknown }).enchantedHits;
    if (rawEnchantedHits && typeof rawEnchantedHits === 'object') {
      const hitsRecord = rawEnchantedHits as Record<string, unknown>;
      for (const def of RUNE_DEFINITIONS) {
        const rawVal = Math.floor(Number(hitsRecord[def.id] ?? 0));
        if (!Number.isFinite(rawVal) || rawVal <= 0) continue;
        if (typeof def.targetTotalHits === 'number' && def.targetTotalHits > 0) {
          const extraCap =
            def.rarity === 'Sentiental'
              ? getSentientalTotalBonusHitsNeeded(safeAbsoluteEnchantLevel)
              : 0;
          enchantedHits[def.id] = Math.min(def.targetTotalHits + extraCap, rawVal);
        } else if (!def.excludeFromEnchant && safeEnchantLevel > 0) {
          const cap = getTotalEnchantedHitsNeeded(def, safeEnchantLevel);
          if (cap > 0) {
            enchantedHits[def.id] = Math.min(cap, rawVal);
          }
        }
      }
    }
    const secretPityRolls: MytosisState['secretPityRolls'] = {};
    const rawSecretPity = (parsed as { secretPityRolls?: unknown }).secretPityRolls;
    if (rawSecretPity && typeof rawSecretPity === 'object') {
      const pityRecord = rawSecretPity as Record<string, unknown>;
      for (const def of RUNE_DEFINITIONS) {
        if (def.rarity !== 'Secretency') continue;
        const val = Math.floor(Number(pityRecord[def.id] ?? 0));
        if (Number.isFinite(val) && val > 0) {
          secretPityRolls[def.id] = Math.min(def.secretPityMax ?? val, val);
        }
      }
    }

    return {
      multicells,
      totalResets:
        Number.isFinite(totalResetsRaw) && totalResetsRaw > 0
          ? totalResetsRaw
          : 0,
      totalRolls,
      automateRunes: Boolean(parsed.automateRunes),
      autoRollEnabled:
        parsed.autoRollEnabled === undefined
          ? true
          : Boolean(parsed.autoRollEnabled),
      runeMasterLevel:
        Number.isFinite(masterRaw) && masterRaw > 0
          ? Math.min(RUNE_UPGRADE_MAX_LEVEL, masterRaw)
          : 0,
      runeLotteryLevel:
        Number.isFinite(lotteryRaw) && lotteryRaw > 0
          ? Math.min(RUNE_UPGRADE_MAX_LEVEL, lotteryRaw)
          : 0,
      runeForgerLevel:
        Number.isFinite(forgerRaw) && forgerRaw > 0
          ? Math.min(RUNE_FORGER_MAX_LEVEL, forgerRaw)
          : 0,
      enchantLevel: safeEnchantLevel,
      absoluteCellsLevel:
        Number.isFinite(absoluteCellsRaw) && absoluteCellsRaw > 0
          ? Math.min(ABSOLUTE_CELLS_MAX_LEVEL, absoluteCellsRaw)
          : 0,
      treeOfHeavensUnlocked,
      absoluteEnchantLevel: safeAbsoluteEnchantLevel,
      rollsBulkLevel: safeRollsBulkLevel,
      infirmaryUnlocked,
      autoScUpgradesUnlocked,
      autoScUpgradesEnabled:
        autoScUpgradesEnabledRaw === undefined
          ? true
          : Boolean(autoScUpgradesEnabledRaw),
      autoTreeUnlocked,
      autoTreeEnabled:
        autoTreeEnabledRaw === undefined ? true : Boolean(autoTreeEnabledRaw),
      runeCopies,
      enchantedHits,
      secretPityRolls,
    };
  } catch {
    return fallback;
  }
}

function loadSavedHyperGrowth(): HyperGrowthState {
  try {
    const raw = localStorage.getItem(HYPER_GROWTH_STORAGE_KEY);
    if (!raw) return createInitialHyperGrowthState();
    return sanitizeHyperGrowthState(JSON.parse(raw));
  } catch {
    return createInitialHyperGrowthState();
  }
}

function computeHyperGrowthPrereqs(
  tier: number,
  scUpgrades: SingleCellUpgradeLevels,
  tol: TreeOfLifeLevels,
  myt: MytosisState,
  hg: HyperGrowthState
): HyperGrowthPrereqStatus {
  // Evolution Tier 4+ permanently preserves unlocked Hyper-Growth Ascension access
  // even though Tier 2/3 runes, upgrades, and trees reset on Evolution.
  // Progression past Lv 1,500 requires Evolution Tier 5 and maxing everything.
  if (tier >= 4) {
    const tier5EverythingMaxed =
      tier >= 5 &&
      isTier5HyperGrowthMaxed({
        evolutionTier: tier,
        singleCellUpgrades: scUpgrades,
        treeOfLife: tol,
        mytosis: myt,
        hyperGrowth: hg,
      });
    return {
      nonDivinityEnchantMaxed: true,
      luminaraEnchantMaxed: true,
      everythingMaxed: true,
      tier5EverythingMaxed,
    };
  }
  const enchantMax = myt.enchantLevel >= ENCHANT_MAX_LEVEL;
  const allThroughOrderMaxed = (maxOrder: number) => {
    if (!enchantMax) return false;
    for (const def of RUNE_DEFINITIONS) {
      if (def.order > maxOrder) continue;
      const copies = toRuneCopiesBigNum(myt.runeCopies[def.id]);
      const hits = myt.enchantedHits[def.id] ?? 0;
      if (!getRuneLevelProgress(def, copies, myt.enchantLevel, hits).isMaxed) {
        return false;
      }
    }
    return true;
  };
  const allRunesEnchantMaxed = allThroughOrderMaxed(18);
  const allScMaxed = SINGLE_CELL_UPGRADE_DEFINITIONS.every(
    (def) =>
      scUpgrades[def.id] >=
      getEffectiveSingleCellUpgradeMaxLevel(def, myt.absoluteCellsLevel)
  );
  const allTreesMaxed =
    tol.automateCh1 &&
    myt.treeOfHeavensUnlocked &&
    TREE_BRANCH_DEFINITIONS.filter(
      (def) => !def.isInfirmary && !def.isInfinity
    ).every(
      (def) =>
        (tol.branches[def.id] ?? 0) >=
        getEffectiveTreeBranchMaxLevel(def, myt.treeOfHeavensUnlocked)
    );
  const allMytosisMaxed =
    myt.enchantLevel >= ENCHANT_MAX_LEVEL &&
    myt.absoluteCellsLevel >= ABSOLUTE_CELLS_MAX_LEVEL &&
    myt.runeForgerLevel >= RUNE_FORGER_MAX_LEVEL &&
    myt.runeMasterLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    myt.runeLotteryLevel >= RUNE_UPGRADE_MAX_LEVEL &&
    myt.treeOfHeavensUnlocked;

  return {
    nonDivinityEnchantMaxed: allThroughOrderMaxed(10),
    luminaraEnchantMaxed: allThroughOrderMaxed(13),
    everythingMaxed:
      tier >= 3 &&
      allRunesEnchantMaxed &&
      allScMaxed &&
      allTreesMaxed &&
      allMytosisMaxed,
    tier5EverythingMaxed: false,
  };
}

function loadSavedSingleCellUpgrades(
  absoluteCellsLevel = 0
): SingleCellUpgradeLevels {
  const fallback = createInitialSingleCellUpgrades();
  try {
    const raw = localStorage.getItem(SINGLE_CELL_UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SingleCellUpgradeLevels>;
    const clamp = (val: unknown, max: number) => {
      const n = Math.floor(Number(val));
      if (!Number.isFinite(n) || n < 0) return 0;
      return Math.min(n, max);
    };
    const next = { ...fallback };
    for (const def of SINGLE_CELL_UPGRADE_DEFINITIONS) {
      next[def.id] = clamp(
        parsed[def.id],
        getEffectiveSingleCellUpgradeMaxLevel(def, absoluteCellsLevel)
      );
    }
    return next;
  } catch {
    return fallback;
  }
}

function loadSavedUpgrades(unmatterizeUnlocked: boolean): UpgradeLevels {
  const fallback: UpgradeLevels = { expo: 0, generator: 0, duplicator: 0 };
  try {
    const raw = localStorage.getItem(UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<UpgradeId, unknown>>;
    const clampLevel = (val: unknown, max: number) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : 0;
    };
    return {
      expo: clampLevel(parsed.expo, getUpgradeMaxLevel('expo', unmatterizeUnlocked)),
      generator: clampLevel(
        parsed.generator,
        getUpgradeMaxLevel('generator', unmatterizeUnlocked)
      ),
      duplicator: clampLevel(
        parsed.duplicator,
        getUpgradeMaxLevel('duplicator', unmatterizeUnlocked)
      ),
    };
  } catch {
    return fallback;
  }
}

function loadSavedAtomUpgrades(): AtomUpgradeLevels {
  const fallback: AtomUpgradeLevels = {
    atomizer: 0,
    atomMaker: 0,
    ultimacyAtom: 0,
    atomPassiveMaker: 0,
  };
  try {
    const raw = localStorage.getItem(ATOM_UPGRADES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<AtomUpgradeId, unknown>>;
    const maxMap: Record<AtomUpgradeId, number> = {
      atomizer:
        ATOM_UPGRADE_DEFINITIONS.find((u) => u.id === 'atomizer')?.maxLevel ?? 10,
      atomMaker:
        ATOM_UPGRADE_DEFINITIONS.find((u) => u.id === 'atomMaker')?.maxLevel ?? 10,
      ultimacyAtom:
        ATOM_UPGRADE_DEFINITIONS.find((u) => u.id === 'ultimacyAtom')?.maxLevel ??
        25,
      atomPassiveMaker:
        ATOM_UPGRADE_DEFINITIONS.find((u) => u.id === 'atomPassiveMaker')
          ?.maxLevel ?? 10,
    };
    const clampLevel = (val: unknown, max: number) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : 0;
    };
    return {
      atomizer: clampLevel(parsed.atomizer, maxMap.atomizer),
      atomMaker: clampLevel(parsed.atomMaker, maxMap.atomMaker),
      ultimacyAtom: clampLevel(parsed.ultimacyAtom, maxMap.ultimacyAtom),
      atomPassiveMaker: clampLevel(
        parsed.atomPassiveMaker,
        maxMap.atomPassiveMaker
      ),
    };
  } catch {
    return fallback;
  }
}

function loadSavedAutoBuy(): boolean {
  try {
    const raw = localStorage.getItem(AUTOBUY_STORAGE_KEY);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

function loadSavedFasterLevel(): number {
  try {
    const raw = localStorage.getItem(FASTER_MATTER_STORAGE_KEY);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0
      ? Math.min(Math.floor(n), FASTER_MATTER_MAX_LEVEL)
      : 0;
  } catch {
    return 0;
  }
}

function loadSavedGameTime(): number {
  try {
    const raw = localStorage.getItem(GAME_TIME_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function loadSavedInfinities(): number {
  try {
    const raw = localStorage.getItem(INFINITIES_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function loadOrCreateSaveTimestamp(): number {
  try {
    const raw = localStorage.getItem(SAVE_CREATED_AT_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= Date.now()) {
        return parsed;
      }
    }
    const now = Date.now();
    localStorage.setItem(SAVE_CREATED_AT_STORAGE_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

function loadSavedNonNegInt(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function loadSavedUnlockedAchievements(): string[] {
  try {
    const raw = localStorage.getItem(UNLOCKED_ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));
    return parsed.filter(
      (item): item is string => typeof item === 'string' && validIds.has(item)
    );
  } catch {
    return [];
  }
}

function loadOrCreateAchievementRewards(): Record<string, AchievementReward> {
  try {
    const raw = localStorage.getItem(ACHIEVEMENT_REWARDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object') {
        const result: Record<string, AchievementReward> = {};
        for (const ach of ACHIEVEMENTS) {
          if (ach.tier === 14 || ach.tier === 15) continue;
          const entry = parsed[ach.id] as Partial<AchievementReward> | undefined;
          if (
            entry &&
            (entry.type === 'matter' ||
              entry.type === 'atoms' ||
              entry.type === 'overall' ||
              entry.type === 'gametime') &&
            typeof entry.percent === 'number' &&
            Number.isFinite(entry.percent) &&
            entry.percent > 0
          ) {
            const reward: AchievementReward = {
              type: entry.type,
              percent: entry.percent,
            };
            if (ach.tier >= 9) {
              const sec = entry.secondary;
              if (
                sec &&
                (sec.type === 'matter' ||
                  sec.type === 'atoms' ||
                  sec.type === 'overall' ||
                  sec.type === 'gametime') &&
                typeof sec.percent === 'number' &&
                Number.isFinite(sec.percent) &&
                sec.percent > 0
              ) {
                reward.secondary = { type: sec.type, percent: sec.percent };
              } else {
                reward.secondary = rollSecondaryReward(ach.tier, entry.type);
              }
              if (
                typeof entry.ch2Percent === 'number' &&
                Number.isFinite(entry.ch2Percent) &&
                entry.ch2Percent >= 50 &&
                entry.ch2Percent <= 125
              ) {
                reward.ch2Percent = entry.ch2Percent;
              } else {
                reward.ch2Percent = rollCh2BoostPercent();
              }
            }
            result[ach.id] = reward;
          } else {
            result[ach.id] = rollSingleReward(ach.tier);
          }
        }
        return result;
      }
    }
  } catch {
    // Fallback to rolling new rewards
  }
  const fresh = rollRandomAchievementRewards();
  try {
    localStorage.setItem(ACHIEVEMENT_REWARDS_STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage quota errors
  }
  return fresh;
}

function loadSavedRewardsEnabled(): boolean {
  try {
    const raw = localStorage.getItem(ACHIEVEMENT_REWARDS_ENABLED_STORAGE_KEY);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(safeSeconds / 86400);
  const hours = Math.floor((safeSeconds % 86400) / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  const pad = (val: number) => String(val).padStart(2, '0');
  const hms = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days}d ${hms}` : hms;
}

export default function App() {
  const [specialUpgrades, setSpecialUpgrades] = useState<SpecialUpgradeLevels>(() =>
    loadSavedSpecials()
  );
  const [matter, setMatter] = useState<BigNum>(() =>
    loadSavedBigNum(MATTER_STORAGE_KEY)
  );
  const [atoms, setAtoms] = useState<BigNum>(() =>
    loadSavedBigNum(ATOMS_STORAGE_KEY)
  );
  const [protons, setProtons] = useState<BigNum>(() =>
    loadSavedBigNum(PROTONS_STORAGE_KEY)
  );
  const [neutrons, setNeutrons] = useState<BigNum>(() =>
    loadSavedBigNum(NEUTRONS_STORAGE_KEY)
  );
  const [electrons, setElectrons] = useState<BigNum>(() =>
    loadSavedBigNum(ELECTRONS_STORAGE_KEY)
  );
  const [notation, setNotation] = useState<NotationMode>(() => loadSavedNotation());
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() =>
    loadSavedGraphicsQuality()
  );
  const [upgrades, setUpgrades] = useState<UpgradeLevels>(() =>
    loadSavedUpgrades(loadSavedSpecials().unmatterize >= 1)
  );
  const [atomUpgrades, setAtomUpgrades] = useState<AtomUpgradeLevels>(() =>
    loadSavedAtomUpgrades()
  );
  const [protonUpgrades, setProtonUpgrades] = useState<ProtonUpgradeLevels>(() =>
    loadSavedProtonUpgrades()
  );
  const [neutronUpgrades, setNeutronUpgrades] = useState<NeutronUpgradeLevels>(
    () => loadSavedNeutronUpgrades()
  );
  const [electronCompleted, setElectronCompleted] =
    useState<ElectronResearchCompleted>(() => loadSavedElectronCompleted());
  const [reactorUpgrades, setReactorUpgrades] = useState<ReactorUpgradeLevels>(
    () => loadSavedReactorUpgrades()
  );
  const [activeResearch, setActiveResearch] =
    useState<ActiveElectronResearch | null>(() => loadSavedActiveResearch());
  const [autoCollectEnabled, setAutoCollectEnabled] = useState<boolean>(() =>
    loadSavedBoolean(AUTO_COLLECT_ENABLED_STORAGE_KEY, true)
  );
  const [atomAutoBuyEnabled, setAtomAutoBuyEnabled] = useState<boolean>(() =>
    loadSavedBoolean(ATOM_AUTOBUY_ENABLED_STORAGE_KEY, true)
  );
  const [pnAutoBuyEnabled, setPnAutoBuyEnabled] = useState<boolean>(() =>
    loadSavedBoolean(PN_AUTOBUY_ENABLED_STORAGE_KEY, true)
  );
  const [universeBroken, setUniverseBroken] = useState<boolean>(() =>
    loadSavedBoolean(UNIVERSE_BROKEN_STORAGE_KEY, false)
  );
  const [universeGlitchFixed, setUniverseGlitchFixed] = useState<boolean>(() =>
    loadSavedBoolean(UNIVERSE_GLITCH_FIXED_STORAGE_KEY, false)
  );
  const [evolutionBurst, setEvolutionBurst] = useState<{
    id: number;
    tier: number;
  } | null>(null);
  const [chapter2Open, setChapter2Open] = useState<boolean>(() =>
    loadSavedBoolean(CHAPTER_2_OPEN_STORAGE_KEY, false)
  );
  const [isBreakCutsceneOpen, setIsBreakCutsceneOpen] =
    useState<boolean>(false);
  const [, setGlitchTick] = useState<number>(0);
  const [universeBreakNotice, setUniverseBreakNotice] = useState<string | null>(
    null
  );
  const [fasterLevel, setFasterLevel] = useState<number>(() =>
    loadSavedFasterLevel()
  );
  const [autoBuyEnabled, setAutoBuyEnabled] = useState<boolean>(() =>
    loadSavedAutoBuy()
  );
  const [gameTimeSeconds, setGameTimeSeconds] = useState<number>(() =>
    loadSavedGameTime()
  );
  const [saveCreatedAt, setSaveCreatedAt] = useState<number>(() =>
    loadOrCreateSaveTimestamp()
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [totalClicks, setTotalClicks] = useState<number>(() =>
    loadSavedNonNegInt(TOTAL_CLICKS_STORAGE_KEY)
  );
  const [totalAtomsCollected, setTotalAtomsCollected] = useState<number>(() =>
    loadSavedNonNegInt(TOTAL_ATOMS_COLLECTED_STORAGE_KEY)
  );
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(() =>
    loadSavedUnlockedAchievements()
  );
  const [achievementRewards, setAchievementRewards] = useState<
    Record<string, AchievementReward>
  >(() => loadOrCreateAchievementRewards());
  const [achievementRewardsEnabled, setAchievementRewardsEnabled] =
    useState<boolean>(() => loadSavedRewardsEnabled());

  const [isOptionsOpen, setIsOptionsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState<boolean>(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState<boolean>(false);
  const optionsMenuRef = useRef<HTMLDivElement | null>(null);
  const [evolutionTier, setEvolutionTier] = useState<number>(() =>
    loadSavedEvolutionTier()
  );
  const [singleCellOrganisms, setSingleCellOrganisms] = useState<BigNum>(() =>
    loadSavedBigNum(SINGLE_CELL_STORAGE_KEY)
  );
  const [infinityUnlocked, setInfinityUnlocked] = useState<boolean>(() =>
    loadSavedBoolean(INFINITY_UNLOCKED_STORAGE_KEY, false)
  );
  const [infinities, setInfinities] = useState<number>(() =>
    loadSavedInfinities()
  );
  const [isInfinityCutsceneOpen, setIsInfinityCutsceneOpen] =
    useState<boolean>(false);
  const [isInfiniteSealsOpen, setIsInfiniteSealsOpen] = useState<boolean>(false);
  const [mytosis, setMytosis] = useState<MytosisState>(() => loadSavedMytosis());
  const [singleCellUpgrades, setSingleCellUpgrades] =
    useState<SingleCellUpgradeLevels>(() =>
      loadSavedSingleCellUpgrades(mytosis.absoluteCellsLevel)
    );
  const [treeOfLife, setTreeOfLife] = useState<TreeOfLifeLevels>(() =>
    loadSavedTreeOfLife(mytosis.treeOfHeavensUnlocked, infinityUnlocked)
  );
  const [hyperGrowth, setHyperGrowth] = useState<HyperGrowthState>(() =>
    loadSavedHyperGrowth()
  );
  const [isTreeOfLifeOpen, setIsTreeOfLifeOpen] = useState<boolean>(false);
  const [treeBtnCracked, setTreeBtnCracked] = useState<boolean>(() => {
    if (infinityUnlocked) return false;
    try {
      const saved = Number(localStorage.getItem(EVOLUTION_TIER_STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 6;
    } catch {
      return false;
    }
  });
  const [treeBtnImpactPulse, setTreeBtnImpactPulse] = useState<boolean>(false);
  const tier6CrackTimerRef = useRef<number | null>(null);
  const tier6ImpactTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (tier6CrackTimerRef.current !== null) {
        window.clearTimeout(tier6CrackTimerRef.current);
        tier6CrackTimerRef.current = null;
      }
      if (tier6ImpactTimerRef.current !== null) {
        window.clearTimeout(tier6ImpactTimerRef.current);
        tier6ImpactTimerRef.current = null;
      }
    };
  }, []);
  const [lastRunePull, setLastRunePull] = useState<
    (RunePullResult & { rollKey: number }) | null
  >(null);
  const [recentRunePulls, setRecentRunePulls] = useState<
    Array<RunePullResult & { rollKey: number }>
  >([]);
  const [achievementToast, setAchievementToast] = useState<{
    title: string;
    rewardLabel: string;
    isCh2?: boolean;
    isTier10?: boolean;
    isTier11?: boolean;
    isTier12?: boolean;
    isTier13?: boolean;
    isTier14?: boolean;
    isTier15?: boolean;
  } | null>(null);
  const [confirmingHardReset, setConfirmingHardReset] = useState<boolean>(false);
  const [isAdminPromptOpen, setIsAdminPromptOpen] = useState<boolean>(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [adminCodeInput, setAdminCodeInput] = useState<string>('');
  const [adminCodeError, setAdminCodeError] = useState<string>('');
  const [timeWarp, setTimeWarp] = useState<number>(1);
  const [adminMultiplier, setAdminMultiplier] = useState<number>(1);
  const [infiniteCurrencies, setInfiniteCurrencies] = useState<boolean>(false);

  const [pulseTick, setPulseTick] = useState<number>(0);
  const [upgradePulse, setUpgradePulse] = useState<Record<UpgradeId, number>>({
    expo: 0,
    generator: 0,
    duplicator: 0,
  });
  const [specialPulse, setSpecialPulse] = useState<Record<SpecialUpgradeId, number>>({
    matterfication: 0,
    unmatterize: 0,
    mystery: 0,
  });
  const [atomUpgradePulse, setAtomUpgradePulse] = useState<
    Record<AtomUpgradeId, number>
  >({
    atomizer: 0,
    atomMaker: 0,
    ultimacyAtom: 0,
    atomPassiveMaker: 0,
  });
  const [fasterPulse, setFasterPulse] = useState<number>(0);
  const [atomPulse, setAtomPulse] = useState<number>(0);

  const achievementBonuses = useMemo(
    () =>
      computeAchievementBonuses(
        unlockedAchievements,
        achievementRewards,
        achievementRewardsEnabled
      ),
    [unlockedAchievements, achievementRewards, achievementRewardsEnabled]
  );

  const electronMatterMult = useMemo(
    () =>
      getElectronMatterMultiplier(
        electronCompleted,
        reactorUpgrades.electronGod
      ),
    [electronCompleted, reactorUpgrades.electronGod]
  );
  const reactorBonuses = useMemo(
    () => getReactorBonuses(protons, neutrons, electrons, reactorUpgrades),
    [protons, neutrons, electrons, reactorUpgrades]
  );
  const treeBonuses = useMemo(
    () =>
      computeTreeOfLifeBonuses(
        treeOfLife,
        mytosis.treeOfHeavensUnlocked,
        mytosis.infirmaryUnlocked
      ),
    [treeOfLife, mytosis.treeOfHeavensUnlocked, mytosis.infirmaryUnlocked]
  );
  const runeBonuses = useMemo(
    () =>
      computeRuneBonuses(
        mytosis.runeCopies,
        mytosis.enchantLevel,
        mytosis.enchantedHits,
        mytosis.absoluteEnchantLevel
      ),
    [
      mytosis.runeCopies,
      mytosis.enchantLevel,
      mytosis.enchantedHits,
      mytosis.absoluteEnchantLevel,
    ]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const labelsRef = useRef<FloatingLabel[]>([]);
  const rafRef = useRef<number | null>(null);
  const graphicsQualityRef = useRef<GraphicsQuality>(graphicsQuality);
  graphicsQualityRef.current = graphicsQuality;

  const matterRef = useRef<BigNum>(matter);
  const atomsRef = useRef<BigNum>(atoms);
  const protonsRef = useRef<BigNum>(protons);
  const neutronsRef = useRef<BigNum>(neutrons);
  const electronsRef = useRef<BigNum>(electrons);
  const upgradesRef = useRef<UpgradeLevels>(upgrades);
  const atomUpgradesRef = useRef<AtomUpgradeLevels>(atomUpgrades);
  const protonUpgradesRef = useRef<ProtonUpgradeLevels>(protonUpgrades);
  const neutronUpgradesRef = useRef<NeutronUpgradeLevels>(neutronUpgrades);
  const electronCompletedRef =
    useRef<ElectronResearchCompleted>(electronCompleted);
  const reactorUpgradesRef = useRef<ReactorUpgradeLevels>(reactorUpgrades);
  const activeResearchRef =
    useRef<ActiveElectronResearch | null>(activeResearch);
  const specialsRef = useRef<SpecialUpgradeLevels>(specialUpgrades);
  const fasterLevelRef = useRef<number>(fasterLevel);
  const autoBuyRef = useRef<boolean>(autoBuyEnabled);
  const atomAutoBuyRef = useRef<boolean>(atomAutoBuyEnabled);
  const pnAutoBuyRef = useRef<boolean>(pnAutoBuyEnabled);
  const timeWarpRef = useRef<number>(timeWarp);
  const adminMultiplierRef = useRef<number>(adminMultiplier);
  const infiniteCurrenciesRef = useRef<boolean>(infiniteCurrencies);
  const achievementMatterMultRef = useRef<number>(achievementBonuses.matterMult);
  const electronMatterMultRef = useRef<BigNum>(electronMatterMult);
  const reactorMatterMultRef = useRef<BigNum>(reactorBonuses.matterMultiplier);
  const achievementGameSpeedRef = useRef<number>(
    achievementBonuses.gameSpeedMult
  );
  const achievementCh2MultRef = useRef<number>(achievementBonuses.ch2Mult);
  const atomGainRef = useRef<BigNum>(ONE);
  const atomSpawnRatePerSecRef = useRef<BigNum>(ONE);
  const atomOverflowRateRef = useRef<BigNum>(ZERO);
  const autoCollectActiveRef = useRef<boolean>(false);
  const evolutionTierRef = useRef<number>(evolutionTier);
  const singleCellRef = useRef<BigNum>(singleCellOrganisms);
  const singleCellUpgradesRef =
    useRef<SingleCellUpgradeLevels>(singleCellUpgrades);
  const treeOfLifeRef = useRef<TreeOfLifeLevels>(treeOfLife);
  const treeBonusesRef = useRef<TreeOfLifeBonuses>(treeBonuses);
  const mytosisRef = useRef<MytosisState>(mytosis);
  const hyperGrowthRef = useRef<HyperGrowthState>(hyperGrowth);
  const runeBonusesRef = useRef<TotalRuneBonuses>(runeBonuses);
  const infinityUnlockedRef = useRef<boolean>(infinityUnlocked);
  const infinitiesRef = useRef<number>(infinities);
  const autoRollAccumRef = useRef<number>(0);
  const rollKeyRef = useRef<number>(0);
  const executeRuneRollsRef = useRef<(count: number, batchMult?: number) => void>(() => {});
  const clickGainRef = useRef<BigNum>(ONE);

  matterRef.current = matter;
  atomsRef.current = atoms;
  protonsRef.current = protons;
  neutronsRef.current = neutrons;
  electronsRef.current = electrons;
  upgradesRef.current = upgrades;
  atomUpgradesRef.current = atomUpgrades;
  protonUpgradesRef.current = protonUpgrades;
  neutronUpgradesRef.current = neutronUpgrades;
  electronCompletedRef.current = electronCompleted;
  reactorUpgradesRef.current = reactorUpgrades;
  activeResearchRef.current = activeResearch;
  specialsRef.current = specialUpgrades;
  fasterLevelRef.current = fasterLevel;
  autoBuyRef.current = autoBuyEnabled;
  atomAutoBuyRef.current = atomAutoBuyEnabled;
  pnAutoBuyRef.current = pnAutoBuyEnabled;
  timeWarpRef.current = timeWarp;
  adminMultiplierRef.current = adminMultiplier;
  infiniteCurrenciesRef.current = infiniteCurrencies;
  achievementMatterMultRef.current = achievementBonuses.matterMult;
  electronMatterMultRef.current = electronMatterMult;
  reactorMatterMultRef.current = reactorBonuses.matterMultiplier;
  achievementGameSpeedRef.current = achievementBonuses.gameSpeedMult;
  achievementCh2MultRef.current = achievementBonuses.ch2Mult;
  evolutionTierRef.current = evolutionTier;
  singleCellRef.current = singleCellOrganisms;
  singleCellUpgradesRef.current = singleCellUpgrades;
  treeOfLifeRef.current = treeOfLife;
  treeBonusesRef.current = treeBonuses;
  mytosisRef.current = mytosis;
  hyperGrowthRef.current = hyperGrowth;
  runeBonusesRef.current = runeBonuses;
  infinityUnlockedRef.current = infinityUnlocked;
  infinitiesRef.current = infinities;

  const spendCurrency = (balance: BigNum, cost: BigNum): BigNum =>
    infiniteCurrenciesRef.current ? balance : subBigNum(balance, cost);

  const evolutionExponents = useMemo(
    () => getEvolutionTierExponents(evolutionTier),
    [evolutionTier]
  );

  const hyperGrowthPrereqs = useMemo(
    () =>
      computeHyperGrowthPrereqs(
        evolutionTier,
        singleCellUpgrades,
        treeOfLife,
        mytosis,
        hyperGrowthRef.current
      ),
    [
      evolutionTier,
      singleCellUpgrades,
      treeOfLife,
      mytosis,
      hyperGrowth.exponent,
      hyperGrowth.tetration,
      hyperGrowth.pentation,
    ]
  );
  const hyperGrowthPrereqsRef = useRef<HyperGrowthPrereqStatus>(hyperGrowthPrereqs);
  hyperGrowthPrereqsRef.current = hyperGrowthPrereqs;

  const clickGain = useMemo(() => {
    const baseClick = applyEvolutionBoost(
      mulBigNum(
        mulBigNum(
          mulBigNum(
            mulBigNum(
              mulBigNum(
                mulBigNum(getClickGain(upgrades, fasterLevel), electronMatterMult),
                reactorBonuses.matterMultiplier
              ),
              treeBonuses.matterMult
            ),
            runeBonuses.ch1Mult
          ),
          fromNumber(achievementBonuses.matterMult)
        ),
        fromNumber(adminMultiplier)
      ),
      evolutionExponents.ch1Exp
    );
    let out =
      evolutionTier >= 3
        ? applyHyperGrowthToCh1(baseClick, hyperGrowth)
        : baseClick;
    out = applyEvolutionCh1HyperBoost(out, evolutionTier);
    if (
      runeBonuses.matterPentVal.mantissa > 0 &&
      cmpBigNum(runeBonuses.matterPentVal, out) > 0
    ) {
      out = runeBonuses.matterPentVal;
    }
    return out;
  }, [
    upgrades,
    fasterLevel,
    electronMatterMult,
    reactorBonuses.matterMultiplier,
    treeBonuses.matterMult,
    runeBonuses.ch1Mult,
    runeBonuses.matterPentVal,
    achievementBonuses.matterMult,
    adminMultiplier,
    evolutionExponents.ch1Exp,
    evolutionTier,
    hyperGrowth,
  ]);
  clickGainRef.current = clickGain;
  const matterPerSecond = useMemo(() => {
    const baseMps = applyEvolutionBoost(
      mulBigNum(
        mulBigNum(
          mulBigNum(
            mulBigNum(
              mulBigNum(
                mulBigNum(
                  getMatterPerSecond(upgrades, fasterLevel),
                  electronMatterMult
                ),
                reactorBonuses.matterMultiplier
              ),
              treeBonuses.matterMult
            ),
            runeBonuses.ch1Mult
          ),
          fromNumber(achievementBonuses.matterMult)
        ),
        fromNumber(adminMultiplier)
      ),
      evolutionExponents.ch1Exp
    );
    let out =
      evolutionTier >= 3
        ? applyHyperGrowthToCh1(baseMps, hyperGrowth)
        : baseMps;
    out = applyEvolutionCh1HyperBoost(out, evolutionTier);
    if (
      runeBonuses.matterPentVal.mantissa > 0 &&
      cmpBigNum(runeBonuses.matterPentVal, out) > 0
    ) {
      out = runeBonuses.matterPentVal;
    }
    return out;
  }, [
    upgrades,
    fasterLevel,
    electronMatterMult,
    reactorBonuses.matterMultiplier,
    treeBonuses.matterMult,
    runeBonuses.ch1Mult,
    runeBonuses.matterPentVal,
    achievementBonuses.matterMult,
    adminMultiplier,
    evolutionExponents.ch1Exp,
    evolutionTier,
    hyperGrowth,
  ]);

  // High-frequency tick currencies are flushed together every 1.5s (and immediately on tab hide/close)
  // instead of writing JSON + hashing all 27 keys 10 times per second.
  const sealTimerRef = useRef<number | null>(null);
  const saveFlushTimerRef = useRef<number | null>(null);
  const dirtySaveRef = useRef<boolean>(false);

  const flushTickSaves = useCallback(() => {
    try {
      localStorage.setItem(MATTER_STORAGE_KEY, JSON.stringify(matterRef.current));
      localStorage.setItem(ATOMS_STORAGE_KEY, JSON.stringify(atomsRef.current));
      localStorage.setItem(PROTONS_STORAGE_KEY, JSON.stringify(protonsRef.current));
      localStorage.setItem(NEUTRONS_STORAGE_KEY, JSON.stringify(neutronsRef.current));
      localStorage.setItem(ELECTRONS_STORAGE_KEY, JSON.stringify(electronsRef.current));
      localStorage.setItem(
        SINGLE_CELL_STORAGE_KEY,
        JSON.stringify(singleCellRef.current)
      );
      localStorage.setItem(MYTOSIS_STORAGE_KEY, JSON.stringify(mytosisRef.current));
      localStorage.setItem(
        HYPER_GROWTH_STORAGE_KEY,
        JSON.stringify(hyperGrowthRef.current)
      );
      localStorage.setItem(
        INFINITIES_STORAGE_KEY,
        String(infinitiesRef.current)
      );
      sealProtectedKeys(PROTECTED_STORAGE_KEYS);
      dirtySaveRef.current = false;
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const scheduleTickSave = useCallback(() => {
    dirtySaveRef.current = true;
    if (saveFlushTimerRef.current !== null) return;
    saveFlushTimerRef.current = window.setTimeout(() => {
      saveFlushTimerRef.current = null;
      flushTickSaves();
    }, 1500);
  }, [flushTickSaves]);

  useEffect(() => {
    const handleFlushOnExit = () => {
      if (dirtySaveRef.current) {
        if (saveFlushTimerRef.current !== null) {
          window.clearTimeout(saveFlushTimerRef.current);
          saveFlushTimerRef.current = null;
        }
        flushTickSaves();
      }
    };
    const handleVisibility = () => {
      if (document.hidden) handleFlushOnExit();
    };
    window.addEventListener('pagehide', handleFlushOnExit);
    window.addEventListener('beforeunload', handleFlushOnExit);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', handleFlushOnExit);
      window.removeEventListener('beforeunload', handleFlushOnExit);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (sealTimerRef.current !== null) {
        window.clearTimeout(sealTimerRef.current);
        sealTimerRef.current = null;
      }
      handleFlushOnExit();
    };
  }, [flushTickSaves]);

  useEffect(() => {
    scheduleTickSave();
  }, [matter, atoms, protons, neutrons, electrons, scheduleTickSave]);

  useEffect(() => {
    try {
      localStorage.setItem(
        PROTON_UPGRADES_STORAGE_KEY,
        JSON.stringify(protonUpgrades)
      );
      localStorage.setItem(
        NEUTRON_UPGRADES_STORAGE_KEY,
        JSON.stringify(neutronUpgrades)
      );
      localStorage.setItem(
        ELECTRON_COMPLETED_STORAGE_KEY,
        JSON.stringify(electronCompleted)
      );
      localStorage.setItem(
        REACTOR_UPGRADES_STORAGE_KEY,
        JSON.stringify(reactorUpgrades)
      );
      if (activeResearch) {
        localStorage.setItem(
          ACTIVE_RESEARCH_STORAGE_KEY,
          JSON.stringify(activeResearch)
        );
      } else {
        localStorage.removeItem(ACTIVE_RESEARCH_STORAGE_KEY);
      }
      localStorage.setItem(
        AUTO_COLLECT_ENABLED_STORAGE_KEY,
        String(autoCollectEnabled)
      );
      localStorage.setItem(
        ATOM_AUTOBUY_ENABLED_STORAGE_KEY,
        String(atomAutoBuyEnabled)
      );
      localStorage.setItem(
        PN_AUTOBUY_ENABLED_STORAGE_KEY,
        String(pnAutoBuyEnabled)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    protonUpgrades,
    neutronUpgrades,
    electronCompleted,
    reactorUpgrades,
    activeResearch,
    autoCollectEnabled,
    atomAutoBuyEnabled,
    pnAutoBuyEnabled,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTATION_STORAGE_KEY, notation);
    } catch {
      // Ignore storage quota errors
    }
  }, [notation]);

  useEffect(() => {
    document.documentElement.dataset.graphics = graphicsQuality;
    try {
      localStorage.setItem(GRAPHICS_STORAGE_KEY, graphicsQuality);
    } catch {
      // Ignore storage quota errors
    }
    if (graphicsQuality === 'low') {
      particlesRef.current = [];
      shockwavesRef.current = [];
      labelsRef.current = [];
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const preset = GRAPHICS_PRESET_MAP[graphicsQuality];
        const dpr = Math.min(window.devicePixelRatio || 1, preset.maxDpr);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.shadowBlur = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
  }, [graphicsQuality]);

  useEffect(() => {
    try {
      localStorage.setItem(UPGRADES_STORAGE_KEY, JSON.stringify(upgrades));
    } catch {
      // Ignore storage quota errors
    }
  }, [upgrades]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ATOM_UPGRADES_STORAGE_KEY,
        JSON.stringify(atomUpgrades)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [atomUpgrades]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SPECIAL_UPGRADES_STORAGE_KEY,
        JSON.stringify(specialUpgrades)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [specialUpgrades]);

  useEffect(() => {
    try {
      localStorage.setItem(FASTER_MATTER_STORAGE_KEY, String(fasterLevel));
    } catch {
      // Ignore storage quota errors
    }
  }, [fasterLevel]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTOBUY_STORAGE_KEY, String(autoBuyEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [autoBuyEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(GAME_TIME_STORAGE_KEY, String(gameTimeSeconds));
    } catch {
      // Ignore storage quota errors
    }
  }, [gameTimeSeconds]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_CREATED_AT_STORAGE_KEY, String(saveCreatedAt));
    } catch {
      // Ignore storage quota errors
    }
  }, [saveCreatedAt]);

  useEffect(() => {
    try {
      localStorage.setItem(TOTAL_CLICKS_STORAGE_KEY, String(totalClicks));
    } catch {
      // Ignore storage quota errors
    }
  }, [totalClicks]);

  useEffect(() => {
    try {
      localStorage.setItem(
        TOTAL_ATOMS_COLLECTED_STORAGE_KEY,
        String(totalAtomsCollected)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [totalAtomsCollected]);

  useEffect(() => {
    try {
      localStorage.setItem(
        UNLOCKED_ACHIEVEMENTS_STORAGE_KEY,
        JSON.stringify(unlockedAchievements)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [unlockedAchievements]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ACHIEVEMENT_REWARDS_STORAGE_KEY,
        JSON.stringify(achievementRewards)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [achievementRewards]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ACHIEVEMENT_REWARDS_ENABLED_STORAGE_KEY,
        String(achievementRewardsEnabled)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [achievementRewardsEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(
        UNIVERSE_BROKEN_STORAGE_KEY,
        universeBroken ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [universeBroken]);

  useEffect(() => {
    try {
      localStorage.setItem(
        UNIVERSE_GLITCH_FIXED_STORAGE_KEY,
        universeGlitchFixed ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [universeGlitchFixed]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CHAPTER_2_OPEN_STORAGE_KEY,
        chapter2Open ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [chapter2Open]);

  useEffect(() => {
    try {
      localStorage.setItem(EVOLUTION_TIER_STORAGE_KEY, String(evolutionTier));
    } catch {
      // Ignore storage quota errors
    }
  }, [evolutionTier]);

  useEffect(() => {
    scheduleTickSave();
  }, [singleCellOrganisms, mytosis, hyperGrowth, scheduleTickSave]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SINGLE_CELL_UPGRADES_STORAGE_KEY,
        JSON.stringify(singleCellUpgrades)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [singleCellUpgrades]);

  useEffect(() => {
    try {
      localStorage.setItem(TREE_OF_LIFE_STORAGE_KEY, JSON.stringify(treeOfLife));
    } catch {
      // Ignore storage quota errors
    }
  }, [treeOfLife]);

  useEffect(() => {
    try {
      localStorage.setItem(
        INFINITY_UNLOCKED_STORAGE_KEY,
        infinityUnlocked ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [infinityUnlocked]);

  useEffect(() => {
    if (
      (treeOfLife.branches[INFINITY_TREE_BRANCH_ID] ?? 0) >= 1 &&
      !infinityUnlocked
    ) {
      preloadInfinityAudio();
    }
  }, [treeOfLife.branches, infinityUnlocked]);

  useEffect(() => {
    scheduleTickSave();
  }, [infinities, scheduleTickSave]);

  // Debounced integrity re-seal so discrete progression changes stay sealed
  // without hammering SHA/mixHash on every animation frame.
  useEffect(() => {
    if (sealTimerRef.current !== null) return;
    sealTimerRef.current = window.setTimeout(() => {
      sealTimerRef.current = null;
      sealProtectedKeys(PROTECTED_STORAGE_KEYS);
    }, 1000);
  }, [
    protonUpgrades,
    neutronUpgrades,
    electronCompleted,
    reactorUpgrades,
    activeResearch,
    upgrades,
    atomUpgrades,
    specialUpgrades,
    fasterLevel,
    gameTimeSeconds,
    saveCreatedAt,
    totalClicks,
    totalAtomsCollected,
    unlockedAchievements,
    universeBroken,
    universeGlitchFixed,
    evolutionTier,
    singleCellUpgrades,
    treeOfLife,
    infinityUnlocked,
  ]);

  // Watch for cross-tab localStorage tampering against protected keys or the seal.
  useEffect(() => {
    const protectedSet = new Set<string>(PROTECTED_STORAGE_KEYS);
    let timerId: number | null = null;
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) return;
      if (
        event.key !== null &&
        event.key !== SAVE_INTEGRITY_KEY &&
        !protectedSet.has(event.key)
      ) {
        return;
      }
      if (timerId !== null) window.clearTimeout(timerId);
      // Debounce slightly so another legitimate tab finishes writing both data + seal.
      timerId = window.setTimeout(() => {
        timerId = null;
        const tampered = verifyAndSanitizeStorageOnBoot(PROTECTED_STORAGE_KEYS);
        if (tampered.length > 0) {
          window.location.reload();
        }
      }, 250);
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  // Rapidly re-render every number/currency in Chapter 1 once the universe is permanently broken
  useEffect(() => {
    if (!universeBroken || universeGlitchFixed || chapter2Open) return;
    const id = window.setInterval(() => {
      setGlitchTick((prev) => (prev + 1) % 1_000_000);
    }, 75);
    return () => window.clearInterval(id);
  }, [universeBroken, universeGlitchFixed, chapter2Open]);

  // Evaluate newly unlocked achievements
  useEffect(() => {
    const unlockedSet = new Set(unlockedAchievements);
    const newlyUnlocked: string[] = [];
    const ctx = {
      matter,
      upgrades,
      atomUpgrades,
      specialUpgrades,
      fasterLevel,
      gameTimeSeconds,
      totalClicks,
      totalAtomsCollected,
      protons,
      neutrons,
      electrons,
      protonUpgrades,
      neutronUpgrades,
      electronCompleted,
      reactorUpgrades,
      evolutionTier,
      singleCellOrganisms,
      singleCellUpgrades,
      treeOfLife,
      mytosis,
      hyperGrowth,
    };

    for (const ach of ACHIEVEMENTS) {
      if (!unlockedSet.has(ach.id) && ach.isUnlocked(ctx)) {
        newlyUnlocked.push(ach.id);
      }
    }

    if (newlyUnlocked.length > 0) {
      setUnlockedAchievements((prev) => [...prev, ...newlyUnlocked]);
      const latestId = newlyUnlocked[newlyUnlocked.length - 1];
      const latestDef = ACHIEVEMENTS.find((a) => a.id === latestId);
      const latestReward = achievementRewards[latestId];
      if (latestDef) {
        const isTier15 = latestDef.tier === 15;
        const isTier14 = latestDef.tier === 14;
        const isTier13 = latestDef.tier === 13;
        const isTier12 = latestDef.tier === 12;
        const isTier11 = latestDef.tier === 11;
        setAchievementToast({
          title: latestDef.title,
          rewardLabel: isTier15
            ? 'Pure Prestige Crown · No Stat Boosts'
            : isTier14
              ? 'Pure Prestige Relic · No Stat Boosts'
              : latestReward
                ? formatAchievementReward(latestReward)
                : 'Reward unlocked',
          isCh2: latestDef.tier >= 9,
          isTier10: latestDef.tier === 10,
          isTier11,
          isTier12,
          isTier13,
          isTier14,
          isTier15,
        });
      }
    }
  }, [
    matter,
    upgrades,
    atomUpgrades,
    specialUpgrades,
    fasterLevel,
    totalClicks,
    totalAtomsCollected,
    protons,
    neutrons,
    electrons,
    protonUpgrades,
    neutronUpgrades,
    electronCompleted,
    reactorUpgrades,
    evolutionTier,
    singleCellOrganisms,
    singleCellUpgrades,
    treeOfLife,
    mytosis,
    hyperGrowth,
    unlockedAchievements,
    achievementRewards,
    gameTimeSeconds,
  ]);

  useEffect(() => {
    if (!achievementToast) return;
    const timer = window.setTimeout(() => {
      setAchievementToast(null);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [achievementToast]);

  useEffect(() => {
    if (!isOptionsOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        optionsMenuRef.current &&
        !optionsMenuRef.current.contains(event.target as Node)
      ) {
        setIsOptionsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOptionsOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOptionsOpen]);

  // Core game loop: updates Matter production, auto-buying (from matterfication), Game Time, and Real Time
  useEffect(() => {
    let lastPerf = performance.now();
    let lastClockUiMs = Date.now();
    const intervalId = window.setInterval(() => {
      const currentPerf = performance.now();
      const realDeltaSeconds = clampAntiCheatDeltaSeconds(
        (currentPerf - lastPerf) / 1000
      );
      lastPerf = currentPerf;

      const wallNow = Date.now();
      if (wallNow - lastClockUiMs >= 1000) {
        lastClockUiMs = wallNow;
        setNowMs(wallNow);
      }

      if (realDeltaSeconds <= 0) return;

      const gameDeltaSeconds =
        realDeltaSeconds *
        timeWarpRef.current *
        achievementGameSpeedRef.current;
      setGameTimeSeconds((prev) => prev + gameDeltaSeconds);

      // Passive unboosted Infinities gain (+0.01/s strictly, zero boosts)
      if (infinityUnlockedRef.current) {
        const nextInf = infinitiesRef.current + realDeltaSeconds * 0.01;
        infinitiesRef.current = nextInf;
        setInfinities(nextInf);
      }

      let nextMatter = matterRef.current;
      let nextUpgrades = upgradesRef.current;
      let upgradesChanged = false;
      let matterChanged = false;

      const evoExp = getEvolutionTierExponents(evolutionTierRef.current);
      const baseRate = getMatterPerSecond(nextUpgrades, fasterLevelRef.current);
      if (baseRate.mantissa > 0) {
        const rawRate = applyEvolutionBoost(
          mulBigNum(
            mulBigNum(
              mulBigNum(
                mulBigNum(
                  mulBigNum(
                    mulBigNum(baseRate, electronMatterMultRef.current),
                    reactorMatterMultRef.current
                  ),
                  treeBonusesRef.current.matterMult
                ),
                runeBonusesRef.current.ch1Mult
              ),
              fromNumber(achievementMatterMultRef.current)
            ),
            fromNumber(adminMultiplierRef.current)
          ),
          evoExp.ch1Exp
        );
        let currentRate =
          evolutionTierRef.current >= 3
            ? applyHyperGrowthToCh1(rawRate, hyperGrowthRef.current)
            : rawRate;
        currentRate = applyEvolutionCh1HyperBoost(
          currentRate,
          evolutionTierRef.current
        );
        const sentPent = runeBonusesRef.current.matterPentVal;
        if (sentPent.mantissa > 0 && cmpBigNum(sentPent, currentRate) > 0) {
          currentRate = sentPent;
        }
        const deltaMatter = mulBigNum(currentRate, fromNumber(gameDeltaSeconds));
        nextMatter = addBigNum(nextMatter, deltaMatter);
        matterChanged = true;
      }

      if (specialsRef.current.matterfication >= 1 && autoBuyRef.current) {
        const unmatterizeUnlocked = specialsRef.current.unmatterize >= 1;
        const maxExpo = getUpgradeMaxLevel('expo', unmatterizeUnlocked);
        const maxDup = getUpgradeMaxLevel('duplicator', unmatterizeUnlocked);

        let workingUpgrades = { ...nextUpgrades };
        let purchases = 0;

        while (purchases < 50) {
          const candidates: { id: 'expo' | 'duplicator'; cost: BigNum }[] = [];
          if (workingUpgrades.expo < maxExpo) {
            candidates.push({
              id: 'expo',
              cost: getUpgradeCost('expo', workingUpgrades.expo),
            });
          }
          if (workingUpgrades.duplicator < maxDup) {
            candidates.push({
              id: 'duplicator',
              cost: getUpgradeCost('duplicator', workingUpgrades.duplicator),
            });
          }
          if (candidates.length === 0) break;

          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(nextMatter, cheapest.cost)) break;

          nextMatter = spendCurrency(nextMatter, cheapest.cost);
          workingUpgrades[cheapest.id] += 1;
          upgradesChanged = true;
          matterChanged = true;
          purchases += 1;
        }

        if (upgradesChanged) {
          nextUpgrades = workingUpgrades;
        }
      }

      // Advance Electron Research timer (sped up 5x per Electron God level + admin multiplier)
      const currentResearch = activeResearchRef.current;
      if (currentResearch) {
        const researchSpeed =
          getElectronResearchSpeedMultiplier(
            reactorUpgradesRef.current.electronGod
          ) * adminMultiplierRef.current;
        const nextRemaining =
          currentResearch.remainingSeconds - gameDeltaSeconds * researchSpeed;
        if (nextRemaining <= 0) {
          const updatedCompleted: ElectronResearchCompleted = {
            ...electronCompletedRef.current,
            [currentResearch.id]: true,
          };
          electronCompletedRef.current = updatedCompleted;
          activeResearchRef.current = null;
          setElectronCompleted(updatedCompleted);
          setActiveResearch(null);
        } else {
          const updatedActive: ActiveElectronResearch = {
            id: currentResearch.id,
            remainingSeconds: nextRemaining,
          };
          activeResearchRef.current = updatedActive;
          setActiveResearch(updatedActive);
        }
      }

      // Passive atom generation from ATOM MAKER: (n) x (b) per second
      // Plus uncapped BigNum field auto-collect overflow beyond 100/sec canvas visuals
      let passiveAtomsAdded = false;
      const passiveAtomMakerLv = atomUpgradesRef.current.atomPassiveMaker;
      if (
        specialsRef.current.mystery >= 1 &&
        passiveAtomMakerLv > 0 &&
        atomGainRef.current.mantissa > 0
      ) {
        const passiveAtomGain = mulBigNum(
          mulBigNum(atomGainRef.current, fromNumber(passiveAtomMakerLv)),
          fromNumber(gameDeltaSeconds)
        );
        if (passiveAtomGain.mantissa > 0) {
          atomsRef.current = addBigNum(atomsRef.current, passiveAtomGain);
          passiveAtomsAdded = true;
        }
      }
      if (
        specialsRef.current.mystery >= 1 &&
        autoCollectActiveRef.current &&
        atomOverflowRateRef.current.mantissa > 0 &&
        atomGainRef.current.mantissa > 0
      ) {
        const overflowAtoms = mulBigNum(
          mulBigNum(atomOverflowRateRef.current, atomGainRef.current),
          fromNumber(gameDeltaSeconds)
        );
        if (overflowAtoms.mantissa > 0) {
          atomsRef.current = addBigNum(atomsRef.current, overflowAtoms);
          passiveAtomsAdded = true;
        }
      }

      // Electron Auto-Buy for the Atom Upgrades
      const eDone = electronCompletedRef.current;
      let autoBoughtAtoms = false;
      if (
        atomAutoBuyRef.current &&
        (eDone.autoAtomizer ||
          eDone.autoMaker ||
          eDone.autoUltimacy ||
          eDone.autoPassiveMaker)
      ) {
        let nextAtoms = atomsRef.current;
        let workingAtomUpgrades = { ...atomUpgradesRef.current };
        let atomChanged = false;
        let atomUpgradesChanged = false;

        for (let iter = 0; iter < 45; iter++) {
          const candidates: { id: AtomUpgradeId; cost: BigNum }[] = [];
          const checkAuto = (id: AtomUpgradeId, unlocked: boolean) => {
            if (!unlocked) return;
            const def = ATOM_UPGRADE_DEFINITIONS.find((u) => u.id === id);
            if (!def || workingAtomUpgrades[id] >= def.maxLevel) return;
            candidates.push({
              id,
              cost: getAtomUpgradeCost(id, workingAtomUpgrades[id]),
            });
          };

          checkAuto('atomizer', eDone.autoAtomizer);
          checkAuto('atomMaker', eDone.autoMaker);
          checkAuto('ultimacyAtom', eDone.autoUltimacy);
          checkAuto('atomPassiveMaker', eDone.autoPassiveMaker);

          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(nextAtoms, cheapest.cost)) break;

          nextAtoms = spendCurrency(nextAtoms, cheapest.cost);
          workingAtomUpgrades[cheapest.id] += 1;
          atomChanged = true;
          atomUpgradesChanged = true;
        }

        if (atomChanged) {
          atomsRef.current = nextAtoms;
          setAtoms(nextAtoms);
          autoBoughtAtoms = true;
        }
        if (atomUpgradesChanged) {
          atomUpgradesRef.current = workingAtomUpgrades;
          setAtomUpgrades(workingAtomUpgrades);
        }
      }

      if (passiveAtomsAdded && !autoBoughtAtoms) {
        setAtoms(atomsRef.current);
      }

      // Proton Auto-Synth (from Electron God Lv 4 research)
      if (pnAutoBuyRef.current && eDone.autoProtonBuy) {
        let nextProtons = protonsRef.current;
        let workingProtonUpgrades = { ...protonUpgradesRef.current };
        let pChanged = false;
        let pUpgradesChanged = false;

        for (let iter = 0; iter < 45; iter++) {
          const candidates: { id: ProtonUpgradeId; cost: BigNum }[] = [];
          for (const def of PROTON_UPGRADE_DEFINITIONS) {
            if (workingProtonUpgrades[def.id] >= def.maxLevel) continue;
            candidates.push({
              id: def.id,
              cost: getProtonUpgradeCost(def.id, workingProtonUpgrades[def.id]),
            });
          }
          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(nextProtons, cheapest.cost)) break;

          nextProtons = spendCurrency(nextProtons, cheapest.cost);
          workingProtonUpgrades[cheapest.id] += 1;
          pChanged = true;
          pUpgradesChanged = true;
        }

        if (pChanged) {
          protonsRef.current = nextProtons;
          setProtons(nextProtons);
        }
        if (pUpgradesChanged) {
          protonUpgradesRef.current = workingProtonUpgrades;
          setProtonUpgrades(workingProtonUpgrades);
        }
      }

      // Neutron Auto-Synth (from Electron God Lv 5 research)
      if (pnAutoBuyRef.current && eDone.autoNeutronBuy) {
        let nextNeutrons = neutronsRef.current;
        let workingNeutronUpgrades = { ...neutronUpgradesRef.current };
        let nChanged = false;
        let nUpgradesChanged = false;

        for (let iter = 0; iter < 30; iter++) {
          const candidates: { id: NeutronUpgradeId; cost: BigNum }[] = [];
          for (const def of NEUTRON_UPGRADE_DEFINITIONS) {
            if (workingNeutronUpgrades[def.id] >= def.maxLevel) continue;
            candidates.push({
              id: def.id,
              cost: getNeutronUpgradeCost(
                def.id,
                workingNeutronUpgrades[def.id]
              ),
            });
          }
          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(nextNeutrons, cheapest.cost)) break;

          nextNeutrons = spendCurrency(nextNeutrons, cheapest.cost);
          workingNeutronUpgrades[cheapest.id] += 1;
          nChanged = true;
          nUpgradesChanged = true;
        }

        if (nChanged) {
          neutronsRef.current = nextNeutrons;
          setNeutrons(nextNeutrons);
        }
        if (nUpgradesChanged) {
          neutronUpgradesRef.current = workingNeutronUpgrades;
          setNeutronUpgrades(workingNeutronUpgrades);
        }
      }

      // Chapter 2: Single Cell Organism passive gain (+1/s base, scaled by cell upgrades, Tree of Life branches, Ch.2 achievement mult, adminMultiplier & gameSpeed)
      if (evolutionTierRef.current >= 1) {
        const baseCellRate = getSingleCellBaseRatePerSec(
          singleCellUpgradesRef.current,
          treeOfLifeRef.current,
          runeBonusesRef.current.singleCellMult,
          mytosisRef.current.treeOfHeavensUnlocked,
          mytosisRef.current.infirmaryUnlocked
        );
        const boostedCellRate = applyEvolutionBoost(
          mulBigNum(
            mulBigNum(baseCellRate, fromNumber(achievementCh2MultRef.current)),
            fromNumber(adminMultiplierRef.current)
          ),
          evoExp.singleCellExp
        );
        const singleCellDelta = mulBigNum(
          boostedCellRate,
          fromNumber(gameDeltaSeconds)
        );
        if (singleCellDelta.mantissa > 0) {
          const nextSingleCell = addBigNum(singleCellRef.current, singleCellDelta);
          singleCellRef.current = nextSingleCell;
          setSingleCellOrganisms(nextSingleCell);
        }
      }

      // Chapter 2 Heavenly Tree: Sovereign Bloom passive Multicell gain (% of pending reset MC per second)
      if (
        evolutionTierRef.current >= 2 &&
        treeBonusesRef.current.passiveMcPercent > 0
      ) {
        const resetInfo = getMulticellsOnReset(
          singleCellRef.current,
          runeBonusesRef.current,
          adminMultiplierRef.current,
          evoExp.multicellExp
        );
        if (resetInfo.totalGain.mantissa > 0) {
          const mcDelta = mulBigNum(
            resetInfo.totalGain,
            fromNumber(
              (treeBonusesRef.current.passiveMcPercent / 100) * gameDeltaSeconds
            )
          );
          if (mcDelta.mantissa > 0) {
            const curMyt = mytosisRef.current;
            const nextMyt: MytosisState = {
              ...curMyt,
              multicells: addBigNum(curMyt.multicells, mcDelta),
            };
            mytosisRef.current = nextMyt;
            setMytosis(nextMyt);
          }
        }
      }

      // Chapter 2 Tree of Life: "Automate everything in chapter 1"
      if (treeOfLifeRef.current.automateCh1) {
        // 1) Passive clicker-equivalent Matter so Chapter 1 never stalls at 0 after Evolution
        const autoClickMatter = mulBigNum(
          clickGainRef.current,
          fromNumber(10 * gameDeltaSeconds)
        );
        if (autoClickMatter.mantissa > 0) {
          nextMatter = addBigNum(nextMatter, autoClickMatter);
          matterChanged = true;
        }

        // 2) Passive Atom collection even while viewing Chapter 2
        if (
          atomSpawnRatePerSecRef.current.mantissa > 0 &&
          atomGainRef.current.mantissa > 0
        ) {
          const autoAtoms = mulBigNum(
            mulBigNum(atomSpawnRatePerSecRef.current, atomGainRef.current),
            fromNumber(gameDeltaSeconds)
          );
          if (autoAtoms.mantissa > 0) {
            atomsRef.current = addBigNum(atomsRef.current, autoAtoms);
            setAtoms(atomsRef.current);
          }
        }

        // 3) Passive Protons, Neutrons, and Electrons per second based on De-Atomize reset gains
        const rawDeAtom = getDeAtomizeCurrencyGains(
          atomsRef.current,
          reactorUpgradesRef.current,
          electronCompletedRef.current,
          protonsRef.current,
          neutronsRef.current,
          electronsRef.current
        );
        if (rawDeAtom.base.mantissa > 0) {
          const adminMultBig = fromNumber(adminMultiplierRef.current);
          const dtBig = fromNumber(gameDeltaSeconds);
          const tb = treeBonusesRef.current;
          const ch1RuneMult = runeBonusesRef.current.ch1Mult;
          const rawDp = applyEvolutionBoost(
            mulBigNum(
              mulBigNum(mulBigNum(rawDeAtom.protons, tb.protonMult), ch1RuneMult),
              adminMultBig
            ),
            evoExp.ch1Exp
          );
          const rawDn = applyEvolutionBoost(
            mulBigNum(
              mulBigNum(mulBigNum(rawDeAtom.neutrons, tb.neutronMult), ch1RuneMult),
              adminMultBig
            ),
            evoExp.ch1Exp
          );
          const rawDe = applyEvolutionBoost(
            mulBigNum(
              mulBigNum(mulBigNum(rawDeAtom.electrons, tb.electronMult), ch1RuneMult),
              adminMultBig
            ),
            evoExp.ch1Exp
          );
          const liftCh1 = (v: BigNum): BigNum => {
            let out =
              evolutionTierRef.current >= 3
                ? applyHyperGrowthToCh1(v, hyperGrowthRef.current)
                : v;
            out = applyEvolutionCh1HyperBoost(out, evolutionTierRef.current);
            const sentPent = runeBonusesRef.current.matterPentVal;
            if (sentPent.mantissa > 0 && cmpBigNum(sentPent, out) > 0) {
              out = sentPent;
            }
            return out;
          };
          const dp = mulBigNum(liftCh1(rawDp), dtBig);
          const dn = mulBigNum(liftCh1(rawDn), dtBig);
          const de = mulBigNum(liftCh1(rawDe), dtBig);
          if (dp.mantissa > 0) {
            protonsRef.current = addBigNum(protonsRef.current, dp);
            setProtons(protonsRef.current);
          }
          if (dn.mantissa > 0) {
            neutronsRef.current = addBigNum(neutronsRef.current, dn);
            setNeutrons(neutronsRef.current);
          }
          if (de.mantissa > 0) {
            electronsRef.current = addBigNum(electronsRef.current, de);
            setElectrons(electronsRef.current);
          }
        }

        // 4) Auto-buy all Special upgrades
        let workingSpecials = { ...specialsRef.current };
        let specialsChanged = false;
        for (const spec of SPECIAL_UPGRADE_DEFINITIONS) {
          if (workingSpecials[spec.id] >= 1) continue;
          if (!gteBigNum(nextMatter, spec.cost)) continue;
          nextMatter = spendCurrency(nextMatter, spec.cost);
          workingSpecials[spec.id] = 1;
          specialsChanged = true;
          matterChanged = true;
        }
        if (specialsChanged) {
          specialsRef.current = workingSpecials;
          setSpecialUpgrades(workingSpecials);
        }

        // 5) Auto-buy all core Matter upgrades (expo, generator, duplicator)
        const unmatterizeOpen = workingSpecials.unmatterize >= 1;
        let workingCore = { ...nextUpgrades };
        let coreChanged = false;
        for (let iter = 0; iter < 60; iter++) {
          const candidates: { id: UpgradeId; cost: BigNum }[] = [];
          for (const id of ['expo', 'generator', 'duplicator'] as const) {
            const maxLv = getUpgradeMaxLevel(id, unmatterizeOpen);
            if (workingCore[id] >= maxLv) continue;
            candidates.push({ id, cost: getUpgradeCost(id, workingCore[id]) });
          }
          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(nextMatter, cheapest.cost)) break;
          nextMatter = spendCurrency(nextMatter, cheapest.cost);
          workingCore[cheapest.id] += 1;
          coreChanged = true;
          matterChanged = true;
        }
        if (coreChanged) {
          nextUpgrades = workingCore;
          upgradesChanged = true;
        }

        // 6) Auto-buy Faster Matter
        let workingFaster = fasterLevelRef.current;
        let fasterChanged = false;
        for (let iter = 0; iter < 60; iter++) {
          if (workingFaster >= FASTER_MATTER_MAX_LEVEL) break;
          const cost = getFasterMatterCost(workingFaster);
          if (!gteBigNum(nextMatter, cost)) break;
          nextMatter = spendCurrency(nextMatter, cost);
          workingFaster += 1;
          fasterChanged = true;
          matterChanged = true;
        }
        if (fasterChanged) {
          fasterLevelRef.current = workingFaster;
          setFasterLevel(workingFaster);
        }

        // 7) Auto-buy ALL Atom upgrades
        let workingAtoms = atomsRef.current;
        let workingAtomUpg = { ...atomUpgradesRef.current };
        let atomsChg = false;
        let atomUpgChg = false;
        for (let iter = 0; iter < 60; iter++) {
          const candidates: { id: AtomUpgradeId; cost: BigNum }[] = [];
          for (const def of ATOM_UPGRADE_DEFINITIONS) {
            if (workingAtomUpg[def.id] >= def.maxLevel) continue;
            candidates.push({
              id: def.id,
              cost: getAtomUpgradeCost(def.id, workingAtomUpg[def.id]),
            });
          }
          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(workingAtoms, cheapest.cost)) break;
          workingAtoms = spendCurrency(workingAtoms, cheapest.cost);
          workingAtomUpg[cheapest.id] += 1;
          atomsChg = true;
          atomUpgChg = true;
        }
        if (atomsChg) {
          atomsRef.current = workingAtoms;
          setAtoms(workingAtoms);
        }
        if (atomUpgChg) {
          atomUpgradesRef.current = workingAtomUpg;
          setAtomUpgrades(workingAtomUpg);
        }

        // 8) Auto-buy ALL Proton & Neutron upgrades
        let wp = protonsRef.current;
        let wpUpg = { ...protonUpgradesRef.current };
        let pChg = false;
        let pUpgChg = false;
        for (let iter = 0; iter < 45; iter++) {
          const candidates: { id: ProtonUpgradeId; cost: BigNum }[] = [];
          for (const def of PROTON_UPGRADE_DEFINITIONS) {
            if (wpUpg[def.id] >= def.maxLevel) continue;
            candidates.push({ id: def.id, cost: getProtonUpgradeCost(def.id, wpUpg[def.id]) });
          }
          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(wp, cheapest.cost)) break;
          wp = spendCurrency(wp, cheapest.cost);
          wpUpg[cheapest.id] += 1;
          pChg = true;
          pUpgChg = true;
        }
        if (pChg) {
          protonsRef.current = wp;
          setProtons(wp);
        }
        if (pUpgChg) {
          protonUpgradesRef.current = wpUpg;
          setProtonUpgrades(wpUpg);
        }

        let wn = neutronsRef.current;
        let wnUpg = { ...neutronUpgradesRef.current };
        let nChg = false;
        let nUpgChg = false;
        for (let iter = 0; iter < 45; iter++) {
          const candidates: { id: NeutronUpgradeId; cost: BigNum }[] = [];
          for (const def of NEUTRON_UPGRADE_DEFINITIONS) {
            if (wnUpg[def.id] >= def.maxLevel) continue;
            candidates.push({ id: def.id, cost: getNeutronUpgradeCost(def.id, wnUpg[def.id]) });
          }
          if (candidates.length === 0) break;
          candidates.sort((a, b) => cmpBigNum(a.cost, b.cost));
          const cheapest = candidates[0];
          if (!gteBigNum(wn, cheapest.cost)) break;
          wn = spendCurrency(wn, cheapest.cost);
          wnUpg[cheapest.id] += 1;
          nChg = true;
          nUpgChg = true;
        }
        if (nChg) {
          neutronsRef.current = wn;
          setNeutrons(wn);
        }
        if (nUpgChg) {
          neutronUpgradesRef.current = wnUpg;
          setNeutronUpgrades(wnUpg);
        }

        // 9) Auto-complete ALL affordable Electron Research nodes
        let we = electronsRef.current;
        let wCompleted = { ...electronCompletedRef.current };
        let eChg = false;
        let cChg = false;
        for (const rDef of ELECTRON_RESEARCH_DEFINITIONS) {
          if (wCompleted[rDef.id]) continue;
          if (reactorUpgradesRef.current.electronGod < rDef.unlockElectronGodLevel) {
            continue;
          }
          if (!gteBigNum(we, rDef.cost)) continue;
          we = spendCurrency(we, rDef.cost);
          wCompleted[rDef.id] = true;
          eChg = true;
          cChg = true;
          if (activeResearchRef.current?.id === rDef.id) {
            activeResearchRef.current = null;
            setActiveResearch(null);
          }
        }
        if (eChg) {
          electronsRef.current = we;
          setElectrons(we);
        }
        if (cChg) {
          electronCompletedRef.current = wCompleted;
          setElectronCompleted(wCompleted);
        }

        // 10) Auto-buy ALL affordable Reactor upgrades
        let wReactor = { ...reactorUpgradesRef.current };
        let rChg = false;
        for (let iter = 0; iter < 30; iter++) {
          let boughtAny = false;
          for (const rDef of REACTOR_UPGRADE_DEFINITIONS) {
            const curLv = wReactor[rDef.id];
            if (curLv >= rDef.maxLevel) continue;
            const cost = getReactorUpgradeCost(rDef.id, curLv);
            if (rDef.currency === 'protons') {
              if (!gteBigNum(protonsRef.current, cost)) continue;
              const nextP = spendCurrency(protonsRef.current, cost);
              protonsRef.current = nextP;
              setProtons(nextP);
            } else if (rDef.currency === 'neutrons') {
              if (!gteBigNum(neutronsRef.current, cost)) continue;
              const nextN = spendCurrency(neutronsRef.current, cost);
              neutronsRef.current = nextN;
              setNeutrons(nextN);
            } else if (rDef.currency === 'electrons') {
              if (!gteBigNum(electronsRef.current, cost)) continue;
              const nextE = spendCurrency(electronsRef.current, cost);
              electronsRef.current = nextE;
              setElectrons(nextE);
            } else {
              if (!gteBigNum(nextMatter, cost)) continue;
              nextMatter = spendCurrency(nextMatter, cost);
              matterChanged = true;
            }
            wReactor[rDef.id] = Math.min(curLv + 1, rDef.maxLevel);
            rChg = true;
            boughtAny = true;
          }
          if (!boughtAny) break;
        }
        if (rChg) {
          reactorUpgradesRef.current = wReactor;
          setReactorUpgrades(wReactor);
        }
      }

      // Chapter 2 Mytosis: Automate Runes (1/s base up to 100/s at The Rune Forger Lv 25)
      if (
        evolutionTierRef.current >= 2 &&
        mytosisRef.current.automateRunes &&
        mytosisRef.current.autoRollEnabled
      ) {
        const canAffordOne =
          infiniteCurrenciesRef.current ||
          gteBigNum(mytosisRef.current.multicells, ONE);
        if (canAffordOne) {
          const rollSpeed =
            getRuneSpeed(mytosisRef.current.runeForgerLevel) *
            Math.max(1, timeWarpRef.current);
          autoRollAccumRef.current += Math.min(realDeltaSeconds, 1) * rollSpeed;
          const rawDue = Math.floor(autoRollAccumRef.current);
          if (rawDue >= 1) {
            autoRollAccumRef.current -= rawDue;
            if (rawDue <= 25) {
              executeRuneRollsRef.current(rawDue, 1);
            } else {
              executeRuneRollsRef.current(1, rawDue);
            }
          }
        } else {
          autoRollAccumRef.current = 0;
        }
      } else {
        autoRollAccumRef.current = 0;
      }

      // Chapter 2 Mytosis: Singlecells no longer manual! (auto-buys all Single Cell upgrade levels incl. Absolute Cells bonuses)
      if (
        evolutionTierRef.current >= 2 &&
        mytosisRef.current.autoScUpgradesUnlocked &&
        mytosisRef.current.autoScUpgradesEnabled
      ) {
        let scBal = singleCellRef.current;
        const curScUpgrades = singleCellUpgradesRef.current;
        let nextScUpgrades = curScUpgrades;
        let scUpChg = false;

        for (const uDef of SINGLE_CELL_UPGRADE_DEFINITIONS) {
          const curLv = nextScUpgrades[uDef.id];
          const maxLv = getEffectiveSingleCellUpgradeMaxLevel(
            uDef,
            mytosisRef.current.absoluteCellsLevel
          );
          if (curLv >= maxLv) continue;
          const info = getSingleCellUpgradeBuyMax(
            uDef.id,
            curLv,
            maxLv,
            scBal,
            infiniteCurrenciesRef.current
          );
          if (info.levels > 0) {
            if (!infiniteCurrenciesRef.current) {
              scBal = spendCurrency(scBal, info.totalCost);
            }
            if (nextScUpgrades === curScUpgrades) {
              nextScUpgrades = { ...curScUpgrades };
            }
            nextScUpgrades[uDef.id] = curLv + info.levels;
            scUpChg = true;
          }
        }

        if (scUpChg) {
          singleCellRef.current = scBal;
          singleCellUpgradesRef.current = nextScUpgrades;
          setSingleCellOrganisms(scBal);
          setSingleCellUpgrades(nextScUpgrades);
        }
      }

      // Chapter 2 Mytosis: The Autotree (auto-buys Tree of Life root & branch upgrades)
      if (
        evolutionTierRef.current >= 2 &&
        mytosisRef.current.autoTreeUnlocked &&
        mytosisRef.current.autoTreeEnabled
      ) {
        let scBal = singleCellRef.current;
        const curTree = treeOfLifeRef.current;
        let nextAutomateCh1 = curTree.automateCh1;
        let nextBranches = curTree.branches;
        let treeChanged = false;

        if (!nextAutomateCh1) {
          const rootDef = TREE_OF_LIFE_UPGRADES.find((u) => u.id === 'automateCh1');
          if (
            rootDef &&
            (infiniteCurrenciesRef.current || gteBigNum(scBal, rootDef.cost))
          ) {
            scBal = spendCurrency(scBal, rootDef.cost);
            nextAutomateCh1 = true;
            treeChanged = true;
          }
        }

        for (const bDef of TREE_BRANCH_DEFINITIONS) {
          if (bDef.excludeFromAutoBuy || bDef.isInfinity) {
            continue;
          }
          if (bDef.isHeavenly && !mytosisRef.current.treeOfHeavensUnlocked) {
            continue;
          }
          if (bDef.isInfirmary && !mytosisRef.current.infirmaryUnlocked) {
            continue;
          }
          const curLv = nextBranches[bDef.id] ?? 0;
          const effectiveMax = getEffectiveTreeBranchMaxLevel(
            bDef,
            mytosisRef.current.treeOfHeavensUnlocked
          );
          if (curLv >= effectiveMax) continue;
          const info = getTreeBranchBuyMax(
            bDef,
            curLv,
            scBal,
            infiniteCurrenciesRef.current,
            effectiveMax
          );
          if (info.levels > 0) {
            if (!infiniteCurrenciesRef.current) {
              scBal = spendCurrency(scBal, info.totalCost);
            }
            if (nextBranches === curTree.branches) {
              nextBranches = { ...curTree.branches };
            }
            nextBranches[bDef.id] = curLv + info.levels;
            treeChanged = true;
          }
        }

        if (treeChanged) {
          const nextTree: TreeOfLifeLevels = {
            automateCh1: nextAutomateCh1,
            branches: nextBranches,
          };
          singleCellRef.current = scBal;
          treeOfLifeRef.current = nextTree;
          setSingleCellOrganisms(scBal);
          setTreeOfLife(nextTree);
        }
      }

      // Evolution Tier 3+: Hyper-Growth Ascension real-time band-capped charge pacing
      if (evolutionTierRef.current >= 3) {
        const curHg = hyperGrowthRef.current;
        const hgPrereqs = hyperGrowthPrereqsRef.current;
        let hgChanged = false;
        let nextCharge = curHg.chargeSec;
        const ids: HyperGrowthId[] = ['exponent', 'tetration', 'pentation'];
        for (const id of ids) {
          const lv = curHg[id];
          const band = getHyperGrowthBandInfo(lv);
          const capSec = Math.min(HYPER_GROWTH_MAX_BANKED_SEC, band.remainingSec);
          const curSec = curHg.chargeSec[id] ?? 0;
          if (curSec > capSec) {
            if (nextCharge === curHg.chargeSec) {
              nextCharge = { ...curHg.chargeSec };
            }
            nextCharge[id] = capSec;
            hgChanged = true;
            continue;
          }
          if (curSec >= capSec) continue;
          if (
            !canChargeHyperGrowth(
              id,
              singleCellRef.current,
              hgPrereqs,
              infiniteCurrenciesRef.current,
              lv,
              curSec
            )
          ) {
            continue;
          }
          const updated = Math.min(capSec, curSec + gameDeltaSeconds);
          if (updated > curSec) {
            if (nextCharge === curHg.chargeSec) {
              nextCharge = { ...curHg.chargeSec };
            }
            nextCharge[id] = updated;
            hgChanged = true;
          }
        }
        if (hgChanged) {
          const nextHg: HyperGrowthState = { ...curHg, chargeSec: nextCharge };
          hyperGrowthRef.current = nextHg;
          setHyperGrowth(nextHg);
        }
      }

      if (matterChanged) {
        matterRef.current = nextMatter;
        setMatter(nextMatter);
      }
      if (upgradesChanged) {
        upgradesRef.current = nextUpgrades;
        setUpgrades(nextUpgrades);
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!isSettingsOpen && !isAchievementsOpen && !isTreeOfLifeOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSettingsOpen(false);
        setIsAchievementsOpen(false);
        setIsTreeOfLifeOpen(false);
        setConfirmingHardReset(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, isAchievementsOpen, isTreeOfLifeOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const preset = GRAPHICS_PRESET_MAP[graphicsQualityRef.current];
      const dpr = Math.min(window.devicePixelRatio || 1, preset.maxDpr);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const triggerCanvasLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const preset = GRAPHICS_PRESET_MAP[graphicsQualityRef.current];
      const nextShockwaves: Shockwave[] = [];
      for (const wave of shockwavesRef.current) {
        wave.radius += (wave.maxRadius - wave.radius) * 0.14 + 1.4;
        wave.alpha *= 0.91;
        if (wave.alpha > 0.02 && wave.radius < wave.maxRadius) {
          ctx.save();
          ctx.globalAlpha = wave.alpha;
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
          ctx.strokeStyle = wave.color;
          ctx.lineWidth =
            preset.id === 'real-life'
              ? 3.1
              : preset.id === 'ultra-realistic'
                ? 2.9
                : preset.id === 'realistic'
                  ? 2.75
                  : preset.id === 'insane'
                    ? 2.6
                    : 2;
          if (preset.enableCanvasGlow && preset.id !== 'high') {
            ctx.shadowBlur = Math.round(10 * preset.shadowBlurScale);
            ctx.shadowColor = wave.color;
          }
          ctx.stroke();
          ctx.restore();
          nextShockwaves.push(wave);
        }
      }
      shockwavesRef.current = nextShockwaves;

      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 - 0.025;
        p.alpha -= p.decay;
        if (p.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          if (preset.enableCanvasGlow) {
            ctx.shadowBlur = Math.round(10 * preset.shadowBlurScale);
            ctx.shadowColor = p.color;
          }
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          nextParticles.push(p);
        }
      }
      particlesRef.current = nextParticles;

      const nextLabels: FloatingLabel[] = [];
      for (const lbl of labelsRef.current) {
        lbl.x += lbl.vx;
        lbl.y += lbl.vy;
        lbl.vy *= 0.97;
        lbl.alpha -= 0.022;
        lbl.scale += (1 - lbl.scale) * 0.15;
        if (lbl.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = lbl.alpha;
          ctx.font = `600 ${Math.round(16 * lbl.scale)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (preset.enableCanvasGlow) {
            ctx.shadowBlur = Math.round(12 * preset.shadowBlurScale);
            ctx.shadowColor = 'rgba(168, 85, 247, 0.85)';
          }
          ctx.fillStyle = '#f3e8ff';
          ctx.fillText(lbl.text, lbl.x, lbl.y);
          ctx.restore();
          nextLabels.push(lbl);
        }
      }
      labelsRef.current = nextLabels;

      if (
        shockwavesRef.current.length > 0 ||
        particlesRef.current.length > 0 ||
        labelsRef.current.length > 0
      ) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);
  }, []);

  const spawnBurstVfx = useCallback(
    (
      originX: number,
      originY: number,
      labelText: string | null,
      palette: readonly string[],
      waveColor: string
    ) => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      const preset = GRAPHICS_PRESET_MAP[graphicsQualityRef.current];
      if (preset.shockwaveCount > 0) {
        for (let w = 0; w < preset.shockwaveCount; w++) {
          shockwavesRef.current.push({
            x: originX,
            y: originY,
            radius: 10 + w * 8,
            maxRadius: 96 + w * 34,
            alpha: Math.max(0.28, 0.72 - w * 0.16),
            color: w % 2 === 1 ? (palette[w % palette.length] ?? waveColor) : waveColor,
          });
        }
      }

      if (preset.enableParticles && preset.particleCount > 0) {
        const count = preset.particleCount;
        const speedBoost =
          preset.id === 'real-life'
            ? 1.52
            : preset.id === 'ultra-realistic'
              ? 1.44
              : preset.id === 'realistic'
                ? 1.38
                : preset.id === 'insane'
                  ? 1.32
                  : preset.id === 'ultra'
                    ? 1.15
                    : 1;
        const sizeBoost =
          preset.id === 'real-life' ||
          preset.id === 'ultra-realistic' ||
          preset.id === 'realistic'
            ? 1.24
            : preset.id === 'insane'
              ? 1.18
              : 1;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
          const speed = (1.6 + Math.random() * 3.1) * speedBoost;
          particlesRef.current.push({
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.6,
            radius: (1.5 + Math.random() * 2.2) * sizeBoost,
            alpha: 0.95,
            decay: 0.02 + Math.random() * 0.015,
            color: palette[i % palette.length],
          });
        }
      }

      if (labelText) {
        labelsRef.current.push({
          x: originX + (Math.random() - 0.5) * 24,
          y: originY - 18,
          vx: (Math.random() - 0.5) * 0.65,
          vy: -1.85 - Math.random() * 0.4,
          alpha: 1,
          scale: preset.id === 'insane' ? 1.35 : 1.25,
          text: labelText,
        });
      }

      if (
        shockwavesRef.current.length > 0 ||
        particlesRef.current.length > 0 ||
        labelsRef.current.length > 0
      ) {
        triggerCanvasLoop();
      }
    },
    [triggerCanvasLoop]
  );

  // Atom cap is strictly untouched by De-Atomize (protons, neutrons, electrons)
  const atomCap = useMemo(() => getAtomCap(atomUpgrades), [atomUpgrades]);
  const neutronSpeedMult = useMemo(
    () => getNeutronSpeedMultiplier(neutronUpgrades),
    [neutronUpgrades]
  );
  const electronSpeedMult = useMemo(
    () =>
      getElectronSpeedMultiplier(
        electronCompleted,
        reactorUpgrades.electronGod
      ),
    [electronCompleted, reactorUpgrades.electronGod]
  );
  const electronSpeedMultBig = useMemo(
    () =>
      getElectronSpeedMultiplierBigNum(
        electronCompleted,
        reactorUpgrades.electronGod
      ),
    [electronCompleted, reactorUpgrades.electronGod]
  );
  const baseAtomSpawnRate = useMemo(
    () =>
      (1 / getAtomSpawnIntervalSeconds(atomUpgrades)) *
      neutronSpeedMult *
      treeBonuses.atomSpeedMult,
    [atomUpgrades, neutronSpeedMult, treeBonuses.atomSpeedMult]
  );
  const atomSpawnRatePerSec = useMemo(
    () =>
      mulBigNum(
        mulBigNum(fromNumber(baseAtomSpawnRate), electronSpeedMultBig),
        fromNumber(adminMultiplier)
      ),
    [baseAtomSpawnRate, electronSpeedMultBig, adminMultiplier]
  );
  atomSpawnRatePerSecRef.current = atomSpawnRatePerSec;
  const atomSpawnIntervalSeconds = useMemo(
    () =>
      getAtomSpawnIntervalSeconds(atomUpgrades) /
      (neutronSpeedMult *
        electronSpeedMult *
        treeBonuses.atomSpeedMult *
        adminMultiplier),
    [
      atomUpgrades,
      neutronSpeedMult,
      electronSpeedMult,
      treeBonuses.atomSpeedMult,
      adminMultiplier,
    ]
  );
  const protonAtomMult = useMemo(
    () => getProtonAtomMultiplier(protonUpgrades),
    [protonUpgrades]
  );
  const electronAtomMult = useMemo(
    () =>
      getElectronAtomMultiplier(electronCompleted, reactorUpgrades.electronGod),
    [electronCompleted, reactorUpgrades.electronGod]
  );
  const atomGain = useMemo(() => {
    const baseAtom = applyEvolutionBoost(
      mulBigNum(
        mulBigNum(
          mulBigNum(
            mulBigNum(
              mulBigNum(
                mulBigNum(
                  mulBigNum(getAtomGain(atomUpgrades), protonAtomMult),
                  electronAtomMult
                ),
                reactorBonuses.atomMultiplier
              ),
              treeBonuses.atomMult
            ),
            runeBonuses.ch1Mult
          ),
          fromNumber(achievementBonuses.atomsMult)
        ),
        fromNumber(adminMultiplier)
      ),
      evolutionExponents.ch1Exp
    );
    let out =
      evolutionTier >= 3
        ? applyHyperGrowthToCh1(baseAtom, hyperGrowth)
        : baseAtom;
    out = applyEvolutionCh1HyperBoost(out, evolutionTier);
    if (
      runeBonuses.matterPentVal.mantissa > 0 &&
      cmpBigNum(runeBonuses.matterPentVal, out) > 0
    ) {
      out = runeBonuses.matterPentVal;
    }
    return out;
  }, [
    atomUpgrades,
    protonAtomMult,
    electronAtomMult,
    reactorBonuses.atomMultiplier,
    treeBonuses.atomMult,
    runeBonuses.ch1Mult,
    runeBonuses.matterPentVal,
    achievementBonuses.atomsMult,
    adminMultiplier,
    evolutionExponents.ch1Exp,
    evolutionTier,
    hyperGrowth,
  ]);
  atomGainRef.current = atomGain;
  const autoCollectIntervalSeconds = useMemo(
    () =>
      getElectronAutoCollectIntervalSeconds(
        electronCompleted,
        autoCollectEnabled,
        reactorUpgrades.electronGod
      ),
    [electronCompleted, autoCollectEnabled, reactorUpgrades.electronGod]
  );
  atomOverflowRateRef.current = useMemo(() => {
    const visualCapPerSec = fromNumber(100);
    return gteBigNum(atomSpawnRatePerSec, visualCapPerSec)
      ? subBigNum(atomSpawnRatePerSec, visualCapPerSec)
      : ZERO;
  }, [atomSpawnRatePerSec]);
  autoCollectActiveRef.current = autoCollectIntervalSeconds !== null;

  const handleCollectAtom = useCallback(
    (_clientX: number, _clientY: number, count = 1) => {
      const safeCount = Math.max(1, Math.floor(count));
      const totalGain = mulBigNum(atomGain, fromNumber(safeCount));
      const updatedAtoms = addBigNum(atomsRef.current, totalGain);
      atomsRef.current = updatedAtoms;
      setAtoms(updatedAtoms);
      setTotalAtomsCollected((prev) => prev + safeCount);
    },
    [atomGain]
  );

  const handleDeAtomize = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rawGains = getDeAtomizeCurrencyGains(
      atomsRef.current,
      reactorUpgradesRef.current,
      electronCompletedRef.current,
      protonsRef.current,
      neutronsRef.current,
      electronsRef.current
    );
    if (rawGains.base.mantissa <= 0) return;

    const adminMultBig = fromNumber(adminMultiplierRef.current);
    const tb = treeBonusesRef.current;
    const ch1RuneMult = runeBonusesRef.current.ch1Mult;
    const ch1Exp = getEvolutionTierExponents(evolutionTierRef.current).ch1Exp;
    const rawP = applyEvolutionBoost(
      mulBigNum(
        mulBigNum(mulBigNum(rawGains.protons, tb.protonMult), ch1RuneMult),
        adminMultBig
      ),
      ch1Exp
    );
    const rawN = applyEvolutionBoost(
      mulBigNum(
        mulBigNum(mulBigNum(rawGains.neutrons, tb.neutronMult), ch1RuneMult),
        adminMultBig
      ),
      ch1Exp
    );
    const rawE = applyEvolutionBoost(
      mulBigNum(
        mulBigNum(mulBigNum(rawGains.electrons, tb.electronMult), ch1RuneMult),
        adminMultBig
      ),
      ch1Exp
    );
    const liftAtomCh1 = (v: BigNum): BigNum => {
      let out =
        evolutionTierRef.current >= 3
          ? applyHyperGrowthToCh1(v, hyperGrowthRef.current)
          : v;
      out = applyEvolutionCh1HyperBoost(out, evolutionTierRef.current);
      const sentPent = runeBonusesRef.current.matterPentVal;
      if (sentPent.mantissa > 0 && cmpBigNum(sentPent, out) > 0) {
        out = sentPent;
      }
      return out;
    };
    const gains = {
      ...rawGains,
      protons: liftAtomCh1(rawP),
      neutrons: liftAtomCh1(rawN),
      electrons: liftAtomCh1(rawE),
    };

    const nextProtons = addBigNum(protonsRef.current, gains.protons);
    const nextNeutrons = addBigNum(neutronsRef.current, gains.neutrons);
    const nextElectrons = addBigNum(electronsRef.current, gains.electrons);
    const resetAtomUpgrades: AtomUpgradeLevels = {
      atomizer: 0,
      atomMaker: 0,
      ultimacyAtom: 0,
      atomPassiveMaker: 0,
    };

    atomsRef.current = ZERO;
    atomUpgradesRef.current = resetAtomUpgrades;
    protonsRef.current = nextProtons;
    neutronsRef.current = nextNeutrons;
    electronsRef.current = nextElectrons;

    setAtoms(ZERO);
    setAtomUpgrades(resetAtomUpgrades);
    setProtons(nextProtons);
    setNeutrons(nextNeutrons);
    setElectrons(nextElectrons);
    setAtomPulse((prev) => prev + 1);

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      `+${formatMatter(gains.protons, notation)} P / +${formatMatter(gains.neutrons, notation)} N / +${formatMatter(gains.electrons, notation)} E`,
      ['#4ade80', '#f87171', '#38bdf8', '#ffffff'],
      'rgba(125, 211, 252, 0.9)'
    );
  };

  const handleBuyProtonUpgrade = (
    id: ProtonUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const def = PROTON_UPGRADE_DEFINITIONS.find((u) => u.id === id);
    if (!def) return;
    const currentLv = protonUpgradesRef.current[id];
    if (currentLv >= def.maxLevel) return;

    const cost = getProtonUpgradeCost(id, currentLv);
    if (!gteBigNum(protonsRef.current, cost)) return;

    const nextProtons = spendCurrency(protonsRef.current, cost);
    const nextLevels: ProtonUpgradeLevels = {
      ...protonUpgradesRef.current,
      [id]: Math.min(currentLv + 1, def.maxLevel),
    };

    protonsRef.current = nextProtons;
    protonUpgradesRef.current = nextLevels;
    setProtons(nextProtons);
    setProtonUpgrades(nextLevels);

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      'Proton Up',
      ['#4ade80', '#86efac', '#ffffff'],
      'rgba(74, 222, 128, 0.9)'
    );
  };

  const handleBuyNeutronUpgrade = (
    id: NeutronUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const def = NEUTRON_UPGRADE_DEFINITIONS.find((u) => u.id === id);
    if (!def) return;
    const currentLv = neutronUpgradesRef.current[id];
    if (currentLv >= def.maxLevel) return;

    const cost = getNeutronUpgradeCost(id, currentLv);
    if (!gteBigNum(neutronsRef.current, cost)) return;

    const nextNeutrons = spendCurrency(neutronsRef.current, cost);
    const nextLevels: NeutronUpgradeLevels = {
      ...neutronUpgradesRef.current,
      [id]: Math.min(currentLv + 1, def.maxLevel),
    };

    neutronsRef.current = nextNeutrons;
    neutronUpgradesRef.current = nextLevels;
    setNeutrons(nextNeutrons);
    setNeutronUpgrades(nextLevels);

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      'Neutron Up',
      ['#f87171', '#fca5a5', '#ffffff'],
      'rgba(248, 113, 113, 0.9)'
    );
  };

  const handleStartElectronResearch = (
    id: ElectronResearchId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (activeResearchRef.current !== null) return;
    if (electronCompletedRef.current[id]) return;
    const def = ELECTRON_RESEARCH_DEFINITIONS.find((r) => r.id === id);
    if (!def) return;
    if (!gteBigNum(electronsRef.current, def.cost)) return;

    const nextElectrons = spendCurrency(electronsRef.current, def.cost);
    const nextActive: ActiveElectronResearch = {
      id,
      remainingSeconds: def.durationSeconds,
    };

    electronsRef.current = nextElectrons;
    activeResearchRef.current = nextActive;
    setElectrons(nextElectrons);
    setActiveResearch(nextActive);

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      'Researching',
      ['#38bdf8', '#7dd3fc', '#ffffff'],
      'rgba(56, 189, 248, 0.9)'
    );
  };

  const handleBuyReactorUpgrade = (
    id: ReactorUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const def = REACTOR_UPGRADE_DEFINITIONS.find((u) => u.id === id);
    if (!def) return;
    const currentLv = reactorUpgradesRef.current[id];
    if (currentLv >= def.maxLevel) return;

    const cost = getReactorUpgradeCost(id, currentLv);
    if (def.currency === 'protons') {
      if (!gteBigNum(protonsRef.current, cost)) return;
      const next = spendCurrency(protonsRef.current, cost);
      protonsRef.current = next;
      setProtons(next);
    } else if (def.currency === 'neutrons') {
      if (!gteBigNum(neutronsRef.current, cost)) return;
      const next = spendCurrency(neutronsRef.current, cost);
      neutronsRef.current = next;
      setNeutrons(next);
    } else if (def.currency === 'electrons') {
      if (!gteBigNum(electronsRef.current, cost)) return;
      const next = spendCurrency(electronsRef.current, cost);
      electronsRef.current = next;
      setElectrons(next);
    } else {
      if (!gteBigNum(matterRef.current, cost)) return;
      const next = spendCurrency(matterRef.current, cost);
      matterRef.current = next;
      setMatter(next);
    }

    const nextLevels: ReactorUpgradeLevels = {
      ...reactorUpgradesRef.current,
      [id]: Math.min(currentLv + 1, def.maxLevel),
    };
    reactorUpgradesRef.current = nextLevels;
    setReactorUpgrades(nextLevels);

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    const palette =
      id === 'protonGod' || id === 'protonEnhancer'
        ? ['#4ade80', '#86efac', '#ffffff']
        : id === 'neutronGod' || id === 'neutronEnhancer'
          ? ['#f87171', '#fca5a5', '#ffffff']
          : id === 'electronGod' || id === 'electronEnhancer'
            ? ['#38bdf8', '#bae6fd', '#ffffff']
            : ['#dc2626', '#7f1d1d', '#fca5a5'];
    const wave =
      id === 'protonGod' || id === 'protonEnhancer'
        ? 'rgba(74, 222, 128, 0.9)'
        : id === 'neutronGod' || id === 'neutronEnhancer'
          ? 'rgba(248, 113, 113, 0.9)'
          : id === 'electronGod' || id === 'electronEnhancer'
            ? 'rgba(56, 189, 248, 0.9)'
            : 'rgba(185, 28, 28, 0.95)';
    const label =
      id === 'overheat'
        ? 'OVERHEATED'
        : id === 'protonEnhancer' ||
            id === 'neutronEnhancer' ||
            id === 'electronEnhancer'
          ? 'Enhanced'
          : 'Ascended';

    spawnBurstVfx(originX, originY, label, palette, wave);
  };

  const handleBreakUniverse = () => {
    // One-time click per run — only Hard Reset resets this so the cutscene can play again
    if (universeBroken || isBreakCutsceneOpen) return;
    setUniverseBreakNotice(null);
    setIsBreakCutsceneOpen(true);
  };

  const handleTriggerInfinity = () => {
    // Strictly one-time click per run — never resets except Hard Reset
    if (
      infinityUnlockedRef.current ||
      isInfinityCutsceneOpen ||
      (treeOfLifeRef.current.branches[INFINITY_TREE_BRANCH_ID] ?? 0) < 1
    ) {
      return;
    }
    preloadInfinityAudio();
    startInfinityMusic(0.75);
    setIsTreeOfLifeOpen(false);
    setIsInfinityCutsceneOpen(true);
  };

  const handleInfinityCutsceneComplete = () => {
    stopInfinityMusic();
    setIsInfinityCutsceneOpen(false);

    // Cancel any pending Tier 6 crack timers and seal the Tree of Life back to normal
    if (tier6CrackTimerRef.current !== null) {
      window.clearTimeout(tier6CrackTimerRef.current);
      tier6CrackTimerRef.current = null;
    }
    if (tier6ImpactTimerRef.current !== null) {
      window.clearTimeout(tier6ImpactTimerRef.current);
      tier6ImpactTimerRef.current = null;
    }
    setTreeBtnCracked(false);
    setTreeBtnImpactPulse(false);

    // Reset EVERYTHING (Ch.1, Ch.2, AND Evolution Tiers -> 0), EXCEPT:
    // - Break Universe (universeBroken / universeGlitchFixed)
    // - Permanently unlocked Roots of Infinity (infinityRoot = 1)
    const resetUpgrades: UpgradeLevels = { expo: 0, generator: 0, duplicator: 0 };
    const resetAtomUpgrades: AtomUpgradeLevels = {
      atomizer: 0,
      atomMaker: 0,
      ultimacyAtom: 0,
      atomPassiveMaker: 0,
    };
    const resetSpecials: SpecialUpgradeLevels = {
      matterfication: 0,
      unmatterize: 0,
      mystery: 0,
    };
    const resetProtonUpgrades = createInitialProtonUpgrades();
    const resetNeutronUpgrades = createInitialNeutronUpgrades();
    const resetElectronCompleted = createInitialElectronCompleted();
    const resetReactorUpgrades = createInitialReactorUpgrades();
    const resetCellUpgrades = createInitialSingleCellUpgrades();
    const resetMytosis = createInitialMytosisState();
    const resetHyperGrowth = createInitialHyperGrowthState();
    const sealedBranches = createInitialTreeBranches();
    sealedBranches[INFINITY_TREE_BRANCH_ID] = 1;
    const sealedTree: TreeOfLifeLevels = {
      automateCh1: false,
      branches: sealedBranches,
    };

    matterRef.current = ZERO;
    atomsRef.current = ZERO;
    protonsRef.current = ZERO;
    neutronsRef.current = ZERO;
    electronsRef.current = ZERO;
    upgradesRef.current = resetUpgrades;
    atomUpgradesRef.current = resetAtomUpgrades;
    protonUpgradesRef.current = resetProtonUpgrades;
    neutronUpgradesRef.current = resetNeutronUpgrades;
    electronCompletedRef.current = resetElectronCompleted;
    reactorUpgradesRef.current = resetReactorUpgrades;
    activeResearchRef.current = null;
    specialsRef.current = resetSpecials;
    fasterLevelRef.current = 0;
    evolutionTierRef.current = 0;
    singleCellRef.current = ZERO;
    singleCellUpgradesRef.current = resetCellUpgrades;
    treeOfLifeRef.current = sealedTree;
    treeBonusesRef.current = computeTreeOfLifeBonuses(sealedTree, false);
    mytosisRef.current = resetMytosis;
    hyperGrowthRef.current = resetHyperGrowth;
    runeBonusesRef.current = computeRuneBonuses(resetMytosis.runeCopies);
    electronMatterMultRef.current = ONE;
    reactorMatterMultRef.current = ONE;
    autoRollAccumRef.current = 0;
    infinityUnlockedRef.current = true;

    setMatter(ZERO);
    setAtoms(ZERO);
    setProtons(ZERO);
    setNeutrons(ZERO);
    setElectrons(ZERO);
    setUpgrades(resetUpgrades);
    setAtomUpgrades(resetAtomUpgrades);
    setProtonUpgrades(resetProtonUpgrades);
    setNeutronUpgrades(resetNeutronUpgrades);
    setElectronCompleted(resetElectronCompleted);
    setReactorUpgrades(resetReactorUpgrades);
    setActiveResearch(null);
    setSpecialUpgrades(resetSpecials);
    setFasterLevel(0);
    setEvolutionTier(0);
    setSingleCellOrganisms(ZERO);
    setSingleCellUpgrades(resetCellUpgrades);
    setTreeOfLife(sealedTree);
    setMytosis(resetMytosis);
    setHyperGrowth(resetHyperGrowth);
    setLastRunePull(null);
    setRecentRunePulls([]);
    setIsTreeOfLifeOpen(false);
    setPulseTick(0);
    setAtomPulse(0);
    setInfinityUnlocked(true);
    scheduleTickSave();
  };

  const handleBuyAtomUpgrade = (
    id: AtomUpgradeId,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const def = ATOM_UPGRADE_DEFINITIONS.find((item) => item.id === id);
    if (!def) return;
    const currentLevel = atomUpgradesRef.current[id];
    if (currentLevel >= def.maxLevel) return;

    const cost = getAtomUpgradeCost(id, currentLevel);
    if (!gteBigNum(atomsRef.current, cost)) return;

    const nextAtoms = spendCurrency(atomsRef.current, cost);
    const nextAtomUpgrades: AtomUpgradeLevels = {
      ...atomUpgradesRef.current,
      [id]: Math.min(currentLevel + 1, def.maxLevel),
    };

    atomsRef.current = nextAtoms;
    atomUpgradesRef.current = nextAtomUpgrades;
    setAtoms(nextAtoms);
    setAtomUpgrades(nextAtomUpgrades);
    setAtomUpgradePulse((prev) => ({
      ...prev,
      [id]: prev[id] + 1,
    }));

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      'Level Up',
      id === 'ultimacyAtom'
        ? ['#e9d5ff', '#c084fc', '#a855f7', '#ffffff']
        : id === 'atomPassiveMaker'
          ? ['#4ade80', '#f87171', '#38bdf8', '#ffffff']
          : ['#ffffff', '#e2e8f0', '#94a3b8'],
      id === 'ultimacyAtom'
        ? 'rgba(192, 132, 252, 0.9)'
        : id === 'atomPassiveMaker'
          ? 'rgba(74, 222, 128, 0.9)'
          : 'rgba(255, 255, 255, 0.85)'
    );
  };

  const handleAddMatter = (event: React.MouseEvent<HTMLButtonElement>) => {
    const updatedMatter = addBigNum(matterRef.current, clickGain);
    matterRef.current = updatedMatter;
    setMatter(updatedMatter);
    setTotalClicks((prev) => prev + 1);
    setPulseTick((prev) => prev + 1);

    let originX = event.clientX;
    let originY = event.clientY;

    if (originX === 0 && originY === 0 && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    }

    spawnBurstVfx(
      originX,
      originY,
      `+${formatMatter(clickGain, notation)}`,
      ['#c084fc', '#a855f7', '#d8b4fe', '#cbd5e1', '#94a3b8'],
      'rgba(192, 132, 252, 0.9)'
    );
  };

  const handleBuyUpgrade = (
    id: UpgradeId,
    maxLevel: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const currentLevel = upgradesRef.current[id];
    if (currentLevel >= maxLevel) return;

    const cost = getUpgradeCost(id, currentLevel);
    if (!gteBigNum(matterRef.current, cost)) return;

    const nextMatter = spendCurrency(matterRef.current, cost);
    const nextUpgrades: UpgradeLevels = {
      ...upgradesRef.current,
      [id]: Math.min(currentLevel + 1, maxLevel),
    };

    matterRef.current = nextMatter;
    upgradesRef.current = nextUpgrades;
    setMatter(nextMatter);
    setUpgrades(nextUpgrades);
    setUpgradePulse((prev) => ({
      ...prev,
      [id]: prev[id] + 1,
    }));

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      'Level Up',
      ['#ffffff', '#e2e8f0', '#d8b4fe', '#c084fc'],
      'rgba(255, 255, 255, 0.85)'
    );
  };

  const handleBuySpecialUpgrade = (
    id: SpecialUpgradeId,
    cost: BigNum,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (specialsRef.current[id] >= 1) return;
    if (!gteBigNum(matterRef.current, cost)) return;

    const nextMatter = spendCurrency(matterRef.current, cost);
    const nextSpecials: SpecialUpgradeLevels = {
      ...specialsRef.current,
      [id]: 1,
    };

    matterRef.current = nextMatter;
    specialsRef.current = nextSpecials;
    setMatter(nextMatter);
    setSpecialUpgrades(nextSpecials);
    setSpecialPulse((prev) => ({
      ...prev,
      [id]: prev[id] + 1,
    }));

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      'Unlocked',
      id === 'unmatterize'
        ? ['#e9d5ff', '#c084fc', '#a855f7', '#ffffff']
        : ['#ffffff', '#cbd5e1', '#94a3b8'],
      id === 'unmatterize'
        ? 'rgba(192, 132, 252, 0.9)'
        : 'rgba(255, 255, 255, 0.85)'
    );
  };

  const handleBuyFasterMatter = (
    bulk: boolean,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (specialsRef.current.unmatterize < 1) return;
    const current = fasterLevelRef.current;
    if (current >= FASTER_MATTER_MAX_LEVEL) return;

    let levelsToAdd = 1;
    let cost = getFasterMatterCost(current);

    if (bulk) {
      const bulkResult = computeFasterMatterBulkBuy(matterRef.current, current);
      if (bulkResult.levelsToBuy <= 0) return;
      levelsToAdd = bulkResult.levelsToBuy;
      cost = bulkResult.totalCost;
    } else if (!gteBigNum(matterRef.current, cost)) {
      return;
    }

    const nextMatter = spendCurrency(matterRef.current, cost);
    const nextLevel = Math.min(FASTER_MATTER_MAX_LEVEL, current + levelsToAdd);

    matterRef.current = nextMatter;
    fasterLevelRef.current = nextLevel;
    setMatter(nextMatter);
    setFasterLevel(nextLevel);
    setFasterPulse((prev) => prev + 1);

    const rect = event.currentTarget.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;

    spawnBurstVfx(
      originX,
      originY,
      levelsToAdd > 1 ? `+${levelsToAdd} Lv` : 'Faster!',
      ['#e9d5ff', '#c084fc', '#ffffff'],
      'rgba(192, 132, 252, 0.85)'
    );
  };

  const handleConfirmHardReset = () => {
    const freshTimestamp = Date.now();
    const resetUpgrades: UpgradeLevels = { expo: 0, generator: 0, duplicator: 0 };
    const resetAtomUpgrades: AtomUpgradeLevels = {
      atomizer: 0,
      atomMaker: 0,
      ultimacyAtom: 0,
      atomPassiveMaker: 0,
    };
    const resetSpecials: SpecialUpgradeLevels = {
      matterfication: 0,
      unmatterize: 0,
      mystery: 0,
    };
    const resetProtonUpgrades = createInitialProtonUpgrades();
    const resetNeutronUpgrades = createInitialNeutronUpgrades();
    const resetElectronCompleted = createInitialElectronCompleted();
    const resetReactorUpgrades = createInitialReactorUpgrades();

    matterRef.current = ZERO;
    atomsRef.current = ZERO;
    protonsRef.current = ZERO;
    neutronsRef.current = ZERO;
    electronsRef.current = ZERO;
    upgradesRef.current = resetUpgrades;
    atomUpgradesRef.current = resetAtomUpgrades;
    protonUpgradesRef.current = resetProtonUpgrades;
    neutronUpgradesRef.current = resetNeutronUpgrades;
    electronCompletedRef.current = resetElectronCompleted;
    reactorUpgradesRef.current = resetReactorUpgrades;
    activeResearchRef.current = null;
    specialsRef.current = resetSpecials;
    fasterLevelRef.current = 0;
    autoBuyRef.current = true;
    atomAutoBuyRef.current = true;
    pnAutoBuyRef.current = true;
    timeWarpRef.current = 1;
    adminMultiplierRef.current = 1;
    infiniteCurrenciesRef.current = false;

    setMatter(ZERO);
    setAtoms(ZERO);
    setProtons(ZERO);
    setNeutrons(ZERO);
    setElectrons(ZERO);
    setUpgrades(resetUpgrades);
    setAtomUpgrades(resetAtomUpgrades);
    setProtonUpgrades(resetProtonUpgrades);
    setNeutronUpgrades(resetNeutronUpgrades);
    setElectronCompleted(resetElectronCompleted);
    setReactorUpgrades(resetReactorUpgrades);
    setActiveResearch(null);
    setSpecialUpgrades(resetSpecials);
    setFasterLevel(0);
    setAutoBuyEnabled(true);
    setAutoCollectEnabled(true);
    setAtomAutoBuyEnabled(true);
    setPnAutoBuyEnabled(true);
    setUniverseBroken(false);
    setUniverseGlitchFixed(false);
    setChapter2Open(false);
    setIsBreakCutsceneOpen(false);
    setUniverseGlitchActive(false);
    setEvolutionBurst(null);
    setUniverseBreakNotice(null);
    setGameTimeSeconds(0);
    setSaveCreatedAt(freshTimestamp);
    setNowMs(freshTimestamp);
    setTimeWarp(1);
    setAdminMultiplier(1);
    setInfiniteCurrencies(false);
    setPulseTick(0);
    setUpgradePulse({ expo: 0, generator: 0, duplicator: 0 });
    setAtomUpgradePulse({
      atomizer: 0,
      atomMaker: 0,
      ultimacyAtom: 0,
      atomPassiveMaker: 0,
    });
    setSpecialPulse({ matterfication: 0, unmatterize: 0, mystery: 0 });
    setFasterPulse(0);
    setAtomPulse(0);
    setTotalClicks(0);
    setTotalAtomsCollected(0);
    setUnlockedAchievements([]);
    setAchievementRewards(rollRandomAchievementRewards());
    setAchievementToast(null);
    setConfirmingHardReset(false);
    setIsAdminUnlocked(false);
    setIsAdminPromptOpen(false);
    setAdminCodeInput('');
    setAdminCodeError('');
    evolutionTierRef.current = 0;
    singleCellRef.current = ZERO;
    const resetCellUpgrades = createInitialSingleCellUpgrades();
    singleCellUpgradesRef.current = resetCellUpgrades;
    const resetTree = createInitialTreeOfLife();
    treeOfLifeRef.current = resetTree;
    treeBonusesRef.current = computeTreeOfLifeBonuses(resetTree);
    setEvolutionTier(0);
    setSingleCellOrganisms(ZERO);
    setSingleCellUpgrades(resetCellUpgrades);
    setTreeOfLife(resetTree);
    setIsTreeOfLifeOpen(false);
    const resetMytosis = createInitialMytosisState();
    mytosisRef.current = resetMytosis;
    runeBonusesRef.current = computeRuneBonuses(resetMytosis.runeCopies);
    achievementMatterMultRef.current = 1;
    achievementGameSpeedRef.current = 1;
    achievementCh2MultRef.current = 1;
    electronMatterMultRef.current = ONE;
    reactorMatterMultRef.current = ONE;
    autoRollAccumRef.current = 0;
    const resetHyperGrowth = createInitialHyperGrowthState();
    hyperGrowthRef.current = resetHyperGrowth;
    infinityUnlockedRef.current = false;
    infinitiesRef.current = 0;
    if (tier6CrackTimerRef.current !== null) {
      window.clearTimeout(tier6CrackTimerRef.current);
      tier6CrackTimerRef.current = null;
    }
    if (tier6ImpactTimerRef.current !== null) {
      window.clearTimeout(tier6ImpactTimerRef.current);
      tier6ImpactTimerRef.current = null;
    }
    stopInfinityMusic();
    setInfinityUnlocked(false);
    setInfinities(0);
    setIsInfinityCutsceneOpen(false);
    setIsInfiniteSealsOpen(false);
    setTreeBtnCracked(false);
    setTreeBtnImpactPulse(false);
    setHyperGrowth(resetHyperGrowth);
    setMytosis(resetMytosis);
    setLastRunePull(null);
    setRecentRunePulls([]);
  };

  // Chapter 2 Evolution Reset: resets EVERYTHING in Chapter 1 & Chapter 2
  // (incl. Mytosis, Runes, Mytosis Upgrades & Heavenly Tree levels) EXCEPT base Tree of Life, Big Bang & Hyper-Growth Ascension
  const handleEvolve = () => {
    const nextTier = getNextEvolutionTier(evolutionTierRef.current);
    if (!nextTier) return;
    if (!gteBigNum(matterRef.current, nextTier.cost)) return;
    if (nextTier.tier === 5) {
      const hg = hyperGrowthRef.current;
      const hgReady =
        hg.exponent >= 1500 && hg.tetration >= 1500 && hg.pentation >= 1500;
      const sentDefs = RUNE_DEFINITIONS.filter((d) => d.rarity === 'Sentiental');
      const sentReady = sentDefs.every(
        (d) =>
          getRuneLevelProgress(
            d,
            mytosisRef.current.runeCopies[d.id],
            mytosisRef.current.enchantLevel,
            mytosisRef.current.enchantedHits?.[d.id] ?? 0,
            mytosisRef.current.absoluteEnchantLevel
          ).level >= d.maxLevel
      );
      if (!hgReady || !sentReady) return;
    }

    const resetUpgrades: UpgradeLevels = { expo: 0, generator: 0, duplicator: 0 };
    const resetAtomUpgrades: AtomUpgradeLevels = {
      atomizer: 0,
      atomMaker: 0,
      ultimacyAtom: 0,
      atomPassiveMaker: 0,
    };
    const resetSpecials: SpecialUpgradeLevels = {
      matterfication: 0,
      unmatterize: 0,
      mystery: 0,
    };
    const resetProtonUpgrades = createInitialProtonUpgrades();
    const resetNeutronUpgrades = createInitialNeutronUpgrades();
    const resetElectronCompleted = createInitialElectronCompleted();
    const resetReactorUpgrades = createInitialReactorUpgrades();
    const resetCellUpgrades = createInitialSingleCellUpgrades();
    const resetMytosis = createInitialMytosisState();

    // Preserve automateCh1 and the 14 base Tree of Life branches, strip Tree of Heavens & Infirmary,
    // and keep Roots of Infinity permanently unlocked once Infinity has been completed.
    const clampedBranches = createInitialTreeBranches();
    for (const def of TREE_BRANCH_DEFINITIONS) {
      if (def.isInfinity) {
        clampedBranches[def.id] = infinityUnlockedRef.current ? 1 : 0;
      } else if (def.isHeavenly || def.isInfirmary) {
        clampedBranches[def.id] = 0;
      } else {
        clampedBranches[def.id] = Math.min(
          def.maxLevel,
          Math.max(0, Math.floor(treeOfLifeRef.current.branches[def.id] ?? 0))
        );
      }
    }
    const preservedBaseTree: TreeOfLifeLevels = {
      automateCh1: treeOfLifeRef.current.automateCh1,
      branches: clampedBranches,
    };

    matterRef.current = ZERO;
    atomsRef.current = ZERO;
    protonsRef.current = ZERO;
    neutronsRef.current = ZERO;
    electronsRef.current = ZERO;
    upgradesRef.current = resetUpgrades;
    atomUpgradesRef.current = resetAtomUpgrades;
    protonUpgradesRef.current = resetProtonUpgrades;
    neutronUpgradesRef.current = resetNeutronUpgrades;
    electronCompletedRef.current = resetElectronCompleted;
    reactorUpgradesRef.current = resetReactorUpgrades;
    activeResearchRef.current = null;
    specialsRef.current = resetSpecials;
    fasterLevelRef.current = 0;
    singleCellRef.current = ZERO;
    singleCellUpgradesRef.current = resetCellUpgrades;
    treeOfLifeRef.current = preservedBaseTree;
    treeBonusesRef.current = computeTreeOfLifeBonuses(preservedBaseTree, false);
    mytosisRef.current = resetMytosis;
    runeBonusesRef.current = computeRuneBonuses(resetMytosis.runeCopies);
    electronMatterMultRef.current = ONE;
    reactorMatterMultRef.current = ONE;
    autoRollAccumRef.current = 0;
    evolutionTierRef.current = nextTier.tier;

    setMatter(ZERO);
    setAtoms(ZERO);
    setProtons(ZERO);
    setNeutrons(ZERO);
    setElectrons(ZERO);
    setUpgrades(resetUpgrades);
    setAtomUpgrades(resetAtomUpgrades);
    setProtonUpgrades(resetProtonUpgrades);
    setNeutronUpgrades(resetNeutronUpgrades);
    setElectronCompleted(resetElectronCompleted);
    setReactorUpgrades(resetReactorUpgrades);
    setActiveResearch(null);
    setSpecialUpgrades(resetSpecials);
    setFasterLevel(0);
    setSingleCellOrganisms(ZERO);
    setSingleCellUpgrades(resetCellUpgrades);
    setTreeOfLife(preservedBaseTree);
    setMytosis(resetMytosis);
    setLastRunePull(null);
    setRecentRunePulls([]);
    setIsTreeOfLifeOpen(false);
    setEvolutionTier(nextTier.tier);
    if (nextTier.tier === 6 && !infinityUnlockedRef.current) {
      setTreeBtnCracked(false);
      preloadGlassBreakingSound();
      if (tier6CrackTimerRef.current !== null) {
        window.clearTimeout(tier6CrackTimerRef.current);
      }
      if (tier6ImpactTimerRef.current !== null) {
        window.clearTimeout(tier6ImpactTimerRef.current);
      }
      tier6CrackTimerRef.current = window.setTimeout(() => {
        tier6CrackTimerRef.current = null;
        playGlassBreakingSound(0.72);
        setTreeBtnCracked(true);
        setTreeBtnImpactPulse(true);
        tier6ImpactTimerRef.current = window.setTimeout(() => {
          tier6ImpactTimerRef.current = null;
          setTreeBtnImpactPulse(false);
        }, 700);
      }, 5000);
    }
    // Evolution fixes the post-Big-Bang glitchy numbers without resetting the Big Bang itself
    setUniverseGlitchFixed(true);
    setUniverseGlitchActive(false);
    setEvolutionBurst({ id: Date.now(), tier: nextTier.tier });
    setPulseTick(0);
    setAtomPulse(0);
  };

  const handleBuySingleCellUpgrade = (id: SingleCellUpgradeId) => {
    const def = SINGLE_CELL_UPGRADE_DEFINITIONS.find((u) => u.id === id);
    if (!def) return;
    const currentLevel = singleCellUpgradesRef.current[id];
    const maxLevel = getEffectiveSingleCellUpgradeMaxLevel(
      def,
      mytosisRef.current.absoluteCellsLevel
    );
    if (currentLevel >= maxLevel) return;
    const cost = getSingleCellUpgradeCost(id, currentLevel);
    if (!infiniteCurrenciesRef.current && !gteBigNum(singleCellRef.current, cost)) {
      return;
    }

    const nextBalance = spendCurrency(singleCellRef.current, cost);
    const nextUpgrades: SingleCellUpgradeLevels = {
      ...singleCellUpgradesRef.current,
      [id]: currentLevel + 1,
    };

    singleCellRef.current = nextBalance;
    singleCellUpgradesRef.current = nextUpgrades;
    setSingleCellOrganisms(nextBalance);
    setSingleCellUpgrades(nextUpgrades);
  };

  const handleBuyMaxSingleCellUpgrade = (id: SingleCellUpgradeId) => {
    const def = SINGLE_CELL_UPGRADE_DEFINITIONS.find((u) => u.id === id);
    if (!def) return;
    const currentLevel = singleCellUpgradesRef.current[id];
    const maxLevel = getEffectiveSingleCellUpgradeMaxLevel(
      def,
      mytosisRef.current.absoluteCellsLevel
    );
    const { levels, totalCost } = getSingleCellUpgradeBuyMax(
      id,
      currentLevel,
      maxLevel,
      singleCellRef.current,
      infiniteCurrenciesRef.current
    );
    if (levels <= 0) return;

    const nextBalance = spendCurrency(singleCellRef.current, totalCost);
    const nextUpgrades: SingleCellUpgradeLevels = {
      ...singleCellUpgradesRef.current,
      [id]: currentLevel + levels,
    };

    singleCellRef.current = nextBalance;
    singleCellUpgradesRef.current = nextUpgrades;
    setSingleCellOrganisms(nextBalance);
    setSingleCellUpgrades(nextUpgrades);
  };

  const handleBuyTreeOfLife = (id: TreeOfLifeUpgradeId) => {
    const def = TREE_OF_LIFE_UPGRADES.find((u) => u.id === id);
    if (!def) return;
    if (treeOfLifeRef.current[id]) return;
    if (!infiniteCurrenciesRef.current && !gteBigNum(singleCellRef.current, def.cost)) {
      return;
    }

    const nextBalance = spendCurrency(singleCellRef.current, def.cost);
    const nextTree: TreeOfLifeLevels = {
      ...treeOfLifeRef.current,
      [id]: true,
    };

    singleCellRef.current = nextBalance;
    treeOfLifeRef.current = nextTree;
    setSingleCellOrganisms(nextBalance);
    setTreeOfLife(nextTree);
  };

  const handleBuyTreeBranch = (id: TreeBranchId, requestedLevels: number) => {
    const def = TREE_BRANCH_DEFINITIONS.find((b) => b.id === id);
    if (!def) return;
    if (def.isHeavenly && !mytosisRef.current.treeOfHeavensUnlocked) return;
    if (def.isInfirmary && !mytosisRef.current.infirmaryUnlocked) return;
    if (def.isInfinity && evolutionTierRef.current < 6) return;
    const rawLevel = treeOfLifeRef.current.branches[id] ?? 0;
    const currentLevel =
      Number.isFinite(rawLevel) && rawLevel > 0 ? Math.floor(rawLevel) : 0;
    const effectiveMax = getEffectiveTreeBranchMaxLevel(
      def,
      mytosisRef.current.treeOfHeavensUnlocked
    );
    if (currentLevel >= effectiveMax) return;
    const maxInfo = getTreeBranchBuyMax(
      def,
      currentLevel,
      singleCellRef.current,
      infiniteCurrenciesRef.current,
      effectiveMax
    );
    const safeRequested =
      Number.isFinite(requestedLevels) && requestedLevels > 0
        ? Math.floor(requestedLevels)
        : 0;
    const safeMaxLevels =
      Number.isFinite(maxInfo.levels) && maxInfo.levels > 0
        ? Math.floor(maxInfo.levels)
        : 0;
    const levelsToBuy = Math.min(safeRequested, safeMaxLevels);
    if (!Number.isFinite(levelsToBuy) || levelsToBuy <= 0) return;

    let totalCost = getTreeBranchCost(def, currentLevel);
    if (!infiniteCurrenciesRef.current) {
      if (levelsToBuy === safeMaxLevels) {
        totalCost = maxInfo.totalCost;
      } else if (levelsToBuy === 1) {
        totalCost = getTreeBranchCost(def, currentLevel);
      } else if (
        !def.costLogTable &&
        typeof def.costHyperExpBase !== 'number' &&
        (!def.costGrowthPerLevel || def.costGrowthPerLevel <= 1)
      ) {
        totalCost = mulBigNum(def.fixedCost, fromNumber(levelsToBuy));
      } else {
        totalCost = ZERO;
        for (let i = 0; i < levelsToBuy; i++) {
          totalCost = addBigNum(totalCost, getTreeBranchCost(def, currentLevel + i));
        }
      }
    }
    const nextBalance = spendCurrency(singleCellRef.current, totalCost);
    const nextLevel = Math.min(effectiveMax, currentLevel + levelsToBuy);
    const nextTree: TreeOfLifeLevels = {
      ...treeOfLifeRef.current,
      branches: {
        ...treeOfLifeRef.current.branches,
        [id]: nextLevel,
      },
    };

    singleCellRef.current = nextBalance;
    treeOfLifeRef.current = nextTree;
    setSingleCellOrganisms(nextBalance);
    setTreeOfLife(nextTree);
  };

  // Chapter 2 Mytosis reset: resets Single Cells, 3 Cell upgrades, and Tree of Life branches
  // Preserves Evolution tier, Chapter 1, automateCh1, Achievements, Settings, and Mytosis/Runes
  const handleMytosisReset = () => {
    if (evolutionTierRef.current < 2) return;
    const resetInfo = getMulticellsOnReset(
      singleCellRef.current,
      runeBonusesRef.current,
      adminMultiplierRef.current,
      getEvolutionTierExponents(evolutionTierRef.current).multicellExp
    );
    if (resetInfo.baseGain.mantissa <= 0) return;

    const currentMytosis = mytosisRef.current;
    const nextMytosis: MytosisState = {
      ...currentMytosis,
      multicells: addBigNum(currentMytosis.multicells, resetInfo.totalGain),
      totalResets: currentMytosis.totalResets + 1,
    };

    const resetCellUpgrades = createInitialSingleCellUpgrades();
    const resetBranches = createInitialTreeBranches();
    if (infinityUnlockedRef.current) {
      resetBranches[INFINITY_TREE_BRANCH_ID] = 1;
    }
    const resetTree: TreeOfLifeLevels = {
      automateCh1: treeOfLifeRef.current.automateCh1,
      branches: resetBranches,
    };

    singleCellRef.current = ZERO;
    singleCellUpgradesRef.current = resetCellUpgrades;
    treeOfLifeRef.current = resetTree;
    mytosisRef.current = nextMytosis;

    setSingleCellOrganisms(ZERO);
    setSingleCellUpgrades(resetCellUpgrades);
    setTreeOfLife(resetTree);
    setMytosis(nextMytosis);
    setIsTreeOfLifeOpen(false);
  };

  const executeRuneRolls = (actions: number, batchMult = 1) => {
    if (evolutionTierRef.current < 2 || actions <= 0) return;
    const cur = mytosisRef.current;
    let workingMulticells = cur.multicells;
    let workingTotalRolls = cur.totalRolls;
    const workingCopies = { ...cur.runeCopies };
    const workingEnchantedHits = { ...cur.enchantedHits };
    const workingSecretPity = { ...(cur.secretPityRolls ?? {}) };
    const adminMultBN = fromNumber(Math.max(1, adminMultiplierRef.current));
    const safeBatchMult = Math.max(1, Math.floor(batchMult));
    const baseRollSpeed = Math.max(1, getRuneSpeed(cur.runeForgerLevel));
    const rollsBulkExp = getRollsBulkExponent(cur.rollsBulkLevel ?? 0);
    const rollsBulkMult =
      rollsBulkExp <= 1
        ? 1
        : Math.min(1e12, Math.pow(baseRollSpeed, rollsBulkExp - 1));
    const baseSingleRollBulk = mulBigNum(
      getRuneBulk(cur.runeMasterLevel),
      adminMultBN
    );
    const baseLuck = mulBigNum(getRuneLuck(cur.runeLotteryLevel), adminMultBN);
    const singleRollBulk =
      runeBonusesRef.current.bulkExp > 1
        ? powBigNum(baseSingleRollBulk, runeBonusesRef.current.bulkExp)
        : baseSingleRollBulk;
    const luck =
      runeBonusesRef.current.luckExp > 1
        ? powBigNum(baseLuck, runeBonusesRef.current.luckExp)
        : baseLuck;
    const pulls: Array<RunePullResult & { rollKey: number }> = [];
    const secretDefs =
      evolutionTierRef.current >= 5
        ? RUNE_DEFINITIONS.filter((d) => d.rarity === 'Secretency')
        : [];
    const sentBonusHitsCap = getSentientalTotalBonusHitsNeeded(
      cur.absoluteEnchantLevel ?? 0
    );

    for (let i = 0; i < actions; i++) {
      let actionMult = safeBatchMult;
      if (!infiniteCurrenciesRef.current) {
        if (!gteBigNum(workingMulticells, ONE)) {
          break;
        }
        const actionCostBN = fromNumber(actionMult);
        if (!gteBigNum(workingMulticells, actionCostBN)) {
          const affordable = Math.floor(
            !isLayeredBigNum(workingMulticells) && workingMulticells.exponent < 15
              ? workingMulticells.mantissa *
                  Math.pow(10, workingMulticells.exponent)
              : actionMult
          );
          actionMult = Math.max(1, Math.min(actionMult, affordable));
        }
        workingMulticells = spendCurrency(
          workingMulticells,
          fromNumber(actionMult)
        );
      }

      const rollBulk =
        actionMult === 1
          ? singleRollBulk
          : mulBigNum(singleRollBulk, fromNumber(actionMult));
      const isFirstRoll = workingTotalRolls.mantissa <= 0;
      const batch = rollRuneBatch(
        isFirstRoll,
        rollBulk,
        luck,
        evolutionTierRef.current
      );
      if (batch.length === 0) break;

      workingTotalRolls = addBigNum(workingTotalRolls, rollBulk);
      const enchantedHitGain = Math.max(
        1,
        Math.min(
          1e12,
          Math.floor(
            actionMult * Math.max(1, adminMultiplierRef.current) * rollsBulkMult
          )
        )
      );

      for (const item of batch) {
        const def = RUNE_DEFINITION_MAP[item.runeId];
        const prevCopies = workingCopies[item.runeId] ?? ZERO;
        const prevHits = workingEnchantedHits[item.runeId] ?? 0;
        const prevBaseLevel = getRuneLevelProgress(def, prevCopies, 0).level;
        const prevLevel = getRuneLevelProgress(
          def,
          prevCopies,
          cur.enchantLevel,
          prevHits,
          cur.absoluteEnchantLevel ?? 0
        ).level;
        const nextCopies = addBigNum(prevCopies, item.count);
        let nextHits = prevHits;
        const isSecretRune =
          def.rarity === 'Secretency' || Boolean(def.unaffectedByBulkAndLuck);
        if (
          !isSecretRune &&
          typeof def.targetTotalHits === 'number' &&
          def.targetTotalHits > 0
        ) {
          const totalCap =
            def.rarity === 'Sentiental'
              ? def.targetTotalHits + sentBonusHitsCap
              : def.targetTotalHits;
          if (prevHits < totalCap) {
            // Rolls Bulk boosts every non-secret rune's rolls (Sentiental base + Absolute Enchant).
            nextHits = Math.min(totalCap, prevHits + enchantedHitGain);
            workingEnchantedHits[item.runeId] = nextHits;
          }
        } else if (
          !isSecretRune &&
          !def.excludeFromEnchant &&
          cur.enchantLevel > 0 &&
          prevBaseLevel >= def.maxLevel
        ) {
          const capHits = getTotalEnchantedHitsNeeded(def, cur.enchantLevel);
          if (prevHits < capHits) {
            nextHits = Math.min(capHits, prevHits + enchantedHitGain);
            workingEnchantedHits[item.runeId] = nextHits;
          }
        }
        const nextLevel = getRuneLevelProgress(
          def,
          nextCopies,
          cur.enchantLevel,
          nextHits,
          cur.absoluteEnchantLevel ?? 0
        ).level;
        workingCopies[item.runeId] = nextCopies;
        rollKeyRef.current += 1;

        pulls.push({
          runeId: item.runeId,
          amount: item.count,
          isNew: prevCopies.mantissa <= 0,
          leveledUp: prevCopies.mantissa > 0 && nextLevel > prevLevel,
          newLevel: nextLevel,
          totalCopies: nextCopies,
          rollKey: rollKeyRef.current,
        });
      }

      // Secretency runes: completely unaffected by Rune Bulk, Rune Luck, and Rune Enchants.
      // Independent raw chance per action + strict under-3-hour hard pity guarantee.
      if (secretDefs.length > 0) {
        const rawActionCount = Math.max(
          1,
          Math.floor(actionMult * Math.max(1, adminMultiplierRef.current))
        );
        for (const sDef of secretDefs) {
          const prevCopies = workingCopies[sDef.id] ?? ZERO;
          const owned = prevCopies.mantissa > 0;
          if (!owned) {
            const nextPity = (workingSecretPity[sDef.id] ?? 0) + rawActionCount;
            const p = 1 / Math.max(1, sDef.chanceDenom);
            const hitProb = -Math.expm1(rawActionCount * Math.log1p(-p));
            const pityHit =
              typeof sDef.secretPityMax === 'number' &&
              nextPity >= sDef.secretPityMax;
            if (pityHit || Math.random() < hitProb) {
              workingSecretPity[sDef.id] = 0;
              workingCopies[sDef.id] = ONE;
              workingEnchantedHits[sDef.id] = 1;
              rollKeyRef.current += 1;
              pulls.push({
                runeId: sDef.id,
                amount: ONE,
                isNew: true,
                leveledUp: false,
                newLevel: 1,
                totalCopies: ONE,
                rollKey: rollKeyRef.current,
              });
            } else {
              workingSecretPity[sDef.id] = nextPity;
            }
          } else {
            const prevHits = workingEnchantedHits[sDef.id] ?? 0;
            const capHits = sDef.targetTotalHits ?? 0;
            if (capHits > 0 && prevHits < capHits) {
              const prevLv = getRuneLevelProgress(sDef, prevCopies, 0, prevHits).level;
              const nextHits = Math.min(capHits, prevHits + rawActionCount);
              workingEnchantedHits[sDef.id] = nextHits;
              const nextLv = getRuneLevelProgress(sDef, prevCopies, 0, nextHits).level;
              if (nextLv > prevLv) {
                rollKeyRef.current += 1;
                pulls.push({
                  runeId: sDef.id,
                  amount: ONE,
                  isNew: false,
                  leveledUp: true,
                  newLevel: nextLv,
                  totalCopies: prevCopies,
                  rollKey: rollKeyRef.current,
                });
              }
            }
          }
        }
      }
    }

    if (pulls.length === 0) return;

    const nextMytosis: MytosisState = {
      ...cur,
      multicells: workingMulticells,
      totalRolls: workingTotalRolls,
      runeCopies: workingCopies,
      enchantedHits: workingEnchantedHits,
      secretPityRolls: workingSecretPity,
    };
    const nextBonuses = computeRuneBonuses(
      workingCopies,
      cur.enchantLevel,
      workingEnchantedHits,
      cur.absoluteEnchantLevel ?? 0
    );
    mytosisRef.current = nextMytosis;
    runeBonusesRef.current = nextBonuses;
    setMytosis(nextMytosis);

    // Highlight the rarest pull from the batch in the Altar orb
    let rarest = pulls[0];
    let rarestOrder = RUNE_DEFINITION_MAP[rarest.runeId].order;
    for (let i = 1; i < pulls.length; i++) {
      const ord = RUNE_DEFINITION_MAP[pulls[i].runeId].order;
      if (ord >= rarestOrder) {
        rarest = pulls[i];
        rarestOrder = ord;
      }
    }
    setLastRunePull(rarest);
    setRecentRunePulls((prev) =>
      [...pulls.slice().reverse(), ...prev].slice(0, 6)
    );
  };
  executeRuneRollsRef.current = executeRuneRolls;

  const handleRollRune = () => {
    executeRuneRolls(1);
  };

  const handleBuyAutomateRunes = () => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    if (cur.automateRunes) return;
    if (!infiniteCurrenciesRef.current && !gteBigNum(cur.multicells, AUTOMATE_RUNES_COST)) {
      return;
    }
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: spendCurrency(cur.multicells, AUTOMATE_RUNES_COST),
      automateRunes: true,
      autoRollEnabled: true,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleToggleAutoRoll = () => {
    const cur = mytosisRef.current;
    if (!cur.automateRunes) return;
    const nextMytosis: MytosisState = {
      ...cur,
      autoRollEnabled: !cur.autoRollEnabled,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyRuneUpgrade = (id: RuneUpgradeId, buyMax: boolean) => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    const curLv = id === 'master' ? cur.runeMasterLevel : cur.runeLotteryLevel;
    if (curLv >= RUNE_UPGRADE_MAX_LEVEL) return;

    let buyCount = 0;
    let totalCost = ZERO;
    if (buyMax) {
      if (infiniteCurrenciesRef.current) {
        buyCount = RUNE_UPGRADE_MAX_LEVEL - curLv;
        totalCost = ZERO;
      } else {
        const info = getRuneUpgradeBuyMax(id, curLv, cur.multicells);
        buyCount = info.count;
        totalCost = info.totalCost;
      }
    } else {
      const nextCost = getRuneUpgradeCost(id, curLv);
      if (!infiniteCurrenciesRef.current && !gteBigNum(cur.multicells, nextCost)) {
        return;
      }
      buyCount = 1;
      totalCost = nextCost;
    }

    if (buyCount <= 0) return;

    const nextLv = Math.min(RUNE_UPGRADE_MAX_LEVEL, curLv + buyCount);
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: spendCurrency(cur.multicells, totalCost),
      runeMasterLevel: id === 'master' ? nextLv : cur.runeMasterLevel,
      runeLotteryLevel: id === 'lottery' ? nextLv : cur.runeLotteryLevel,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyRuneForger = (buyMax: boolean) => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    const curLv = cur.runeForgerLevel;
    if (curLv >= RUNE_FORGER_MAX_LEVEL) return;

    let buyCount = 0;
    let totalCost = ZERO;
    if (buyMax) {
      if (infiniteCurrenciesRef.current) {
        buyCount = RUNE_FORGER_MAX_LEVEL - curLv;
        totalCost = ZERO;
      } else {
        const info = getRuneForgerBuyMax(curLv, cur.multicells);
        buyCount = info.count;
        totalCost = info.totalCost;
      }
    } else {
      const nextCost = getRuneForgerCost(curLv);
      if (!infiniteCurrenciesRef.current && !gteBigNum(cur.multicells, nextCost)) {
        return;
      }
      buyCount = 1;
      totalCost = nextCost;
    }

    if (buyCount <= 0) return;

    const nextMytosis: MytosisState = {
      ...cur,
      multicells: spendCurrency(cur.multicells, totalCost),
      runeForgerLevel: Math.min(RUNE_FORGER_MAX_LEVEL, curLv + buyCount),
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyAutoScUpgrades = () => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    if (cur.autoScUpgradesUnlocked) return;
    if (
      !infiniteCurrenciesRef.current &&
      !gteBigNum(cur.multicells, AUTO_SC_UPGRADES_COST)
    ) {
      return;
    }
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: spendCurrency(cur.multicells, AUTO_SC_UPGRADES_COST),
      autoScUpgradesUnlocked: true,
      autoScUpgradesEnabled: true,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleToggleAutoScUpgrades = () => {
    const cur = mytosisRef.current;
    if (!cur.autoScUpgradesUnlocked) return;
    const nextMytosis: MytosisState = {
      ...cur,
      autoScUpgradesEnabled: !cur.autoScUpgradesEnabled,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyAutoTree = () => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    if (cur.autoTreeUnlocked) return;
    if (!infiniteCurrenciesRef.current && !gteBigNum(cur.multicells, AUTO_TREE_COST)) {
      return;
    }
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: spendCurrency(cur.multicells, AUTO_TREE_COST),
      autoTreeUnlocked: true,
      autoTreeEnabled: true,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleToggleAutoTree = () => {
    const cur = mytosisRef.current;
    if (!cur.autoTreeUnlocked) return;
    const nextMytosis: MytosisState = {
      ...cur,
      autoTreeEnabled: !cur.autoTreeEnabled,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyEnchant = (buyMax: boolean) => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    if (cur.enchantLevel >= ENCHANT_MAX_LEVEL) return;
    const countInfo = buyMax
      ? getEnchantBuyMax(
          cur.enchantLevel,
          cur.multicells,
          infiniteCurrenciesRef.current
        )
      : (() => {
          const cost = getEnchantCost(cur.enchantLevel);
          if (
            !infiniteCurrenciesRef.current &&
            !gteBigNum(cur.multicells, cost)
          ) {
            return { count: 0, totalCost: ZERO };
          }
          return { count: 1, totalCost: cost };
        })();
    if (countInfo.count <= 0) return;
    const nextEnchantLevel = Math.min(
      ENCHANT_MAX_LEVEL,
      cur.enchantLevel + countInfo.count
    );
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: infiniteCurrenciesRef.current
        ? cur.multicells
        : spendCurrency(cur.multicells, countInfo.totalCost),
      enchantLevel: nextEnchantLevel,
    };
    mytosisRef.current = nextMytosis;
    runeBonusesRef.current = computeRuneBonuses(
      nextMytosis.runeCopies,
      nextEnchantLevel,
      nextMytosis.enchantedHits,
      nextMytosis.absoluteEnchantLevel ?? 0
    );
    setMytosis(nextMytosis);
  };

  const handleBuyAbsoluteCells = (buyMax: boolean) => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    if (cur.absoluteCellsLevel >= ABSOLUTE_CELLS_MAX_LEVEL) return;
    const countInfo = buyMax
      ? getAbsoluteCellsBuyMax(
          cur.absoluteCellsLevel,
          cur.multicells,
          infiniteCurrenciesRef.current
        )
      : (() => {
          const cost = getAbsoluteCellsCost(cur.absoluteCellsLevel);
          if (
            !infiniteCurrenciesRef.current &&
            !gteBigNum(cur.multicells, cost)
          ) {
            return { count: 0, totalCost: ZERO };
          }
          return { count: 1, totalCost: cost };
        })();
    if (countInfo.count <= 0) return;
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: infiniteCurrenciesRef.current
        ? cur.multicells
        : spendCurrency(cur.multicells, countInfo.totalCost),
      absoluteCellsLevel: Math.min(
        ABSOLUTE_CELLS_MAX_LEVEL,
        cur.absoluteCellsLevel + countInfo.count
      ),
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyTreeOfHeavens = () => {
    if (evolutionTierRef.current < 2) return;
    const cur = mytosisRef.current;
    if (cur.treeOfHeavensUnlocked) return;
    if (
      !infiniteCurrenciesRef.current &&
      !gteBigNum(cur.multicells, TREE_OF_HEAVENS_COST)
    ) {
      return;
    }
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: infiniteCurrenciesRef.current
        ? cur.multicells
        : spendCurrency(cur.multicells, TREE_OF_HEAVENS_COST),
      treeOfHeavensUnlocked: true,
    };
    mytosisRef.current = nextMytosis;
    treeBonusesRef.current = computeTreeOfLifeBonuses(
      treeOfLifeRef.current,
      true,
      nextMytosis.infirmaryUnlocked
    );
    setMytosis(nextMytosis);
  };

  const handleBuyAbsoluteEnchant = (buyMax: boolean) => {
    if (evolutionTierRef.current < 5) return;
    const cur = mytosisRef.current;
    const curLv = cur.absoluteEnchantLevel ?? 0;
    if (curLv >= ABSOLUTE_ENCHANT_MAX_LEVEL) return;
    const countInfo = buyMax
      ? getAbsoluteEnchantBuyMax(
          curLv,
          cur.multicells,
          infiniteCurrenciesRef.current
        )
      : (() => {
          const cost = getAbsoluteEnchantCost(curLv);
          if (
            !infiniteCurrenciesRef.current &&
            !gteBigNum(cur.multicells, cost)
          ) {
            return { count: 0, totalCost: ZERO };
          }
          return { count: 1, totalCost: cost };
        })();
    if (countInfo.count <= 0) return;
    const nextLv = Math.min(ABSOLUTE_ENCHANT_MAX_LEVEL, curLv + countInfo.count);
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: infiniteCurrenciesRef.current
        ? cur.multicells
        : spendCurrency(cur.multicells, countInfo.totalCost),
      absoluteEnchantLevel: nextLv,
    };
    mytosisRef.current = nextMytosis;
    runeBonusesRef.current = computeRuneBonuses(
      nextMytosis.runeCopies,
      nextMytosis.enchantLevel,
      nextMytosis.enchantedHits,
      nextLv
    );
    setMytosis(nextMytosis);
  };

  const handleBuyRollsBulk = (buyMax: boolean) => {
    if (evolutionTierRef.current < 5) return;
    const cur = mytosisRef.current;
    const curLv = cur.rollsBulkLevel ?? 0;
    if (curLv >= ROLLS_BULK_MAX_LEVEL) return;
    const countInfo = buyMax
      ? getRollsBulkBuyMax(
          curLv,
          cur.multicells,
          infiniteCurrenciesRef.current
        )
      : (() => {
          const cost = getRollsBulkCost(curLv);
          if (
            !infiniteCurrenciesRef.current &&
            !gteBigNum(cur.multicells, cost)
          ) {
            return { count: 0, totalCost: ZERO };
          }
          return { count: 1, totalCost: cost };
        })();
    if (countInfo.count <= 0) return;
    const nextLv = Math.min(ROLLS_BULK_MAX_LEVEL, curLv + countInfo.count);
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: infiniteCurrenciesRef.current
        ? cur.multicells
        : spendCurrency(cur.multicells, countInfo.totalCost),
      rollsBulkLevel: nextLv,
    };
    mytosisRef.current = nextMytosis;
    setMytosis(nextMytosis);
  };

  const handleBuyInfirmary = () => {
    if (evolutionTierRef.current < 5) return;
    const cur = mytosisRef.current;
    if (cur.infirmaryUnlocked) return;
    if (
      !infiniteCurrenciesRef.current &&
      !gteBigNum(cur.multicells, INFIRMARY_COST)
    ) {
      return;
    }
    const nextMytosis: MytosisState = {
      ...cur,
      multicells: infiniteCurrenciesRef.current
        ? cur.multicells
        : spendCurrency(cur.multicells, INFIRMARY_COST),
      infirmaryUnlocked: true,
    };
    mytosisRef.current = nextMytosis;
    treeBonusesRef.current = computeTreeOfLifeBonuses(
      treeOfLifeRef.current,
      nextMytosis.treeOfHeavensUnlocked,
      true
    );
    setMytosis(nextMytosis);
  };

  const handleBuyHyperGrowth = useCallback(
    (id: HyperGrowthId, buyMax = false) => {
      if (evolutionTierRef.current < 3) return;
      const hgPrereqs = hyperGrowthPrereqsRef.current;
      if (!isHyperGrowthMilestoneMet(id, hgPrereqs)) return;
      const cur = hyperGrowthRef.current;
      const lv = cur[id];
      const curCharge = cur.chargeSec[id] ?? 0;
      const tier5Unlocked = Boolean(hgPrereqs.tier5EverythingMaxed);
      if (lv >= HYPER_GROWTH_TIER5_GATE_LEVEL && !tier5Unlocked) return;

      if (buyMax) {
        const info = getHyperGrowthBuyMax(
          id,
          lv,
          curCharge,
          singleCellRef.current,
          infiniteCurrenciesRef.current,
          25_000,
          tier5Unlocked
        );
        if (info.levels <= 0) return;
        if (!infiniteCurrenciesRef.current) {
          const nextSc = subBigNum(singleCellRef.current, info.totalCost);
          singleCellRef.current = nextSc;
          setSingleCellOrganisms(nextSc);
        }
        const nextHg: HyperGrowthState = {
          ...cur,
          [id]: lv + info.levels,
          chargeSec: {
            ...cur.chargeSec,
            [id]: info.remainingChargeSec,
          },
        };
        hyperGrowthRef.current = nextHg;
        setHyperGrowth(nextHg);
        return;
      }

      const cost = getHyperGrowthScCost(id, lv);
      const dur = getHyperGrowthLevelDurationSec(lv);
      const band = getHyperGrowthBandInfo(lv);
      let nextChargeSec = Math.min(curCharge, band.remainingSec);
      if (!infiniteCurrenciesRef.current) {
        if (!gteBigNum(singleCellRef.current, cost)) return;
        if (nextChargeSec + 0.05 < dur) return;
        const nextSc = subBigNum(singleCellRef.current, cost);
        singleCellRef.current = nextSc;
        setSingleCellOrganisms(nextSc);
        nextChargeSec = Math.max(0, nextChargeSec - dur);
      }
      if (lv + 1 >= band.end) {
        nextChargeSec = 0;
      }
      const nextHg: HyperGrowthState = {
        ...cur,
        [id]: lv + 1,
        chargeSec: {
          ...cur.chargeSec,
          [id]: nextChargeSec,
        },
      };
      hyperGrowthRef.current = nextHg;
      setHyperGrowth(nextHg);
    },
    []
  );

  const handleAdminSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (verifyAdminCode(adminCodeInput)) {
      setIsAdminUnlocked(true);
      setIsAdminPromptOpen(false);
      setAdminCodeError('');
      setAdminCodeInput('');
    } else {
      setAdminCodeError('Incorrect code');
    }
  };

  const handleTimeWarpChange = (rawVal: number) => {
    if (!isAdminUnlocked) return;
    if (!Number.isFinite(rawVal)) return;
    const clamped = Math.min(100_000, Math.max(1, Math.round(rawVal)));
    setTimeWarp(clamped);
  };

  // Activate global glitch number formatting synchronously when Chapter 1 is viewed post-break
  setUniverseGlitchActive(universeBroken && !universeGlitchFixed && !chapter2Open);

  const formattedMatter = formatMatter(matter, notation);
  const formattedRate = formatMatter(matterPerSecond, notation);
  const formattedClickGain = formatMatter(clickGain, notation);
  const duplicatorMult = getDuplicatorMultiplier(upgrades.duplicator);
  const fasterMult = getFasterMatterMultiplier(fasterLevel);
  const totalMultiplier = mulBigNum(duplicatorMult, fasterMult);
  const fasterCost = getFasterMatterCost(fasterLevel);
  const fasterNextStep = getFasterMatterNextStep(fasterLevel);
  const fasterBulk = useMemo(
    () => computeFasterMatterBulkBuy(matter, fasterLevel),
    [matter, fasterLevel]
  );
  const realTimeSeconds = Math.max(0, (nowMs - saveCreatedAt) / 1000);
  const unmatterizeUnlocked = specialUpgrades.unmatterize >= 1;

  return (
    <main
      id="game-root"
      className={`relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden px-4 pt-24 pb-10 text-slate-100 antialiased sm:px-6 sm:pt-20 ${
        chapter2Open ? 'chapter2-earth-bg' : 'game-canvas-bg'
      }`}
    >
      {/* Top-Left Black Matter HUD + Brown "chapter 2?..." button once universe is broken */}
      {!chapter2Open && (
        <div
          className={`fixed top-4 left-4 z-20 flex flex-col items-start gap-2 sm:top-5 sm:left-5 ${
            isBreakCutsceneOpen && !universeBroken
              ? 'universe-collapsing-stage'
              : ''
          }`}
        >
          <section
            aria-label="Matter balance"
            className="relative overflow-hidden rounded-2xl border border-purple-300/22 bg-[#07050c]/88 px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_16px_38px_rgba(0,0,0,0.72),0_0_28px_rgba(147,51,234,0.12)] backdrop-blur-md"
          >
            {pulseTick > 0 && (
              <span
                key={`flash-${pulseTick}`}
                aria-hidden="true"
                className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-transparent via-purple-400/20 to-transparent"
              />
            )}
            <div className="relative flex items-baseline gap-3.5">
              <span className="font-display text-xs font-semibold tracking-wider text-purple-200/70 uppercase">
                Matter
              </span>
              <span
                key={`count-${pulseTick}`}
                className={`font-['JetBrains_Mono'] text-xl font-semibold tabular-nums text-purple-50 sm:text-2xl ${
                  pulseTick > 0 ? 'animate-counter-pop' : ''
                }`}
              >
                {formattedMatter}
              </span>
            </div>
            {upgrades.generator > 0 && (
              <p className="relative mt-0.5 font-['JetBrains_Mono'] text-[11px] tabular-nums text-purple-200/72">
                +{formattedRate}/s
              </p>
            )}
          </section>

          {universeBroken && (
            <button
              type="button"
              onClick={() => {
                setChapter2Open(true);
                setUniverseGlitchActive(false);
              }}
              className="min-h-[38px] cursor-pointer rounded-xl border border-amber-700/70 bg-gradient-to-br from-[#4a2e1b] via-[#5e3b24] to-[#2c1a0e] px-4 py-2 font-['JetBrains_Mono'] text-xs font-semibold tracking-wide text-amber-100 shadow-[inset_0_1px_0_rgba(253,230,138,0.22),0_10px_28px_rgba(0,0,0,0.75)] transition-[transform,filter,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-amber-500/80 hover:brightness-115 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/75 whitespace-nowrap"
            >
              chapter 2?...
            </button>
          )}
        </div>
      )}

      {/* Top-Right Bright Sun Options Button with Dropdown Tab (permanently overrides everything including Chapter 2) */}
      <div
        ref={optionsMenuRef}
        className="fixed top-4 right-4 z-[90] flex flex-col items-end gap-2 sm:top-5 sm:right-5"
      >
        <button
          type="button"
          onClick={(event) => {
            const nextOpen = !isOptionsOpen;
            setIsOptionsOpen(nextOpen);
            if (nextOpen) {
              const rect = event.currentTarget.getBoundingClientRect();
              const originX = event.clientX || rect.left + rect.width / 2;
              const originY = event.clientY || rect.top + rect.height / 2;
              spawnBurstVfx(
                originX,
                originY,
                null,
                ['#fef08a', '#fbbf24', '#fb923c', '#ffffff'],
                'rgba(251, 191, 36, 0.92)'
              );
            }
          }}
          aria-expanded={isOptionsOpen}
          aria-haspopup="menu"
          aria-controls="options-dropdown-panel"
          className="options-sun-btn flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-amber-100/90 bg-gradient-to-br from-yellow-200 via-amber-300 to-orange-400 px-4 py-2 font-display text-xs font-extrabold tracking-wide text-[#241102] transition-[transform,filter] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:brightness-108 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-100 focus-visible:ring-offset-2 focus-visible:ring-offset-[#160b24] sm:text-sm whitespace-nowrap shrink-0"
        >
          <Sun
            className="h-4 w-4 text-[#431407] drop-shadow-[0_0_6px_rgba(255,255,255,0.75)]"
            aria-hidden="true"
          />
          <span>Options</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#431407] transition-transform duration-150 ${
              isOptionsOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {isOptionsOpen && (
          <div
            id="options-dropdown-panel"
            role="menu"
            aria-label="Options menu"
            className="options-dropdown-tab flex min-w-[200px] flex-col gap-1.5 rounded-2xl border border-amber-200/32 bg-[#0b0806]/94 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_52px_rgba(0,0,0,0.86),0_0_32px_rgba(251,191,36,0.18)] backdrop-blur-md"
          >
            <button
              type="button"
              role="menuitem"
              onClick={(event) => {
                setIsOptionsOpen(false);
                const nextOpen = !isSettingsOpen;
                setIsSettingsOpen(nextOpen);
                setIsAchievementsOpen(false);
                setIsChangelogOpen(false);
                setConfirmingHardReset(false);
                if (nextOpen) {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const originX = event.clientX || rect.left + rect.width / 2;
                  const originY = event.clientY || rect.top + rect.height / 2;
                  spawnBurstVfx(
                    originX,
                    originY,
                    null,
                    ['#e9d5ff', '#c084fc', '#a855f7', '#ffffff'],
                    'rgba(192, 132, 252, 0.85)'
                  );
                }
              }}
              aria-expanded={isSettingsOpen}
              aria-controls="settings-panel"
              className="flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-purple-300/20 bg-purple-950/35 px-3 py-2 text-left text-xs font-medium text-slate-100 transition-[transform,border-color,background-color] duration-150 hover:border-purple-300/45 hover:bg-purple-900/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 whitespace-nowrap"
            >
              <Settings className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
              <span>Setting</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={(event) => {
                setIsOptionsOpen(false);
                const nextOpen = !isAchievementsOpen;
                setIsAchievementsOpen(nextOpen);
                setIsSettingsOpen(false);
                setIsChangelogOpen(false);
                setConfirmingHardReset(false);
                if (nextOpen) {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const originX = event.clientX || rect.left + rect.width / 2;
                  const originY = event.clientY || rect.top + rect.height / 2;
                  spawnBurstVfx(
                    originX,
                    originY,
                    null,
                    ['#fde047', '#facc15', '#fef08a', '#ffffff'],
                    'rgba(250, 204, 21, 0.9)'
                  );
                }
              }}
              aria-expanded={isAchievementsOpen}
              aria-controls="achievements-panel"
              className="flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-yellow-200/80 bg-gradient-to-b from-yellow-300 to-amber-400 px-3 py-2 text-left text-xs font-semibold text-[#140e02] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] transition-[transform,filter] duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-200 whitespace-nowrap"
            >
              <span className="flex items-center gap-2.5">
                <Trophy className="h-3.5 w-3.5 text-[#140e02]" aria-hidden="true" />
                <span>Achievements</span>
              </span>
              <span className="font-['JetBrains_Mono'] text-[11px] font-bold tabular-nums opacity-85">
                {unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOptionsOpen(false);
                setIsChangelogOpen(true);
                setIsSettingsOpen(false);
                setIsAchievementsOpen(false);
                setConfirmingHardReset(false);
              }}
              aria-expanded={isChangelogOpen}
              className="flex min-h-[34px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-left text-xs font-medium text-slate-300 transition-[transform,border-color,background-color,color] duration-150 hover:border-white/30 hover:bg-white/[0.09] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap"
            >
              <ScrollText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>changelog</span>
            </button>
          </div>
        )}
      </div>

      {/* Full-screen black Changelog view */}
      {isChangelogOpen && (
        <ChangelogScreen onBack={() => setIsChangelogOpen(false)} />
      )}

      {/* Achievements Panel Modal */}
      {isAchievementsOpen && (
        <AchievementsModal
          unlockedIds={unlockedAchievements}
          rewardsMap={achievementRewards}
          rewardsEnabled={achievementRewardsEnabled}
          bonuses={achievementBonuses}
          onToggleRewards={() =>
            setAchievementRewardsEnabled((prev) => !prev)
          }
          onClose={() => setIsAchievementsOpen(false)}
        />
      )}

      {/* Dark Settings UI Panel */}
      {isSettingsOpen && (
        <div
          className="animate-settings-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/72 p-3 backdrop-blur-md sm:p-5"
          onClick={() => {
            setIsSettingsOpen(false);
            setConfirmingHardReset(false);
          }}
        >
          <section
            id="settings-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            onClick={(event) => event.stopPropagation()}
            className="animate-settings-pop relative flex max-h-[88vh] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl border border-purple-300/24 bg-[#07060c]/96 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_32px_80px_rgba(0,0,0,0.92),0_0_54px_rgba(147,51,234,0.16)] backdrop-blur-md bg-[radial-gradient(ellipse_75%_34%_at_50%_0%,rgba(168,85,247,0.12)_0%,transparent_70%),radial-gradient(ellipse_48%_28%_at_90%_100%,rgba(99,102,241,0.08)_0%,transparent_72%)]"
          >
            <span
              aria-hidden="true"
              className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-transparent via-purple-300/12 to-transparent"
            />

            {/* Pinned Header */}
            <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0a0812]/80 px-5 py-3.5 backdrop-blur-sm sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-300/30 bg-gradient-to-br from-purple-500/20 to-indigo-950/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_16px_rgba(147,51,234,0.2)]">
                  <Settings
                    className="h-4.5 w-4.5 text-purple-200"
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <h2
                    id="settings-title"
                    className="font-display text-lg font-bold tracking-tight text-white sm:text-xl"
                  >
                    Settings
                  </h2>
                  <p className="truncate text-[11px] text-slate-400">
                    Notation, graphics &amp; save controls
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  setConfirmingHardReset(false);
                }}
                aria-label="Close settings"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-400 transition-[transform,background-color,border-color,color] duration-150 hover:border-white/28 hover:bg-white/10 hover:text-white active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            {/* Independent Scrollable Body */}
            <div className="relative z-10 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
              {/* Notation Selector */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-1 rounded-full bg-purple-400/85 shadow-[0_0_8px_rgba(192,132,252,0.45)]"
                  />
                  <p className="font-display text-xs font-bold tracking-[0.08em] text-purple-100/90 uppercase">
                    Number Notation
                  </p>
                </div>

                <div
                  className="flex flex-col gap-2"
                  role="radiogroup"
                  aria-label="Change notation to"
                >
                  {NOTATION_OPTIONS.map((option) => {
                    const isActive = notation === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => setNotation(option.id)}
                        className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition-[transform,border-color,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75 ${
                          isActive
                            ? 'border-purple-300/55 bg-gradient-to-br from-purple-500/[0.16] to-indigo-950/35 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_22px_rgba(147,51,234,0.16)]'
                            : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-purple-300/30 hover:bg-white/[0.045]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-['JetBrains_Mono'] text-[13px] font-semibold tracking-wide">
                            {option.label}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isActive
                                ? 'border-purple-300/70 bg-purple-400/25 text-purple-100 shadow-[0_0_10px_rgba(192,132,252,0.38)]'
                                : 'border-white/15 bg-transparent text-transparent'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Graphics Quality Selector */}
              <div className="border-t border-white/[0.07] pt-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-3.5 w-1 rounded-full ${
                        graphicsQuality === 'real-life'
                          ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.5)]'
                          : graphicsQuality === 'ultra-realistic'
                            ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.5)]'
                            : graphicsQuality === 'realistic'
                              ? 'bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.5)]'
                              : graphicsQuality === 'insane'
                                ? 'bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.5)]'
                                : 'bg-purple-400/85 shadow-[0_0_8px_rgba(192,132,252,0.45)]'
                      }`}
                    />
                    <p className="font-display text-xs font-bold tracking-[0.08em] text-purple-100/90 uppercase">
                      Graphics Quality
                    </p>
                  </div>
                  <span
                    className={`font-['JetBrains_Mono'] text-[11px] font-semibold tracking-wider uppercase ${
                      graphicsQuality === 'real-life'
                        ? 'text-emerald-200'
                        : graphicsQuality === 'ultra-realistic'
                          ? 'text-amber-300'
                          : graphicsQuality === 'realistic'
                            ? 'text-sky-300'
                            : graphicsQuality === 'insane'
                              ? 'text-fuchsia-300'
                              : graphicsQuality === 'ultra'
                                ? 'text-purple-300'
                                : graphicsQuality === 'low'
                                  ? 'text-emerald-300'
                                  : 'text-slate-400'
                    }`}
                  >
                    {GRAPHICS_PRESET_MAP[graphicsQuality].label}
                  </span>
                </div>

                <div
                  className="grid grid-cols-4 gap-1.5"
                  role="radiogroup"
                  aria-label="Graphics quality"
                >
                  {GRAPHICS_PRESETS.map((preset) => {
                    const isActive = graphicsQuality === preset.id;
                    const activeStyle =
                      preset.id === 'real-life'
                        ? 'border-emerald-200/80 bg-gradient-to-br from-emerald-950/80 via-slate-900/90 to-amber-950/60 text-emerald-50 shadow-[inset_0_1px_0_rgba(209,250,229,0.28),0_0_16px_rgba(167,243,208,0.3)]'
                        : preset.id === 'ultra-realistic'
                          ? 'border-amber-300/75 bg-gradient-to-br from-amber-950/75 to-stone-900/90 text-amber-100 shadow-[inset_0_1px_0_rgba(254,240,138,0.24),0_0_14px_rgba(251,191,36,0.26)]'
                          : preset.id === 'realistic'
                            ? 'border-sky-300/70 bg-gradient-to-br from-sky-950/75 to-slate-900/90 text-sky-100 shadow-[inset_0_1px_0_rgba(186,230,253,0.24),0_0_14px_rgba(56,189,248,0.24)]'
                            : preset.id === 'insane'
                              ? 'border-fuchsia-400/68 bg-fuchsia-950/60 text-fuchsia-100 shadow-[inset_0_1px_0_rgba(245,208,254,0.2),0_0_14px_rgba(217,70,239,0.24)]'
                              : preset.id === 'ultra'
                                ? 'border-purple-400/68 bg-purple-950/60 text-purple-100 shadow-[inset_0_1px_0_rgba(233,213,255,0.2),0_0_12px_rgba(168,85,247,0.22)]'
                                : preset.id === 'low'
                                  ? 'border-emerald-400/58 bg-emerald-950/50 text-emerald-100'
                                  : 'border-purple-300/55 bg-purple-950/48 text-white';
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => setGraphicsQuality(preset.id)}
                        className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg border px-1.5 py-2 font-['JetBrains_Mono'] text-[10px] font-semibold tracking-wide transition-[transform,border-color,background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75 ${
                          isActive
                            ? activeStyle
                            : 'border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-purple-300/30 hover:bg-white/[0.05] hover:text-slate-200'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5">
                  <p className="text-xs leading-relaxed text-slate-400">
                    {GRAPHICS_PRESET_MAP[graphicsQuality].description}
                  </p>
                </div>
              </div>

              {/* Save & Danger Zone */}
              <div className="border-t border-white/[0.07] pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-1 rounded-full bg-red-400/80 shadow-[0_0_8px_rgba(248,113,113,0.4)]"
                  />
                  <p className="font-display text-xs font-bold tracking-[0.08em] text-red-100/85 uppercase">
                    Save Data
                  </p>
                </div>

                {!confirmingHardReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingHardReset(true)}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/35 bg-gradient-to-b from-red-950/75 to-[#2b070b] px-4 py-3 text-xs font-bold tracking-[0.12em] text-red-100 shadow-[inset_0_1px_0_rgba(254,202,202,0.14),0_8px_24px_rgba(69,10,15,0.4)] transition-[transform,background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-red-300/55 hover:from-red-900/75 hover:to-[#3b0a10] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/75"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>HARD RESET</span>
                  </button>
                ) : (
                  <div className="rounded-xl border border-red-400/45 bg-gradient-to-b from-[#2e080d] to-[#1e0508] p-4 shadow-[inset_0_1px_0_rgba(254,202,202,0.12)]">
                    <p className="text-xs font-medium leading-relaxed text-red-100/95">
                      This will completely wipe your Matter, all Upgrade levels,
                      and timers. Continue?
                    </p>
                    <div className="mt-3 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleConfirmHardReset}
                        className="min-h-[38px] flex-1 cursor-pointer rounded-lg border border-red-300/50 bg-[#66111b] px-3 py-2 text-xs font-bold tracking-wide text-white transition-[transform,background-color] duration-150 hover:bg-[#7d1521] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingHardReset(false)}
                        className="min-h-[38px] flex-1 cursor-pointer rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 transition-[transform,background-color] duration-150 hover:bg-white/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Admin Panel Entry / Controls */}
                <div className="mt-3">
                  {!isAdminUnlocked ? (
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 transition-colors hover:border-purple-300/20">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAdminPromptOpen((prev) => !prev);
                          setAdminCodeError('');
                        }}
                        className="flex min-h-[36px] w-full cursor-pointer items-center justify-between text-left text-sm font-medium text-slate-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                            <Lock
                              className="h-3.5 w-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="text-[13px] font-semibold">
                            Admin Panel
                          </span>
                        </span>
                        <span className="font-['JetBrains_Mono'] text-[11px] text-slate-400">
                          {isAdminPromptOpen ? 'Hide' : 'Enter Code'}
                        </span>
                      </button>

                      {isAdminPromptOpen && (
                        <form onSubmit={handleAdminSubmit} className="mt-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="password"
                              inputMode="numeric"
                              value={adminCodeInput}
                              onChange={(event) => {
                                setAdminCodeInput(event.target.value);
                                if (adminCodeError) setAdminCodeError('');
                              }}
                              placeholder="Enter code"
                              aria-label="Admin access code"
                              className="min-h-[38px] flex-1 rounded-lg border border-white/14 bg-[#06050a] px-3 py-2 font-['JetBrains_Mono'] text-sm text-white placeholder:text-slate-500 transition-colors focus:border-purple-400 focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="min-h-[38px] cursor-pointer rounded-lg border border-purple-300/35 bg-purple-500/20 px-4 py-2 text-xs font-semibold text-purple-100 transition-[transform,background-color,border-color] duration-150 hover:border-purple-200/55 hover:bg-purple-500/30 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                            >
                              Unlock
                            </button>
                          </div>
                          {adminCodeError && (
                            <p className="mt-2 text-xs font-medium text-red-400">
                              {adminCodeError}
                            </p>
                          )}
                        </form>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-purple-300/32 bg-gradient-to-br from-purple-950/24 via-[#0b0814]/95 to-indigo-950/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                        <span className="flex items-center gap-2 text-sm font-semibold text-purple-100">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-purple-300/30 bg-purple-500/18">
                            <Unlock
                              className="h-3.5 w-3.5 text-purple-200"
                              aria-hidden="true"
                            />
                          </span>
                          <span>Admin Panel</span>
                        </span>
                        <span className="font-['JetBrains_Mono'] text-[11px] font-semibold tabular-nums text-purple-200">
                          {timeWarp >= 1000
                            ? `${Number((timeWarp / 1000).toFixed(2))}kx`
                            : `${timeWarp}x`}{' '}
                          speed
                        </span>
                      </div>

                      {/* Time Warp Control (1x to 100kx) */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="time-warp-range"
                            className="text-xs font-medium text-slate-300"
                          >
                            Time Warp
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={100000}
                              value={timeWarp}
                              aria-label="Time warp multiplier"
                              onChange={(event) =>
                                handleTimeWarpChange(Number(event.target.value))
                              }
                              className="w-24 rounded-lg border border-white/12 bg-[#06050a] px-2.5 py-1 text-right font-['JetBrains_Mono'] text-xs tabular-nums text-white focus:border-purple-400 focus:outline-none"
                            />
                            <span className="font-['JetBrains_Mono'] text-xs text-slate-400">
                              x
                            </span>
                          </div>
                        </div>

                        <input
                          id="time-warp-range"
                          type="range"
                          min={0}
                          max={5}
                          step={0.01}
                          value={Math.log10(Math.max(1, timeWarp))}
                          onChange={(event) =>
                            handleTimeWarpChange(
                              Math.round(Math.pow(10, Number(event.target.value)))
                            )
                          }
                          className="mt-2.5 h-2 w-full cursor-pointer accent-purple-400"
                        />

                        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                          {[1, 10, 100, 1000, 10000, 100000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                if (!isAdminUnlocked) return;
                                setTimeWarp(preset);
                              }}
                              className={`min-h-[34px] cursor-pointer rounded-lg border font-['JetBrains_Mono'] text-xs tabular-nums transition-[background-color,border-color,color] duration-150 ${
                                timeWarp === preset
                                  ? 'border-purple-300/65 bg-purple-500/25 text-white'
                                  : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-purple-300/30 hover:text-white'
                              }`}
                            >
                              {preset >= 1000 ? `${preset / 1000}kx` : `${preset}x`}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Global Multiplier Cheat (1x to 1Mx) */}
                      <div className="mt-4 border-t border-white/[0.08] pt-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="admin-mult-range"
                            className="text-xs font-medium text-slate-300"
                          >
                            All Stats Multiplier
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={1000000}
                              value={adminMultiplier}
                              aria-label="Admin all stats multiplier"
                              onChange={(event) => {
                                if (!isAdminUnlocked) return;
                                const raw = Number(event.target.value);
                                if (!Number.isFinite(raw)) return;
                                setAdminMultiplier(
                                  Math.min(1_000_000, Math.max(1, Math.round(raw)))
                                );
                              }}
                              className="w-24 rounded-lg border border-white/12 bg-[#06050a] px-2.5 py-1 text-right font-['JetBrains_Mono'] text-xs tabular-nums text-white focus:border-purple-400 focus:outline-none"
                            />
                            <span className="font-['JetBrains_Mono'] text-xs text-slate-400">
                              x
                            </span>
                          </div>
                        </div>

                        <input
                          id="admin-mult-range"
                          type="range"
                          min={0}
                          max={6}
                          step={0.01}
                          value={Math.log10(Math.max(1, adminMultiplier))}
                          onChange={(event) => {
                            if (!isAdminUnlocked) return;
                            const raw = Math.round(
                              Math.pow(10, Number(event.target.value))
                            );
                            setAdminMultiplier(
                              Math.min(1_000_000, Math.max(1, raw))
                            );
                          }}
                          className="mt-2.5 h-2 w-full cursor-pointer accent-purple-400"
                        />

                        <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                          {[1, 10, 100, 1000, 10000, 100000, 1000000].map(
                            (preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  if (!isAdminUnlocked) return;
                                  setAdminMultiplier(preset);
                                }}
                                className={`min-h-[30px] cursor-pointer rounded-lg border font-['JetBrains_Mono'] text-[11px] tabular-nums transition-[background-color,border-color,color] duration-150 ${
                                  adminMultiplier === preset
                                    ? 'border-purple-300/65 bg-purple-500/25 text-white'
                                    : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-purple-300/30 hover:text-white'
                                }`}
                              >
                                {preset >= 1_000_000
                                  ? `${preset / 1_000_000}Mx`
                                  : preset >= 1000
                                    ? `${preset / 1000}kx`
                                    : `${preset}x`}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {/* Infinite Currencies & Unlock All Achievements Cheats */}
                      <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-slate-200">
                              Infinite Currencies
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Currencies are not spent on upgrades
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={infiniteCurrencies}
                            onClick={() => {
                              if (!isAdminUnlocked) return;
                              setInfiniteCurrencies((prev) => !prev);
                            }}
                            aria-label="Toggle infinite currencies"
                            className={`flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/75 ${
                              infiniteCurrencies
                                ? 'border-emerald-300/60 bg-emerald-500/75'
                                : 'border-white/15 bg-white/10'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-5 w-5 rounded-full bg-[#07060c] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                infiniteCurrencies
                                  ? 'translate-x-5'
                                  : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-slate-200">
                              Unlock All Achievements
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {unlockedAchievements.length}/{ACHIEVEMENTS.length}{' '}
                              unlocked
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={
                              unlockedAchievements.length >= ACHIEVEMENTS.length
                            }
                            onClick={() => {
                              if (!isAdminUnlocked) return;
                              setUnlockedAchievements(
                                ACHIEVEMENTS.map((a) => a.id)
                              );
                              setAchievementToast({
                                title: 'All Achievements Unlocked',
                                rewardLabel: `${ACHIEVEMENTS.length}/${ACHIEVEMENTS.length} complete`,
                              });
                            }}
                            className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-[transform,background-color,border-color] duration-150 whitespace-nowrap active:scale-[0.97] ${
                              unlockedAchievements.length >= ACHIEVEMENTS.length
                                ? 'cursor-default border-yellow-300/30 bg-yellow-900/20 text-yellow-200/70'
                                : 'cursor-pointer border-yellow-300/55 bg-yellow-400/18 text-yellow-100 hover:bg-yellow-400/28'
                            }`}
                          >
                            {unlockedAchievements.length >= ACHIEVEMENTS.length
                              ? 'All Unlocked'
                              : 'Unlock All'}
                          </button>
                        </div>
                      </div>

                      {/* Game Time & Real Time Timers */}
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-3.5">
                        <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2">
                          <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                            Game Time
                          </p>
                          <p className="mt-0.5 font-['JetBrains_Mono'] text-xs font-semibold tabular-nums text-purple-100">
                            {formatDuration(gameTimeSeconds)}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2">
                          <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                            Real Time
                          </p>
                          <p className="mt-0.5 font-['JetBrains_Mono'] text-xs font-medium tabular-nums text-slate-200">
                            {formatDuration(realTimeSeconds)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Chapter 2 screen completely overrides Chapter 1 (Settings & Achievements remain permanently on top) */}
      {chapter2Open ? (
        (() => {
          const nextTier = getNextEvolutionTier(evolutionTier);
          const tier5HgReady =
            hyperGrowth.exponent >= 1500 &&
            hyperGrowth.tetration >= 1500 &&
            hyperGrowth.pentation >= 1500;
          const sentDefsForEvo = RUNE_DEFINITIONS.filter(
            (d) => d.rarity === 'Sentiental'
          );
          const tier5SentCount = sentDefsForEvo.filter(
            (d) =>
              getRuneLevelProgress(
                d,
                mytosis.runeCopies[d.id],
                mytosis.enchantLevel,
                mytosis.enchantedHits?.[d.id] ?? 0,
                mytosis.absoluteEnchantLevel ?? 0
              ).level >= d.maxLevel
          ).length;
          const tier5SentReady = tier5SentCount === sentDefsForEvo.length;
          const tier5PrereqsMet =
            nextTier?.tier !== 5 || (tier5HgReady && tier5SentReady);
          const canEvolve =
            nextTier !== null &&
            tier5PrereqsMet &&
            gteBigNum(matter, nextTier.cost);
          const evolveProgress = nextTier
            ? getBigNumLogProgress(matter, nextTier.cost)
            : 1;
          const liveMatterRatePerSec = mulBigNum(
            treeOfLife.automateCh1
              ? addBigNum(matterPerSecond, mulBigNum(clickGain, fromNumber(10)))
              : matterPerSecond,
            fromNumber(timeWarp * achievementBonuses.gameSpeedMult)
          );
          const evolveEta = nextTier
            ? formatEtaSeconds(matter, nextTier.cost, liveMatterRatePerSec)
            : null;
          const singleCellRatePerSec = mulBigNum(
            applyEvolutionBoost(
              mulBigNum(
                mulBigNum(
                  getSingleCellBaseRatePerSec(
                    singleCellUpgrades,
                    treeOfLife,
                    runeBonuses.singleCellMult,
                    mytosis.treeOfHeavensUnlocked,
                    mytosis.infirmaryUnlocked
                  ),
                  fromNumber(achievementBonuses.ch2Mult)
                ),
                fromNumber(adminMultiplier)
              ),
              evolutionExponents.singleCellExp
            ),
            fromNumber(timeWarp * achievementBonuses.gameSpeedMult)
          );
          const passiveMcPercent = treeBonuses.passiveMcPercent;
          const passiveMcRatePerSec =
            evolutionTier >= 2 && passiveMcPercent > 0
              ? mulBigNum(
                  getMulticellsOnReset(
                    singleCellOrganisms,
                    runeBonuses,
                    adminMultiplier,
                    evolutionExponents.multicellExp
                  ).totalGain,
                  fromNumber(
                    (passiveMcPercent / 100) *
                      timeWarp *
                      achievementBonuses.gameSpeedMult
                  )
                )
              : ZERO;
          const soManyMult = mulBigNum(
            mulBigNum(
              powBigNum(fromNumber(5), singleCellUpgrades.soManyCells),
              treeBonuses.cellMult
            ),
            runeBonuses.singleCellMult
          );
          const happyExp =
            getSingleCellExponent(singleCellUpgrades.cellsBeHappy) +
            treeBonuses.cellExpBonus;
          const houseMult = getSingleCellHouseholdMult(singleCellUpgrades.cellsHousehold);

          return (
            <div
              aria-label="Chapter 2"
              className="chapter2-earth-bg fixed inset-0 z-[40] overflow-y-auto"
            >
              {/* Responsive left sidebar: stacks cleanly on mobile, fixed scrollable column on desktop */}
              <div className="relative z-20 flex flex-wrap items-start gap-2.5 p-4 pb-0 sm:fixed sm:top-5 sm:left-5 sm:max-h-[calc(100vh-2.5rem)] sm:flex-col sm:flex-nowrap sm:overflow-y-auto sm:p-0">
                <button
                  type="button"
                  onClick={() => {
                    setChapter2Open(false);
                    setUniverseGlitchActive(universeBroken && !universeGlitchFixed);
                  }}
                  className="min-h-[38px] cursor-pointer rounded-xl border border-purple-500/60 bg-gradient-to-br from-[#3b0764] via-[#581c87] to-[#1e0633] px-4 py-2 font-['JetBrains_Mono'] text-xs font-semibold tracking-wide text-purple-100 shadow-[inset_0_1px_0_rgba(233,213,255,0.28),0_10px_28px_rgba(88,28,135,0.4)] transition-[transform,filter,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-purple-300/80 hover:brightness-115 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/80 whitespace-nowrap"
                >
                  go back to chapter 1
                </button>

                {/* Very small Chapter 1 currencies card (matching Chapter 1 dark-purple style & VFX) */}
                <aside
                  aria-label="Chapter 1 currencies"
                  className="upgrade-dot-surface relative min-w-[168px] overflow-hidden rounded-xl border border-purple-300/30 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_30px_rgba(0,0,0,0.72),0_0_24px_rgba(126,34,206,0.22)] backdrop-blur-xs"
                >
                  <div
                    aria-hidden="true"
                    className="animate-aura-breathe pointer-events-none absolute -top-6 -left-6 h-20 w-20 rounded-full bg-purple-600/25 blur-xl"
                  />
                  <div className="relative z-10 mb-1.5 flex items-center gap-1.5 border-b border-white/10 pb-1">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.9)]"
                    />
                    <span className="text-[10px] font-semibold tracking-wider text-purple-200/85 uppercase">
                      Ch. 1
                    </span>
                  </div>
                  <div className="relative z-10 flex flex-col gap-1 text-[11px] leading-tight">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-purple-200/80">Matter</span>
                      <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-purple-100">
                        {formatMatter(matter, notation)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-slate-300/85">Atoms</span>
                      <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-white">
                        {formatMatter(atoms, notation)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-emerald-300/85">Protons</span>
                      <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-emerald-100">
                        {formatMatter(protons, notation)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-red-300/85">Neutrons</span>
                      <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-red-100">
                        {formatMatter(neutrons, notation)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sky-300/85">Electrons</span>
                      <span className="font-['JetBrains_Mono'] font-semibold tabular-nums text-sky-100">
                        {formatMatter(electrons, notation)}
                      </span>
                    </div>
                  </div>
                </aside>

                {/* Single Cell panel (Tier 1+), Tree of Life button (Tier 1+ or sealed after Infinity), and Infinite Seals button */}
                {(evolutionTier >= 1 || infinityUnlocked) && (
                  <div className="flex flex-col items-start gap-2">
                    {evolutionTier >= 1 && (
                      <section
                        aria-label="Single cell organism currency"
                        className="single-cell-panel min-w-[168px] rounded-xl border border-[#84a95a]/38 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(217,249,157,0.18),0_12px_28px_rgba(0,0,0,0.7)] backdrop-blur-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[10px] font-bold tracking-wider text-[#d9f99d]/92 uppercase">
                            Single Cell
                          </span>
                          <span className="font-['JetBrains_Mono'] text-[10px] text-amber-200/75 tabular-nums">
                            +{formatMatter(singleCellRatePerSec, notation)}/s
                          </span>
                        </div>
                        <p className="mt-0.5 font-['JetBrains_Mono'] text-sm font-bold tabular-nums text-[#ecfccb]">
                          {formatMatter(singleCellOrganisms, notation)}
                        </p>
                        <p className="text-[9px] tracking-wide text-amber-100/45">
                          organism
                        </p>
                      </section>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsTreeOfLifeOpen(true)}
                      className={`tree-of-life-btn relative flex min-h-[36px] min-w-[168px] cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-xl border px-2.5 py-1.5 font-display text-[10.5px] font-semibold tracking-wide transition-[transform,filter,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:brightness-115 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 whitespace-nowrap ${
                        treeBtnCracked && !infinityUnlocked
                          ? 'tree-of-life-btn-cracked border-amber-300/75 text-[#fef9c3] shadow-[inset_0_1px_0_rgba(255,251,235,0.28),0_10px_28px_rgba(0,0,0,0.85),0_0_20px_rgba(253,224,71,0.25)] hover:border-[#fef08a] focus-visible:ring-amber-300/80'
                          : 'border-[#9ec96a]/50 text-[#ecfccb] shadow-[inset_0_1px_0_rgba(217,249,157,0.22),0_10px_24px_rgba(0,0,0,0.68)] hover:border-[#bef264]/80 focus-visible:ring-[#a3e635]/80'
                      } ${treeBtnImpactPulse && !infinityUnlocked ? 'tree-of-life-btn-shatter' : ''}`}
                    >
                      {treeBtnCracked && !infinityUnlocked && (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 180 38"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                        >
                          <path
                            d="M 88 0 L 82 11 L 94 19 L 79 29 L 89 38"
                            fill="none"
                            stroke="#050308"
                            strokeWidth="3.2"
                            strokeLinejoin="bevel"
                          />
                          <path
                            d="M 88 0 L 82 11 L 94 19 L 79 29 L 89 38"
                            fill="none"
                            stroke="rgba(254, 240, 138, 0.92)"
                            strokeWidth="1.2"
                            strokeLinejoin="bevel"
                          />
                          <path
                            d="M 82 11 L 58 6 M 94 19 L 126 14 M 79 29 L 52 33"
                            fill="none"
                            stroke="rgba(255, 251, 235, 0.65)"
                            strokeWidth="1"
                          />
                        </svg>
                      )}
                      <Sprout
                        className={`relative z-10 h-3.5 w-3.5 ${
                          treeBtnCracked && !infinityUnlocked
                            ? 'text-[#fde047]'
                            : 'text-[#bef264]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="relative z-10">the upgrade tree of life</span>
                    </button>

                    {infinityUnlocked && (
                      <InfiniteSealsButton
                        onClick={() => setIsInfiniteSealsOpen(true)}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Center Chapter 2 Area: EVOLUTION + Stony Tiers + Evolving 3D Glass Jar & 3 Upgrades */}
              <div className="flex min-h-[calc(100vh-10rem)] w-full flex-col items-center justify-center gap-5 px-4 pt-8 pb-20 sm:min-h-screen sm:py-20 sm:pl-52">
                <div className="flex w-full max-w-[600px] flex-col items-stretch gap-3 sm:flex-row sm:items-stretch sm:justify-center">
                  <button
                    type="button"
                    disabled={!canEvolve}
                    onClick={handleEvolve}
                    className={`evolution-btn flex min-h-[132px] min-w-[240px] flex-1 flex-col items-center justify-center rounded-2xl border px-6 pt-4 pb-7 text-center transition-[transform,filter,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3c96e]/85 ${
                      canEvolve
                        ? 'cursor-pointer border-[#9ec96a]/85 text-[#f4fce3] shadow-[inset_0_1px_0_rgba(217,249,157,0.32),0_16px_38px_rgba(0,0,0,0.72),0_0_32px_rgba(101,163,13,0.35)] hover:-translate-y-0.5 hover:border-[#bef264] hover:brightness-110 active:scale-[0.98]'
                        : 'cursor-not-allowed border-[#5c5346]/65 text-stone-200/80 opacity-90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_28px_rgba(0,0,0,0.68)]'
                    }`}
                  >
                    <span className="font-display relative z-10 text-xl font-extrabold tracking-[0.18em] text-[#ecfccb] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                      EVOLUTION
                    </span>
                    <span className="relative z-10 mt-1.5 font-['JetBrains_Mono'] text-xs font-semibold tabular-nums text-amber-100/95">
                      {nextTier
                        ? `${formatMatter(nextTier.cost, notation)} Matter`
                        : 'MAX TIER REACHED'}
                    </span>
                    <span className="relative z-10 mt-1 text-[10px] tracking-wide text-stone-200/75">
                      {nextTier
                        ? canEvolve
                          ? `Evolve to Tier ${nextTier.tier}`
                          : 'Resets Ch. 1 & Ch. 2 (keeps Tree, Big Bang & Hyper-Growth)'
                        : 'All current tiers unlocked'}
                    </span>
                    {nextTier && (
                      <div className="relative z-10 mt-3 h-1.5 w-full max-w-[196px] overflow-hidden rounded-full bg-black/45">
                        <div
                          className={`h-full rounded-full transition-[width] duration-200 ${
                            canEvolve
                              ? 'bg-gradient-to-r from-[#84cc16] via-[#bef264] to-[#fef08a]'
                              : 'bg-gradient-to-r from-[#4d7c0f] to-[#a3e635]'
                          }`}
                          style={{ width: `${Math.round(evolveProgress * 100)}%` }}
                        />
                      </div>
                    )}
                    {nextTier && evolveEta && (
                      <span
                        className={`pointer-events-none absolute bottom-2 left-3 z-10 font-['JetBrains_Mono'] text-[10px] font-medium tabular-nums ${
                          canEvolve ? 'text-[#d9f99d]' : 'text-amber-100/75'
                        }`}
                      >
                        ETA: {evolveEta}
                      </span>
                    )}
                  </button>

                  <EvolutionTiersCard
                    tiers={EVOLUTION_TIERS}
                    evolutionTier={evolutionTier}
                    notation={notation}
                    hyperGrowth={hyperGrowth}
                    tier5HgReady={tier5HgReady}
                    tier5SentCount={tier5SentCount}
                    tier5SentTotal={sentDefsForEvo.length}
                    tier5SentReady={tier5SentReady}
                  />
                </div>

                {/* Evolution Tier 3: Hyper-Growth Ascension Panel (with void hands & magnetic barrier) */}
                {evolutionTier >= 3 && (
                  <HyperGrowthPanel
                    hyperGrowth={hyperGrowth}
                    singleCellOrganisms={singleCellOrganisms}
                    prereqs={hyperGrowthPrereqs}
                    notation={notation}
                    infiniteCurrencies={infiniteCurrencies}
                    timeWarp={timeWarp}
                    gameSpeedMult={achievementBonuses.gameSpeedMult}
                    onBuyHyperGrowth={handleBuyHyperGrowth}
                  />
                )}

                {/* Under EVOLUTION: interactive 3D glass jar + 3 Single Cell Organism upgrades */}
                {evolutionTier >= 1 && (
                  <div className="flex w-full max-w-[900px] flex-col items-center gap-4 lg:flex-row lg:items-stretch lg:justify-center">
                    <CellJarPanel
                      singleCellOrganisms={singleCellOrganisms}
                      singleCellRatePerSec={singleCellRatePerSec}
                      upgrades={singleCellUpgrades}
                      notation={notation}
                      graphicsQuality={graphicsQuality}
                      isVisible={
                        chapter2Open &&
                        evolutionTier >= 1 &&
                        !isBreakCutsceneOpen &&
                        !isSettingsOpen &&
                        !isAchievementsOpen &&
                        !isChangelogOpen &&
                        !isTreeOfLifeOpen &&
                        !isAdminPromptOpen
                      }
                    />

                    <div className="flex w-full flex-1 flex-col justify-between gap-3">
                      <div
                        aria-label="Single cell organism upgrades"
                        className="grid w-full flex-1 grid-cols-1 gap-3 sm:grid-cols-3"
                      >
                        {SINGLE_CELL_UPGRADE_DEFINITIONS.map((def) => {
                          const level = singleCellUpgrades[def.id];
                          const effectiveMaxLevel =
                            getEffectiveSingleCellUpgradeMaxLevel(
                              def,
                              mytosis.absoluteCellsLevel
                            );
                          const isMaxed = level >= effectiveMaxLevel;
                          const cost = getSingleCellUpgradeCost(def.id, level);
                          const canAfford =
                            !isMaxed &&
                            (infiniteCurrencies ||
                              gteBigNum(singleCellOrganisms, cost));
                          const progress = isMaxed
                            ? 1
                            : getBigNumLogProgress(singleCellOrganisms, cost);
                          const buyMaxInfo = isMaxed
                            ? { levels: 0, totalCost: ZERO }
                            : getSingleCellUpgradeBuyMax(
                                def.id,
                                level,
                                effectiveMaxLevel,
                                singleCellOrganisms,
                                infiniteCurrencies
                              );

                          let currentLabel = '';
                          let nextLabel = '';
                          if (def.id === 'soManyCells') {
                            currentLabel = `${formatMatter(powBigNum(fromNumber(5), level), notation)}x`;
                            nextLabel = `${formatMatter(powBigNum(fromNumber(5), level + 1), notation)}x`;
                          } else if (def.id === 'cellsBeHappy') {
                            currentLabel = `^${getSingleCellExponent(level).toFixed(3)}`;
                            nextLabel = `^${getSingleCellExponent(level + 1).toFixed(3)}`;
                          } else {
                            currentLabel = `${getSingleCellHouseholdMult(level).toFixed(3)}x`;
                            nextLabel = `${getSingleCellHouseholdMult(level + 1).toFixed(3)}x`;
                          }

                          const isAbsolute = level > def.maxLevel;
                          return (
                            <div
                              key={def.id}
                              className={`cell-upgrade-surface relative flex min-h-[208px] flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition-[transform,filter,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                isAbsolute
                                  ? 'sc-upgrade-absolute'
                                  : isMaxed
                                    ? 'border-[#86efac]/55 shadow-[inset_0_1px_0_rgba(187,247,208,0.24),0_16px_34px_rgba(0,0,0,0.72),0_0_24px_rgba(74,222,128,0.18)]'
                                    : canAfford
                                      ? 'border-[#a3e635]/78 shadow-[inset_0_1px_0_rgba(217,249,157,0.28),0_18px_36px_rgba(0,0,0,0.74),0_0_26px_rgba(132,204,22,0.22)] hover:-translate-y-0.5 hover:border-[#bef264]'
                                      : 'border-[#5a7c42]/40 opacity-92 shadow-[inset_0_1px_0_rgba(190,242,100,0.09),0_12px_26px_rgba(0,0,0,0.68)]'
                              }`}
                            >
                              <div className="relative z-10">
                                <div className="flex items-baseline justify-between gap-2">
                                  <h3
                                    className={`font-display text-[13.5px] font-extrabold tracking-wide leading-tight ${
                                      isAbsolute
                                        ? 'mu-title-cells'
                                        : 'cell-upgrade-title'
                                    }`}
                                  >
                                    {def.name}
                                  </h3>
                                  <span
                                    className={`shrink-0 font-['JetBrains_Mono'] text-[10px] font-semibold tabular-nums ${
                                      isAbsolute
                                        ? 'text-[#bef264]'
                                        : 'text-[#d9f99d]/85'
                                    }`}
                                  >
                                    Lv {level} / {effectiveMaxLevel}
                                    {isAbsolute && (
                                      <span className="ml-1 text-[#ecfccb]">
                                        (+{level - def.maxLevel})
                                      </span>
                                    )}
                                  </span>
                                </div>
                                <p className="mt-2 text-[11px] leading-snug text-[#ecfccb]/78">
                                  {def.effectText}
                                </p>
                                <p className="mt-2 font-['JetBrains_Mono'] text-[11px] font-semibold tabular-nums text-[#86efac]">
                                  {currentLabel}
                                  {!isMaxed && (
                                    <span className="text-[#ecfccb]/55">
                                      {' '}
                                      → {nextLabel}
                                    </span>
                                  )}
                                </p>
                              </div>

                              <div className="relative z-10 mt-3 flex flex-col gap-2 border-t border-[#84cc16]/25 pt-2.5">
                                <div className="flex items-center justify-between gap-2 text-[10px]">
                                  <span className="font-medium text-amber-100/60">
                                    {isMaxed
                                      ? 'Completed'
                                      : canAfford
                                        ? 'Ready'
                                        : `ETA ${formatEtaSeconds(singleCellOrganisms, cost, singleCellRatePerSec)}`}
                                  </span>
                                  <span
                                    className={`font-['JetBrains_Mono'] font-bold tabular-nums ${
                                      isMaxed
                                        ? 'text-[#86efac]'
                                        : canAfford
                                          ? 'text-[#ecfccb]'
                                          : 'text-amber-100/65'
                                    }`}
                                  >
                                    {isMaxed
                                      ? 'MAXED'
                                      : `${formatMatter(cost, notation)}`}
                                  </span>
                                </div>

                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/45">
                                  <div
                                    className={`h-full rounded-full transition-[width] duration-200 ${
                                      isMaxed
                                        ? 'bg-[#86efac]'
                                        : canAfford
                                          ? 'bg-gradient-to-r from-[#84cc16] to-[#fef08a]'
                                          : 'bg-gradient-to-r from-[#3f6212] to-[#84cc16]'
                                    }`}
                                    style={{
                                      width: `${Math.round(progress * 100)}%`,
                                    }}
                                  />
                                </div>

                                {!isMaxed && (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={!canAfford}
                                      onClick={() =>
                                        handleBuySingleCellUpgrade(def.id)
                                      }
                                      className={`flex min-h-[34px] flex-1 items-center justify-center rounded-lg border px-2 font-['JetBrains_Mono'] text-[11px] font-bold transition-[transform,filter,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635]/80 ${
                                        canAfford
                                          ? 'cursor-pointer border-[#a3e635]/75 bg-[#365314]/85 text-[#ecfccb] hover:bg-[#4d7c0f] active:scale-[0.97]'
                                          : 'cursor-not-allowed border-white/10 bg-black/30 text-amber-100/40'
                                      }`}
                                    >
                                      Buy +1
                                    </button>
                                    {buyMaxInfo.levels > 1 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleBuyMaxSingleCellUpgrade(def.id)
                                        }
                                        className="flex min-h-[34px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#bef264]/70 bg-[#4d7c0f]/85 px-2.5 font-['JetBrains_Mono'] text-[11px] font-bold text-[#fefce8] transition-[transform,background-color] duration-150 hover:bg-[#65a30d] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635]/80 whitespace-nowrap"
                                      >
                                        Max +{buyMaxInfo.levels}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Clean unboxed rate breakdown formula directly under the 3 upgrades */}
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#84a95a]/28 bg-[#0e1309]/80 px-3.5 py-2 text-[11px] text-amber-100/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xs">
                        <span className="font-display font-semibold tracking-wide text-[#c7e69b]/80 uppercase text-[10px]">
                          Formula
                        </span>
                        <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-[#d9f99d]/90">
                          {evolutionExponents.singleCellExp > 1 ? '(' : ''}(
                          {formatMatter(soManyMult, notation)})
                          <sup>{happyExp.toFixed(3)}</sup> ×{' '}
                          {houseMult.toFixed(3)}
                          {achievementBonuses.ch2Mult !== 1
                            ? ` × ${formatMatter(
                                fromNumber(achievementBonuses.ch2Mult),
                                notation
                              )}`
                            : ''}
                          {adminMultiplier !== 1
                            ? ` × ${formatMatter(fromNumber(adminMultiplier), notation)}`
                            : ''}
                          {evolutionExponents.singleCellExp > 1 ? (
                            <>
                              )<sup>{evolutionExponents.singleCellExp}</sup>
                            </>
                          ) : null}
                          {timeWarp * achievementBonuses.gameSpeedMult !== 1
                            ? ` × ${formatMatter(
                                fromNumber(
                                  timeWarp * achievementBonuses.gameSpeedMult
                                ),
                                notation
                              )}`
                            : ''}{' '}
                          ={' '}
                          <strong className="text-[#ecfccb]">
                            +{formatMatter(singleCellRatePerSec, notation)}/s
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Unlocked at Evolution Tier 2: Mytosis reset layer, Rune of Cycle & Mytosis Upgrades */}
                {evolutionTier >= 2 && (
                  <>
                    <MytosisPanel
                      singleCellOrganisms={singleCellOrganisms}
                      singleCellRatePerSec={singleCellRatePerSec}
                      mytosis={mytosis}
                      lastPull={lastRunePull}
                      recentPulls={recentRunePulls}
                      notation={notation}
                      infiniteCurrencies={infiniteCurrencies}
                      adminMultiplier={adminMultiplier}
                      timeWarp={timeWarp}
                      passiveMcPercent={passiveMcPercent}
                      passiveMcRatePerSec={passiveMcRatePerSec}
                      multicellExp={evolutionExponents.multicellExp}
                      evolutionTier={evolutionTier}
                      onMytosisReset={handleMytosisReset}
                      onRollRune={handleRollRune}
                      onBuyAutomateRunes={handleBuyAutomateRunes}
                      onToggleAutoRoll={handleToggleAutoRoll}
                      onBuyRuneUpgrade={handleBuyRuneUpgrade}
                      onBuyRuneForger={handleBuyRuneForger}
                      onBuyAutoScUpgrades={handleBuyAutoScUpgrades}
                      onToggleAutoScUpgrades={handleToggleAutoScUpgrades}
                      onBuyAutoTree={handleBuyAutoTree}
                      onToggleAutoTree={handleToggleAutoTree}
                    />
                    <MytosisUpgradesPanel
                      mytosis={mytosis}
                      evolutionTier={evolutionTier}
                      passiveMcPercent={passiveMcPercent}
                      passiveMcRatePerSec={passiveMcRatePerSec}
                      notation={notation}
                      infiniteCurrencies={infiniteCurrencies}
                      onBuyEnchant={handleBuyEnchant}
                      onBuyAbsoluteCells={handleBuyAbsoluteCells}
                      onBuyTreeOfHeavens={handleBuyTreeOfHeavens}
                      onBuyAbsoluteEnchant={handleBuyAbsoluteEnchant}
                      onBuyRollsBulk={handleBuyRollsBulk}
                      onBuyInfirmary={handleBuyInfirmary}
                      onOpenTreeOfLife={() => setIsTreeOfLifeOpen(true)}
                    />
                  </>
                )}

                {/* Always placed last beneath all Chapter 2 & future evolution-tier panels (one-time Infinity button). */}
                {!infinityUnlocked &&
                  ((treeOfLife.branches[INFINITY_TREE_BRANCH_ID] ?? 0) >= 1 ? (
                    <InfinityButton
                      onTrigger={handleTriggerInfinity}
                      disabled={isInfinityCutsceneOpen}
                    />
                  ) : (
                    isInfinityAwaitsUnlocked({
                      evolutionTier,
                      singleCellUpgrades,
                      treeOfLife,
                      mytosis,
                      hyperGrowth,
                    }) && <InfinityAwaitsBanner />
                  ))}
              </div>

              {isTreeOfLifeOpen && (evolutionTier >= 1 || infinityUnlocked) && (
                <TreeOfLifePanel
                  singleCellOrganisms={singleCellOrganisms}
                  singleCellRatePerSec={singleCellRatePerSec}
                  notation={notation}
                  treeOfLife={treeOfLife}
                  infiniteCurrencies={infiniteCurrencies}
                  treeOfHeavensUnlocked={mytosis.treeOfHeavensUnlocked}
                  infirmaryUnlocked={mytosis.infirmaryUnlocked}
                  evolutionTier={evolutionTier}
                  isSealed={infinityUnlocked}
                  onBuyUpgrade={handleBuyTreeOfLife}
                  onBuyBranch={handleBuyTreeBranch}
                  onClose={() => setIsTreeOfLifeOpen(false)}
                />
              )}
            </div>
          );
        })()
      ) : (
        <div
          className={`flex w-full flex-col items-center ${
            isBreakCutsceneOpen && !universeBroken
              ? 'universe-collapsing-stage'
              : ''
          }`}
        >
          {/* Center Action Area */}
          <div className="relative z-10 flex flex-col items-center justify-center py-6 sm:py-7">
        {/* Ambient breathing matter aura */}
        <div
          aria-hidden="true"
          className="animate-aura-breathe pointer-events-none absolute h-36 w-68 rounded-full bg-purple-600/25 blur-2xl"
        />

        {/* Subtle rotating sub-atomic matter orbits */}
        <div
          aria-hidden="true"
          className="animate-matter-orbit pointer-events-none absolute h-32 w-32 rounded-full border border-purple-300/20"
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-purple-200/75 shadow-[0_0_8px_rgba(216,180,254,0.85)]" />
        </div>
        <div
          aria-hidden="true"
          className="animate-matter-orbit-reverse pointer-events-none absolute h-44 w-44 rounded-full border border-white/10"
        >
          <span className="absolute top-1/2 -right-1 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white/75 shadow-[0_0_8px_rgba(255,255,255,0.85)]" />
        </div>

        {/* Gentle rising ambient matter motes */}
        <span
          aria-hidden="true"
          className="animate-matter-mote pointer-events-none absolute -left-8 top-3 h-1 w-1 rounded-full bg-purple-200/80 shadow-[0_0_6px_rgba(216,180,254,0.9)]"
        />
        <span
          aria-hidden="true"
          className="animate-matter-mote-delayed pointer-events-none absolute -right-6 bottom-4 h-1.5 w-1.5 rounded-full bg-white/70 shadow-[0_0_6px_rgba(255,255,255,0.8)]"
        />

        <button
          ref={buttonRef}
          type="button"
          onClick={handleAddMatter}
          className="group relative min-h-[48px] cursor-pointer select-none overflow-hidden rounded-xl border border-purple-300/40 bg-gradient-to-br from-[#554b66] via-[#664e85] to-[#393047] px-8 py-3.5 text-base font-semibold tracking-tight text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-2px_0_rgba(0,0,0,0.35),0_12px_32px_rgba(10,4,20,0.7)] transition-[transform,box-shadow,filter] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:brightness-110 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_14px_40px_rgba(147,51,234,0.42)] active:scale-[0.96] active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#160b24] whitespace-nowrap shrink-0"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-12 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[260px]"
          />
          <span className="relative z-10 flex items-center gap-2 font-['JetBrains_Mono'] tabular-nums">
            <span>+{formattedClickGain} matter</span>
          </span>
        </button>
      </div>

      {/* Upgrades Panel */}
      <section
        aria-labelledby="upgrades-heading"
        className="relative z-10 mt-3.5 w-full max-w-5xl rounded-2xl border border-white/15 bg-[#07060b]/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_58px_rgba(0,0,0,0.78),0_0_50px_rgba(126,34,206,0.12)] backdrop-blur-xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 pb-3">
          <h2
            id="upgrades-heading"
            className="text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            Upgrades
          </h2>

          <div className="flex items-center gap-3.5">
            {specialUpgrades.matterfication >= 1 && (
              <button
                type="button"
                onClick={() => setAutoBuyEnabled((prev) => !prev)}
                className={`min-h-[32px] cursor-pointer rounded-lg border px-2.5 py-1 font-['JetBrains_Mono'] text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  autoBuyEnabled
                    ? 'border-white/40 bg-white/15 text-white hover:bg-white/20'
                    : 'border-white/15 bg-[#0d0c14] text-slate-400 hover:border-white/30 hover:text-slate-200'
                }`}
              >
                Auto-Buy: {autoBuyEnabled ? 'ON' : 'OFF'}
              </button>
            )}
            <span className="font-['JetBrains_Mono'] text-xs tabular-nums text-slate-300/90 whitespace-nowrap">
              Multiplier: {formatMatter(totalMultiplier, notation)}x
            </span>
          </div>
        </div>

        {/* Core 3 Upgrades */}
        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {UPGRADE_DEFINITIONS.map((upgrade) => {
            const level = upgrades[upgrade.id];
            const maxLevel = getUpgradeMaxLevel(upgrade.id, unmatterizeUnlocked);
            const isMaxed = level >= maxLevel;
            const cost = getUpgradeCost(upgrade.id, level);
            const canAfford = !isMaxed && gteBigNum(matter, cost);
            const pulseCount = upgradePulse[upgrade.id];
            const progressRatio = Math.min(1, level / maxLevel);

            let effectSummary = '';
            if (upgrade.id === 'expo') {
              effectSummary =
                level === 0 ? 'Power: Inactive (^0)' : `Power: ^${level}`;
            } else if (upgrade.id === 'generator') {
              effectSummary = `Output: +${formattedRate}/s`;
            } else {
              effectSummary = `Boost: ${formatMatter(duplicatorMult, notation)}x`;
            }

            return (
              <article
                key={`${upgrade.id}-${pulseCount}`}
                className={`upgrade-dot-surface group flex flex-col justify-between rounded-xl border p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_26px_rgba(0,0,0,0.65)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 sm:p-4 ${
                  canAfford
                    ? 'border-white/25 hover:border-white/45'
                    : 'border-white/15 hover:border-white/30'
                } ${pulseCount > 0 ? 'animate-upgrade-pop' : ''}`}
              >
                {pulseCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[15px] font-semibold tracking-tight text-white">
                      {upgrade.name}
                    </h3>
                    <span className="font-['JetBrains_Mono'] text-xs font-medium tabular-nums text-slate-300 whitespace-nowrap shrink-0">
                      Lv {level}/{maxLevel}
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-snug text-slate-300/85">
                    {upgrade.description}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                    <span className="font-['JetBrains_Mono'] text-slate-300">
                      {upgrade.formulaLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-['JetBrains_Mono'] tabular-nums text-white">
                      {effectSummary}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <svg
                      className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                      viewBox="0 0 100 4"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y="0"
                        width={Math.round(progressRatio * 100)}
                        height="4"
                        fill="#ffffff"
                      />
                    </svg>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford || isMaxed}
                  onClick={(event) => handleBuyUpgrade(upgrade.id, maxLevel, event)}
                  className={`relative z-10 mt-3 flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap sm:text-sm ${
                    isMaxed
                      ? 'cursor-default border-white/15 bg-white/10 text-slate-300'
                      : canAfford
                        ? 'cursor-pointer border-white bg-white text-[#07060b] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_6px_18px_rgba(255,255,255,0.2)] hover:bg-slate-100 active:scale-[0.97]'
                        : 'cursor-not-allowed border-white/10 bg-[#0d0c14]/90 text-slate-500'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
                >
                  <span>{isMaxed ? 'Max Level' : 'Upgrade'}</span>
                  <span className="flex items-center gap-1 font-['JetBrains_Mono'] text-xs tabular-nums">
                    {isMaxed ? (
                      <span>
                        {maxLevel}/{maxLevel}
                      </span>
                    ) : (
                      <>
                        <span>{formatMatter(cost, notation)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </button>
              </article>
            );
          })}
        </div>

        {/* 3 Small Unlock Upgrades */}
        <div className="mt-3.5 border-t border-white/10 pt-3.5">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {SPECIAL_UPGRADE_DEFINITIONS.map((spec) => {
              const level = specialUpgrades[spec.id];
              const isUnlocked = level >= spec.maxLevel;
              const canAfford = !isUnlocked && gteBigNum(matter, spec.cost);
              const pulseCount = specialPulse[spec.id];

              return (
                <article
                  key={`${spec.id}-${pulseCount}`}
                  className={`upgrade-dot-surface group flex flex-col justify-between rounded-xl border p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_8px_22px_rgba(0,0,0,0.6)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
                    isUnlocked
                      ? 'border-purple-300/40'
                      : canAfford
                        ? 'border-white/25 hover:border-white/45'
                        : 'border-white/15 hover:border-white/30'
                  } ${pulseCount > 0 ? 'animate-upgrade-pop' : ''}`}
                >
                  {pulseCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3
                        className={`text-sm font-bold tracking-tight ${spec.nameClass}`}
                      >
                        {spec.name}
                      </h3>
                      <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums text-slate-300 whitespace-nowrap shrink-0">
                        Lv {level}/{spec.maxLevel}
                      </span>
                    </div>

                    <p className="mt-1 text-xs leading-snug text-slate-300/85">
                      {spec.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford || isUnlocked}
                    onClick={(event) =>
                      handleBuySpecialUpgrade(spec.id, spec.cost, event)
                    }
                    className={`relative z-10 mt-2.5 flex min-h-[36px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
                      isUnlocked
                        ? 'cursor-default border-purple-300/30 bg-purple-950/35 text-purple-200'
                        : canAfford
                          ? 'cursor-pointer border-white bg-white text-[#07060b] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_6px_16px_rgba(255,255,255,0.2)] hover:bg-slate-100 active:scale-[0.97]'
                          : 'cursor-not-allowed border-white/10 bg-[#0d0c14]/90 text-slate-500'
                    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
                  >
                    <span>{isUnlocked ? 'Unlocked' : 'Unlock'}</span>
                    <span className="flex items-center gap-1 font-['JetBrains_Mono'] tabular-nums">
                      {isUnlocked ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <>
                          <span>{formatMatter(spec.cost, notation)}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </>
                      )}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Small Post-Unmatterize Upgrade: matter get faster! */}
        {unmatterizeUnlocked && (
          <div className="mt-3 border-t border-white/10 pt-3">
            <article
              key={`faster-${fasterPulse}`}
              className={`upgrade-dot-surface group flex flex-col justify-between gap-3 rounded-xl border border-purple-300/35 p-3.5 shadow-[inset_0_1px_0_rgba(216,180,254,0.12),0_8px_22px_rgba(0,0,0,0.6)] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-purple-300/55 md:flex-row md:items-center ${
                fasterPulse > 0 ? 'animate-upgrade-pop' : ''
              }`}
            >
              {fasterPulse > 0 && (
                <span
                  aria-hidden="true"
                  className="animate-panel-flash pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
              )}

              <div className="relative z-10 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="name-glow-purple text-sm font-bold tracking-tight">
                    matter get faster!
                  </h3>
                  <span className="font-['JetBrains_Mono'] text-xs tabular-nums text-slate-300 whitespace-nowrap">
                    Lv {fasterLevel}/{FASTER_MATTER_MAX_LEVEL}
                  </span>
                </div>

                <p className="mt-0.5 text-xs leading-snug text-slate-300/85">
                  Compounds from 5x per level, decaying slowly down to a 1.5x
                  minimum floor.
                </p>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-['JetBrains_Mono'] tabular-nums text-slate-200">
                    Next step: {fasterNextStep.toFixed(3)}x
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-['JetBrains_Mono'] tabular-nums text-white">
                    Total: {formatMatter(fasterMult, notation)}x
                  </span>
                </div>
              </div>

              <div className="relative z-10 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={
                    fasterLevel >= FASTER_MATTER_MAX_LEVEL ||
                    !gteBigNum(matter, fasterCost)
                  }
                  onClick={(event) => handleBuyFasterMatter(false, event)}
                  className={`flex min-h-[38px] items-center justify-between gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
                    fasterLevel >= FASTER_MATTER_MAX_LEVEL
                      ? 'cursor-default border-purple-300/30 bg-purple-950/35 text-purple-200'
                      : gteBigNum(matter, fasterCost)
                        ? 'cursor-pointer border-white bg-white text-[#07060b] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_6px_16px_rgba(255,255,255,0.2)] hover:bg-slate-100 active:scale-[0.97]'
                        : 'cursor-not-allowed border-white/10 bg-[#0d0c14]/90 text-slate-500'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
                >
                  <span>
                    {fasterLevel >= FASTER_MATTER_MAX_LEVEL
                      ? 'Max Level'
                      : 'Upgrade'}
                  </span>
                  {fasterLevel < FASTER_MATTER_MAX_LEVEL && (
                    <span className="flex items-center gap-1 font-['JetBrains_Mono'] tabular-nums">
                      <span>{formatMatter(fasterCost, notation)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>

                {fasterLevel < FASTER_MATTER_MAX_LEVEL && (
                  <button
                    type="button"
                    disabled={fasterBulk.levelsToBuy <= 0}
                    onClick={(event) => handleBuyFasterMatter(true, event)}
                    className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-['JetBrains_Mono'] text-xs font-semibold tabular-nums transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
                      fasterBulk.levelsToBuy > 0
                        ? 'cursor-pointer border-purple-300/50 bg-purple-950/55 text-purple-100 hover:bg-purple-900/70 active:scale-[0.97]'
                        : 'cursor-not-allowed border-white/10 bg-[#0d0c14]/90 text-slate-500'
                    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80`}
                  >
                    Buy Max{fasterBulk.levelsToBuy > 0 ? ` (+${fasterBulk.levelsToBuy})` : ''}
                  </button>
                )}
              </div>
            </article>
          </div>
        )}
      </section>

      {/* Unlocked ???????? Panel */}
      {specialUpgrades.mystery >= 1 && (
        <section
          aria-labelledby="mystery-panel-heading"
          className="relative z-10 mt-3.5 w-full max-w-5xl rounded-2xl border border-white/15 bg-[#07060b]/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_58px_rgba(0,0,0,0.78)] backdrop-blur-xs sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <h2
              id="mystery-panel-heading"
              className="name-glitch-white text-base font-bold tracking-tight sm:text-lg"
            >
              ????????
            </h2>
            <p className="text-xs text-slate-400">
              Hover your mouse over glowing atoms to collect them
            </p>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-stretch">
            <div className="md:col-span-7">
              <AtomFieldPanel
                atoms={atoms}
                notation={notation}
                atomPulse={atomPulse}
                timeWarp={timeWarp * achievementBonuses.gameSpeedMult}
                atomCap={atomCap}
                spawnIntervalSeconds={atomSpawnIntervalSeconds}
                autoCollectIntervalSeconds={autoCollectIntervalSeconds}
                graphicsQuality={graphicsQuality}
                onCollectAtom={handleCollectAtom}
              />
            </div>

            {/* Right side of the ???????? panel: 2 transparent small UIs + compact upgrades underneath */}
            <div className="flex flex-col gap-2 md:col-span-5">
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-baseline justify-between gap-2 rounded-lg border border-white/15 bg-[#0d0b14]/55 px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xs">
                  <span className="text-[11px] font-medium tracking-wide text-slate-400 whitespace-nowrap">
                    Atom Cap
                  </span>
                  <span className="font-['JetBrains_Mono'] text-sm font-semibold tabular-nums text-slate-100 whitespace-nowrap">
                    {atomCap}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 rounded-lg border border-white/15 bg-[#0d0b14]/55 px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xs">
                  <span className="text-[11px] font-medium tracking-wide text-slate-400 whitespace-nowrap">
                    Spawn Speed
                  </span>
                  <span className="font-['JetBrains_Mono'] text-sm font-semibold tabular-nums text-slate-100 whitespace-nowrap">
                    {atomSpawnIntervalSeconds >= 0.01
                      ? `${atomSpawnIntervalSeconds.toFixed(2)}s`
                      : atomSpawnIntervalSeconds >= 0.0001
                        ? `${atomSpawnIntervalSeconds.toFixed(4)}s`
                        : `${formatMatter(1 / atomSpawnIntervalSeconds, notation)}/s`}
                  </span>
                </div>
              </div>

              <AtomUpgradesSection
                atoms={atoms}
                atomGain={atomGain}
                notation={notation}
                atomUpgrades={atomUpgrades}
                atomUpgradePulse={atomUpgradePulse}
                onBuyAtomUpgrade={handleBuyAtomUpgrade}
              />
            </div>
          </div>

          <DeAtomizeSection
            atoms={atoms}
            matter={matter}
            notation={notation}
            protons={protons}
            neutrons={neutrons}
            electrons={electrons}
            protonUpgrades={protonUpgrades}
            neutronUpgrades={neutronUpgrades}
            electronCompleted={electronCompleted}
            reactorUpgrades={reactorUpgrades}
            activeResearch={activeResearch}
            autoCollectEnabled={autoCollectEnabled}
            atomAutoBuyEnabled={atomAutoBuyEnabled}
            pnAutoBuyEnabled={pnAutoBuyEnabled}
            adminMultiplier={adminMultiplier}
            onToggleAutoCollect={() => setAutoCollectEnabled((prev) => !prev)}
            onToggleAtomAutoBuy={() => setAtomAutoBuyEnabled((prev) => !prev)}
            onTogglePnAutoBuy={() => setPnAutoBuyEnabled((prev) => !prev)}
            onDeAtomize={handleDeAtomize}
            onBuyProtonUpgrade={handleBuyProtonUpgrade}
            onBuyNeutronUpgrade={handleBuyNeutronUpgrade}
            onStartElectronResearch={handleStartElectronResearch}
            onBuyReactorUpgrade={handleBuyReactorUpgrade}
          />
        </section>
      )}

      {/* Standalone BREAK UNIVERSE Button (outside and underneath both Reactor and ???????? panels) */}
      {specialUpgrades.mystery >= 1 && reactorUpgrades.overheat >= 1 && (
        <div className="relative z-10 mt-5 w-full max-w-5xl">
          {universeBroken ? (
            <div
              aria-label="Universe shattered"
              className="flex min-h-[72px] w-full items-center justify-center gap-3 rounded-2xl border border-purple-900/60 bg-[#05010a]/95 px-6 py-4 text-sm font-bold tracking-[0.28em] text-purple-300/60 uppercase shadow-[inset_0_1px_0_rgba(168,85,247,0.12),0_12px_36px_rgba(0,0,0,0.9)] select-none sm:text-base"
            >
              <Orbit
                className="h-4 w-4 text-purple-500/60"
                aria-hidden="true"
              />
              <span>UNIVERSE SHATTERED</span>
              <Orbit
                className="h-4 w-4 text-purple-500/60"
                aria-hidden="true"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={handleBreakUniverse}
              className="break-universe-btn flex min-h-[84px] w-full cursor-pointer items-center justify-center gap-4 rounded-2xl border border-purple-700/70 px-6 py-5 text-lg font-black tracking-[0.34em] text-purple-100 transition-[border-color,brightness] duration-200 hover:border-purple-400/80 hover:brightness-115 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/80 sm:text-xl whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className="break-universe-nebula pointer-events-none absolute inset-0"
              />
              <span
                aria-hidden="true"
                className="break-universe-sweep pointer-events-none absolute inset-0"
              />
              <Orbit
                className="relative z-10 h-5 w-5 text-purple-400/80 drop-shadow-[0_0_10px_rgba(88,28,135,0.95)]"
                aria-hidden="true"
              />
              <span className="break-universe-text relative z-10">
                BREAK UNIVERSE
              </span>
              <Orbit
                className="relative z-10 h-5 w-5 text-purple-400/80 drop-shadow-[0_0_10px_rgba(88,28,135,0.95)]"
                aria-hidden="true"
              />
            </button>
          )}
          {universeBreakNotice && (
            <p
              role="status"
              aria-live="polite"
              className="mt-2.5 text-center font-['JetBrains_Mono'] text-xs text-purple-300/75 drop-shadow-[0_0_10px_rgba(88,28,135,0.6)]"
            >
              {universeBreakNotice}
            </p>
          )}
        </div>
      )}

      {/* Bottom-Right Transparent Timers HUD */}
      <aside
        aria-label="Game and real time timers"
        className="pointer-events-none fixed right-4 bottom-4 z-20 rounded-lg border border-white/15 bg-transparent px-2.5 py-1.5 backdrop-blur-xs sm:right-5 sm:bottom-5"
      >
        <div className="flex flex-col gap-0.5 text-[11px] leading-tight">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-slate-400">Game Time</span>
            <span className="font-['JetBrains_Mono'] font-medium tabular-nums text-slate-100">
              {formatDuration(gameTimeSeconds)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-slate-400">Real Time</span>
            <span className="font-['JetBrains_Mono'] font-medium tabular-nums text-slate-200">
              {formatDuration(realTimeSeconds)}
            </span>
          </div>
        </div>
      </aside>

      </div>
      )}

      {/* Full-screen Break Universe Cutscene */}
      {isBreakCutsceneOpen && (
        <UniverseBreakCutscene
          onWhiteoutPeak={() => {
            setUniverseBroken(true);
            setUniverseGlitchActive(!universeGlitchFixed);
          }}
          onFinish={() => {
            setIsBreakCutsceneOpen(false);
          }}
        />
      )}

      {/* Full-screen Infinite Seals screen (pure black + options + infinities UI only) */}
      {isInfiniteSealsOpen && (
        <InfiniteSealsScreen
          infinities={infinities}
          infinitiesPerSec={0.01}
          onBack={() => setIsInfiniteSealsOpen(false)}
        />
      )}

      {/* One-time Full-screen Infinity Cutscene */}
      {isInfinityCutsceneOpen && (
        <InfinityCutscene onComplete={handleInfinityCutsceneComplete} />
      )}

      {/* Full-screen Exploding Cells & Life Animation on every Evolution tier up */}
      {evolutionBurst && (
        <EvolutionBurstAnimation
          key={evolutionBurst.id}
          tier={evolutionBurst.tier}
          graphicsQuality={graphicsQuality}
          onComplete={() => setEvolutionBurst(null)}
        />
      )}

      {/* Achievement Unlocked Toast */}
      {achievementToast && (
        <div
          key={`${achievementToast.title}-${achievementToast.rewardLabel}`}
          role="status"
          aria-live="polite"
          className={`animate-settings-pop fixed right-4 bottom-18 z-[95] flex max-w-[330px] items-center gap-3 overflow-hidden rounded-2xl border px-3.5 py-3 backdrop-blur-md sm:right-5 sm:bottom-20 ${
            achievementToast.isTier15
              ? 'tier13-toast-glow'
              : achievementToast.isTier14
                ? 'tier14-inf-toast-glow'
                : achievementToast.isTier13
                  ? 'border-rose-400/58 bg-gradient-to-br from-[#230c10]/96 via-[#111015]/96 to-[#070709]/98 shadow-[inset_0_1px_0_rgba(254,202,202,0.22),0_18px_44px_rgba(0,0,0,0.86),0_0_26px_rgba(244,63,94,0.28)]'
                  : achievementToast.isTier12
                    ? 'tier12-enchant-toast-glow'
                    : achievementToast.isTier11
                      ? 'tier11-toast-glow'
                      : achievementToast.isTier10
                        ? 'border-sky-400/55 bg-[#060f19]/95 shadow-[inset_0_1px_0_rgba(186,230,253,0.22),0_18px_44px_rgba(0,0,0,0.84),0_0_26px_rgba(14,165,233,0.26)]'
                        : achievementToast.isCh2
                          ? 'border-emerald-400/50 bg-[#08070f]/94 shadow-[inset_0_1px_0_rgba(110,231,183,0.2),0_18px_44px_rgba(0,0,0,0.82),0_0_26px_rgba(16,185,129,0.24)]'
                          : 'border-yellow-300/42 bg-[#08070f]/94 shadow-[inset_0_1px_0_rgba(254,240,138,0.2),0_18px_44px_rgba(0,0,0,0.82),0_0_26px_rgba(250,204,21,0.2)]'
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              achievementToast.isTier15
                ? 'border-amber-300/80 bg-gradient-to-br from-amber-500/40 via-zinc-950/80 to-red-700/45 text-amber-100 shadow-[0_0_22px_rgba(245,196,66,0.65)]'
                : achievementToast.isTier14
                  ? 'border-[#fef08a]/85 bg-gradient-to-br from-amber-400/35 via-zinc-950/90 to-black text-[#fef9c3] shadow-[0_0_20px_rgba(253,224,71,0.62)]'
                  : achievementToast.isTier13
                    ? 'border-rose-300/75 bg-gradient-to-br from-rose-700/45 via-zinc-950/80 to-red-900/45 text-rose-50 shadow-[0_0_18px_rgba(244,63,94,0.52)]'
                    : achievementToast.isTier12
                      ? 'border-fuchsia-300/72 bg-gradient-to-br from-purple-700/50 via-fuchsia-600/35 to-pink-500/25 text-fuchsia-50 shadow-[0_0_18px_rgba(232,121,249,0.55)]'
                      : achievementToast.isTier11
                        ? 'border-amber-200/70 bg-gradient-to-br from-amber-300/30 via-yellow-200/20 to-cyan-300/20 text-amber-100 shadow-[0_0_18px_rgba(253,224,71,0.5)]'
                        : achievementToast.isTier10
                          ? 'border-sky-300/50 bg-sky-500/18 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.34)]'
                          : achievementToast.isCh2
                            ? 'border-emerald-400/45 bg-emerald-500/16 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,0.28)]'
                            : 'border-yellow-300/42 bg-yellow-400/15 text-yellow-200 shadow-[0_0_14px_rgba(250,204,21,0.24)]'
            }`}
          >
            {achievementToast.isTier15 ||
            achievementToast.isTier14 ||
            achievementToast.isTier13 ||
            achievementToast.isTier12 ||
            achievementToast.isTier11 ? (
              <Crown className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Trophy className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0 flex-1 pr-1">
            <p
              className={`text-[10px] font-bold tracking-[0.1em] uppercase ${
                achievementToast.isTier15
                  ? 'tier13-title-shimmer'
                  : achievementToast.isTier14
                    ? 'tier14-inf-title'
                    : achievementToast.isTier13
                      ? 'text-rose-200'
                      : achievementToast.isTier12
                        ? 'tier12-enchant-title'
                        : achievementToast.isTier11
                          ? 'tier11-title-shimmer'
                          : achievementToast.isTier10
                            ? 'text-sky-300'
                            : achievementToast.isCh2
                              ? 'text-emerald-300'
                              : 'text-yellow-300'
              }`}
            >
              {achievementToast.isTier15
                ? 'Tier 15 Darkmatter Sovereign'
                : achievementToast.isTier14
                  ? 'Tier 14 · Threshold of Infinity'
                  : achievementToast.isTier13
                    ? 'Tier 13 Secretency & Infirmary'
                    : achievementToast.isTier12
                      ? 'Tier 12 Enchanted Rune'
                      : achievementToast.isTier11
                        ? 'Tier 11 Divinity Unlocked'
                        : achievementToast.isTier10
                          ? 'Tier 10 Unlocked'
                          : achievementToast.isCh2
                            ? 'Chapter 2 Unlocked'
                            : 'Achievement Unlocked'}
            </p>
            <p className="truncate text-[13px] font-semibold tracking-tight text-white">
              {achievementToast.title}
            </p>
            <p className="truncate font-['JetBrains_Mono'] text-[10.5px] tabular-nums text-slate-300/90">
              {achievementToast.isTier15 ||
              achievementToast.isTier14 ||
              achievementRewardsEnabled
                ? achievementToast.rewardLabel
                : `${achievementToast.rewardLabel} (Paused)`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAchievementToast(null)}
            aria-label="Dismiss achievement notification"
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span
            aria-hidden="true"
            className={`animate-toast-countdown pointer-events-none absolute inset-x-0 bottom-0 h-[2px] ${
              achievementToast.isTier15
                ? 'bg-gradient-to-r from-amber-300 via-zinc-900 to-red-600'
                : achievementToast.isTier14
                  ? 'bg-gradient-to-r from-zinc-900 via-amber-300 to-white'
                  : achievementToast.isTier13
                    ? 'bg-gradient-to-r from-zinc-500 via-red-500 to-rose-200'
                    : achievementToast.isTier12
                      ? 'bg-gradient-to-r from-purple-400 via-fuchsia-300 to-pink-300'
                      : achievementToast.isTier11
                        ? 'bg-gradient-to-r from-amber-300 via-white to-cyan-300'
                        : achievementToast.isTier10
                          ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300'
                          : achievementToast.isCh2
                            ? 'bg-gradient-to-r from-emerald-400 to-lime-300'
                            : 'bg-gradient-to-r from-amber-300 to-yellow-200'
            }`}
          />
        </div>
      )}

      {/* 60fps Particle & Shockwave VFX Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      />
    </main>
  );
}
