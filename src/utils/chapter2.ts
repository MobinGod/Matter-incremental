import {
  type BigNum,
  ONE,
  addBigNum,
  cmpBigNum,
  fromNumber,
  getHyper,
  getLayer,
  gteBigNum,
  log10ToNumber,
  makeHyperBigNum,
  mulBigNum,
  normalizeBigNum,
  pow10BigNum,
  powBigNum,
} from '../utils/bignum';

export interface EvolutionTierDefinition {
  tier: number;
  name: string;
  cost: BigNum;
  unlocksText: string;
}

export const EVOLUTION_TIERS: ReadonlyArray<EvolutionTierDefinition> = [
  {
    tier: 1,
    name: 'Tier I — Primordial Spark',
    cost: { mantissa: 1, exponent: 1_200_000 }, // 1e1.2M
    unlocksText:
      'Unlocks Single Cell Organism (+1/s) & the Upgrade Tree of Life.',
  },
  {
    tier: 2,
    name: 'Tier II — Ascendant Evolution',
    cost: { mantissa: 1, exponent: 415_500_000_000 }, // 1e415.5B
    unlocksText:
      'Unlocks Mytosis, Rune of Cycle, ^2 Single Cells & ^100 Ch. 1 stats.',
  },
  {
    tier: 3,
    name: 'Tier III — Sovereign Transcendence',
    cost: { mantissa: 1, exponent: 1_500, layer: 3 }, // 1e^4(1.5k) Matter
    unlocksText:
      '^2 Single Cells & Multicells (stacks w/ T2) & ^1.5k Ch. 1 stats.',
  },
  {
    tier: 4,
    name: 'Tier IV — Omniversal Apex',
    cost: { mantissa: 1, exponent: 105.36, hyper: 3 }, // 10↑↑↑2.29e105 Matter (Lv 350 Hyper-Growth)
    unlocksText:
      '^10 Ch. 2 stats, ↑↑↑1e200 Ch. 1 stats & unlocks 5 blood-crimson Sentiental runes.',
  },
  {
    tier: 5,
    name: 'Tier V — Redacted Singularity',
    cost: { mantissa: 1, exponent: 6_250, hyper: 3 }, // 10↑↑↑1e6.25k Matter (requires Hyper-Growth Lv 1500 trio + all 5 Sentiental maxed)
    unlocksText:
      '^25 Ch. 2 stats, ↑↑↑1e10k Ch. 1 stats, 6 Secretency runes (2 per tab) & 3 new Mytosis upgrades.',
  },
  {
    tier: 6,
    name: 'Tier VI',
    cost: { mantissa: 1, exponent: 720_000, hyper: 3 }, // exact 10↑↑↑1e720k Matter
    unlocksText: '(_____ _____ _______)',
  },
];

export const MAX_EVOLUTION_TIER = EVOLUTION_TIERS.length;

export const EVOLUTION_TIER_2_SINGLE_CELL_EXP = 2;
export const EVOLUTION_TIER_2_MULTICELL_EXP = 1;
export const EVOLUTION_TIER_2_CH1_EXP = 100;
export const EVOLUTION_TIER_3_SINGLE_CELL_EXP = 4; // Tier 2 (^2) stacked with Tier 3 (^2)
export const EVOLUTION_TIER_3_MULTICELL_EXP = 2;
export const EVOLUTION_TIER_3_CH1_EXP = 1_500;
export const EVOLUTION_TIER_4_SINGLE_CELL_EXP = 10;
export const EVOLUTION_TIER_4_MULTICELL_EXP = 10;
export const EVOLUTION_TIER_4_CH1_PENT_EXP = 200; // 10↑↑↑1e200
export const EVOLUTION_TIER_4_CH1_PENT_VALUE: BigNum = makeHyperBigNum(
  3,
  normalizeBigNum(1, EVOLUTION_TIER_4_CH1_PENT_EXP, 0, 0),
  1
);
export const EVOLUTION_TIER_5_SINGLE_CELL_EXP = 25;
export const EVOLUTION_TIER_5_MULTICELL_EXP = 25;
export const EVOLUTION_TIER_5_CH1_PENT_EXP = 10_000; // 10↑↑↑1e10k
export const EVOLUTION_TIER_5_CH1_PENT_VALUE: BigNum = makeHyperBigNum(
  3,
  normalizeBigNum(1, EVOLUTION_TIER_5_CH1_PENT_EXP, 0, 0),
  1
);

export function getEvolutionTierExponents(evolutionTier: number): {
  singleCellExp: number;
  multicellExp: number;
  ch1Exp: number;
} {
  if (evolutionTier >= 5) {
    return {
      singleCellExp: EVOLUTION_TIER_5_SINGLE_CELL_EXP,
      multicellExp: EVOLUTION_TIER_5_MULTICELL_EXP,
      ch1Exp: EVOLUTION_TIER_3_CH1_EXP,
    };
  }
  if (evolutionTier >= 4) {
    return {
      singleCellExp: EVOLUTION_TIER_4_SINGLE_CELL_EXP,
      multicellExp: EVOLUTION_TIER_4_MULTICELL_EXP,
      ch1Exp: EVOLUTION_TIER_3_CH1_EXP,
    };
  }
  if (evolutionTier >= 3) {
    return {
      singleCellExp: EVOLUTION_TIER_3_SINGLE_CELL_EXP,
      multicellExp: EVOLUTION_TIER_3_MULTICELL_EXP,
      ch1Exp: EVOLUTION_TIER_3_CH1_EXP,
    };
  }
  if (evolutionTier >= 2) {
    return {
      singleCellExp: EVOLUTION_TIER_2_SINGLE_CELL_EXP,
      multicellExp: EVOLUTION_TIER_2_MULTICELL_EXP,
      ch1Exp: EVOLUTION_TIER_2_CH1_EXP,
    };
  }
  return { singleCellExp: 1, multicellExp: 1, ch1Exp: 1 };
}

/** Raises `value` to `exponent` when exponent > 1 and value >= 1 (never shrinks small values). */
export function applyEvolutionBoost(value: BigNum, exponent: number): BigNum {
  if (exponent <= 1 || !gteBigNum(value, ONE)) return value;
  return powBigNum(value, exponent);
}

/** Applies Evolution Tier 4 (↑↑↑1e200) or Tier 5 (↑↑↑1e10k) Chapter 1 pentation floor to any positive Ch. 1 stat. */
export function applyEvolutionCh1HyperBoost(
  value: BigNum,
  evolutionTier: number
): BigNum {
  if (evolutionTier < 4 || value.mantissa <= 0 || cmpBigNum(value, ONE) <= 0) {
    return value;
  }
  const target =
    evolutionTier >= 5
      ? EVOLUTION_TIER_5_CH1_PENT_VALUE
      : EVOLUTION_TIER_4_CH1_PENT_VALUE;
  return cmpBigNum(target, value) > 0 ? target : value;
}

// ============================================================================
// Upgrade Tree of Life (Root + 5 Branch Upgrade Trees)
// ============================================================================

export type TreeOfLifeUpgradeId = 'automateCh1';

export type TreeBranchId =
  | 'chloroplast'
  | 'mitosis'
  | 'cytoplasm'
  | 'symbiote'
  | 'biosphere'
  | 'dnaHelix'
  | 'ribosome'
  | 'mitochondria'
  | 'neuron'
  | 'extremophile'
  | 'primordialApex'
  | 'cosmicPhotosynthesis'
  | 'cellularSingularity'
  | 'genesisOmega'
  // 4 Heavenly Upgrade Trees (unlocked by The Tree of Heavens)
  | 'astralCanopy'
  | 'empyreanSap'
  | 'celestialRoot'
  | 'sovereignBloom'
  // 10 Infirmary Upgrade Trees (unlocked by The Infirmary... at Evolution Tier 5)
  | 'triageSpire'
  | 'marrowConduit'
  | 'serumCanopy'
  | 'sutureRoots'
  | 'vitalWard'
  | 'plasmaAtrium'
  | 'biopsyNexus'
  | 'quarantineVeil'
  | 'panaceaHeart'
  | 'infirmaryApex'
  // 1 Cracked Infinity Upgrade Tree (unlocked at Evolution Tier 6; manual purchase only)
  | 'infinityRoot';

export const INFINITY_TREE_BRANCH_ID: TreeBranchId = 'infinityRoot';

export interface TreeOfLifeLevels {
  automateCh1: boolean;
  branches: Record<TreeBranchId, number>;
}

export interface TreeOfLifeUpgradeDefinition {
  id: TreeOfLifeUpgradeId;
  name: string;
  cost: BigNum;
  description: string;
}

export interface TreeBranchDefinition {
  id: TreeBranchId;
  name: string;
  subtitle: string;
  maxLevel: number;
  /** Base Single Cell Organism cost (fixed for every level if costGrowthPerLevel is omitted) */
  fixedCost: BigNum;
  /** Optional per-level exponential cost multiplier (for endgame branches) */
  costGrowthPerLevel?: number;
  /** Optional exact per-level log10 Single Cell cost table (for final branches past 1e770) */
  costLogTable?: ReadonlyArray<number>;
  /** Optional hyper-log layer-1 cost base & step (cost = 10^(10^(base + level * step))) */
  costHyperExpBase?: number;
  costHyperExpStep?: number;
  /** True for the 6 insanely hard endgame canopy branches */
  isEndgame?: boolean;
  /** True for the 3 final crown upgrade trees */
  isFinal?: boolean;
  /** True for the 4 Heavenly branches unlocked by The Tree of Heavens */
  isHeavenly?: boolean;
  /** True for the 10 Infirmary branches unlocked by The Infirmary... */
  isInfirmary?: boolean;
  /** True for the Evolution Tier 6 Infinity Tree upgrade (never auto-bought) */
  isInfinity?: boolean;
  /** When true, Autotree must skip this branch and the player must buy it manually */
  excludeFromAutoBuy?: boolean;
  /** Optional passive Multicell gain per second as % of pending reset MC (per level) */
  passiveMcPercentPerLevel?: number;
  accentHex: string;
  cellMultPerLevel: number;
  cellExpPerLevel: number;
  matterMultPerLevel: BigNum;
  atomMultPerLevel: number;
  atomSpeedAddPerLevel: number;
  protonMultPerLevel: number;
  neutronMultPerLevel: number;
  electronMultPerLevel: number;
  cellEffectText: string;
  ch1EffectText: string;
}

export const TREE_OF_HEAVENS_BONUS_LEVELS = 50;

export function getEffectiveTreeBranchMaxLevel(
  def: TreeBranchDefinition,
  treeOfHeavensUnlocked = false
): number {
  if (def.isHeavenly || def.isInfirmary || def.isInfinity) return def.maxLevel;
  return def.maxLevel + (treeOfHeavensUnlocked ? TREE_OF_HEAVENS_BONUS_LEVELS : 0);
}

export const TREE_OF_LIFE_UPGRADES: ReadonlyArray<TreeOfLifeUpgradeDefinition> = [
  {
    id: 'automateCh1',
    name: 'Automate everything in chapter 1',
    cost: fromNumber(100_000), // 100k single cell organism
    description:
      'Auto-buys every Matter, Special, Faster, Atom, Proton, Neutron, Electron Research, and Reactor upgrade, and passively generates Atoms, Protons, Neutrons, and Electrons per second based on reset gains.',
  },
];

// Simulation-verified 11 branch upgrade trees (total Ch. 2 completion ≈ 15–16 min)
// Original 5 core branches (fixed prices) + 6 insanely hard endgame branches (Lv 9–24, exponential scaling).
export const TREE_BRANCH_DEFINITIONS: ReadonlyArray<TreeBranchDefinition> = [
  {
    id: 'chloroplast',
    name: 'Chloroplast Surge',
    subtitle: 'Photosynthetic Branch',
    maxLevel: 73,
    fixedCost: { mantissa: 3.16, exponent: 98 }, // 1e98.5 fixed per level
    accentHex: '#a3e635',
    cellMultPerLevel: 1.16,
    cellExpPerLevel: 0,
    matterMultPerLevel: { mantissa: 1, exponent: 3 }, // 1e3x Matter/lv
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '1.16x Single Cells / lv',
    ch1EffectText: '1e3x Matter / lv',
  },
  {
    id: 'mitosis',
    name: 'Mitosis Roots',
    subtitle: 'Division Branch',
    maxLevel: 54,
    fixedCost: { mantissa: 1.26, exponent: 105 }, // 1e105.1 fixed per level
    accentHex: '#4ade80',
    cellMultPerLevel: 1.24,
    cellExpPerLevel: 0,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1.8,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '1.24x Single Cells / lv',
    ch1EffectText: '1.8x Atoms / lv',
  },
  {
    id: 'cytoplasm',
    name: 'Primordial Bark',
    subtitle: 'Membrane Branch',
    maxLevel: 85,
    fixedCost: { mantissa: 1.26, exponent: 123 }, // 1e123.1 fixed per level
    accentHex: '#34d399',
    cellMultPerLevel: 1.12,
    cellExpPerLevel: 0.004,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 2,
    neutronMultPerLevel: 2,
    electronMultPerLevel: 1,
    cellEffectText: '1.12x & +0.004 exp / lv',
    ch1EffectText: '2x Protons & Neutrons / lv',
  },
  {
    id: 'symbiote',
    name: 'Electron Mycelium',
    subtitle: 'Bio-Electric Branch',
    maxLevel: 62,
    fixedCost: { mantissa: 1, exponent: 170 }, // 1e170 fixed per level
    accentHex: '#38bdf8',
    cellMultPerLevel: 1.22,
    cellExpPerLevel: 0,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0.12,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 2.5,
    cellEffectText: '1.22x Single Cells / lv',
    ch1EffectText: '2.5x Electrons & +12% Atom speed / lv',
  },
  {
    id: 'biosphere',
    name: 'Canopy Ascension',
    subtitle: 'Apex Life Branch',
    maxLevel: 41,
    fixedCost: { mantissa: 3.16, exponent: 195 }, // 1e195.5 fixed per level
    accentHex: '#facc15',
    cellMultPerLevel: 1.65,
    cellExpPerLevel: 0,
    matterMultPerLevel: fromNumber(5),
    atomMultPerLevel: 5,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 5,
    neutronMultPerLevel: 5,
    electronMultPerLevel: 5,
    cellEffectText: '1.65x Single Cells / lv',
    ch1EffectText: '5x ALL Ch. 1 currencies / lv',
  },

  // 6 Insanely Hard Endgame Upgrade Trees (varied max levels 9–24, steep exponential cost scaling)
  {
    id: 'dnaHelix',
    name: 'Genesis Double-Helix',
    subtitle: 'Endgame Genomic Branch',
    maxLevel: 21,
    fixedCost: { mantissa: 1.26, exponent: 232 }, // 1e232.1 base, x1e1.55/lv
    costGrowthPerLevel: Math.pow(10, 1.55),
    isEndgame: true,
    accentHex: '#2dd4bf',
    cellMultPerLevel: 1.5,
    cellExpPerLevel: 0.012,
    matterMultPerLevel: { mantissa: 1, exponent: 5 },
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '1.5x & +0.012 exp / lv',
    ch1EffectText: '1e5x Matter / lv',
  },
  {
    id: 'ribosome',
    name: 'Ribosome Citadel',
    subtitle: 'Endgame Synthesis Branch',
    maxLevel: 16,
    fixedCost: { mantissa: 1.26, exponent: 287 }, // 1e287.1 base, x1e2.35/lv
    costGrowthPerLevel: Math.pow(10, 2.35),
    isEndgame: true,
    accentHex: '#fb923c',
    cellMultPerLevel: 2.0,
    cellExpPerLevel: 0.015,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1000,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '2x & +0.015 exp / lv',
    ch1EffectText: '1e3x Atoms / lv',
  },
  {
    id: 'mitochondria',
    name: 'Mitochondrial Core',
    subtitle: 'Endgame Powerhouse Branch',
    maxLevel: 24,
    fixedCost: { mantissa: 1.58, exponent: 349 }, // 1e349.2 base, x1e2.55/lv
    costGrowthPerLevel: Math.pow(10, 2.55),
    isEndgame: true,
    accentHex: '#f43f5e',
    cellMultPerLevel: 1.8,
    cellExpPerLevel: 0.018,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 25,
    neutronMultPerLevel: 25,
    electronMultPerLevel: 1,
    cellEffectText: '1.8x & +0.018 exp / lv',
    ch1EffectText: '25x Protons & Neutrons / lv',
  },
  {
    id: 'neuron',
    name: 'Proto-Neural Web',
    subtitle: 'Endgame Cognition Branch',
    maxLevel: 12,
    fixedCost: { mantissa: 6.31, exponent: 444 }, // 1e444.8 base, x1e4.5/lv
    costGrowthPerLevel: Math.pow(10, 4.5),
    isEndgame: true,
    accentHex: '#c084fc',
    cellMultPerLevel: 3.2,
    cellExpPerLevel: 0.025,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0.35,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 50,
    cellEffectText: '3.2x & +0.025 exp / lv',
    ch1EffectText: '50x Electrons & +35% Atom spd / lv',
  },
  {
    id: 'extremophile',
    name: 'Void Extremophile',
    subtitle: 'Endgame Abyss Branch',
    maxLevel: 9,
    fixedCost: { mantissa: 1.26, exponent: 535 }, // 1e535.1 base, x1e6.8/lv
    costGrowthPerLevel: Math.pow(10, 6.8),
    isEndgame: true,
    accentHex: '#e879f9',
    cellMultPerLevel: 4.5,
    cellExpPerLevel: 0.032,
    matterMultPerLevel: fromNumber(100),
    atomMultPerLevel: 100,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 100,
    neutronMultPerLevel: 100,
    electronMultPerLevel: 100,
    cellEffectText: '4.5x & +0.032 exp / lv',
    ch1EffectText: '100x ALL Ch. 1 currencies / lv',
  },
  {
    id: 'primordialApex',
    name: 'Heart of the Biosphere',
    subtitle: 'Final Endgame Crown',
    maxLevel: 19,
    fixedCost: { mantissa: 1, exponent: 633 }, // 1e633 base, x1e5.0/lv
    costGrowthPerLevel: Math.pow(10, 5.0),
    isEndgame: true,
    accentHex: '#fef08a',
    cellMultPerLevel: 2.8,
    cellExpPerLevel: 0.022,
    matterMultPerLevel: fromNumber(250),
    atomMultPerLevel: 250,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 250,
    neutronMultPerLevel: 250,
    electronMultPerLevel: 250,
    cellEffectText: '2.8x & +0.022 exp / lv',
    ch1EffectText: '250x ALL Ch. 1 currencies / lv',
  },

  // 3 Final Upgrade Trees (varied max levels 14, 22, 17 — ~5.0 minutes alone post-endgame)
  // Primarily boost Matter & Single Cell Organisms.
  {
    id: 'cosmicPhotosynthesis',
    name: 'Cosmic Photosynthesis',
    subtitle: 'Final Light-Matter Tree',
    maxLevel: 14,
    fixedCost: { mantissa: 4.57, exponent: 772 }, // 1e772.66 -> 1e932.82 (~70s)
    costLogTable: [
      772.66, 784.45, 796.32, 808.29, 820.34, 832.48, 844.71,
      857.03, 869.44, 881.93, 894.52, 907.2, 919.96, 932.82,
    ],
    isEndgame: true,
    isFinal: true,
    accentHex: '#6ee7b7',
    cellMultPerLevel: 10,
    cellExpPerLevel: 0.045,
    matterMultPerLevel: { mantissa: 1, exponent: 12 }, // 1e12x Matter/lv
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '10x & +0.045 exp / lv',
    ch1EffectText: '1e12x Matter / lv',
  },
  {
    id: 'cellularSingularity',
    name: 'Cellular Singularity',
    subtitle: 'Final Event-Horizon Tree',
    maxLevel: 22,
    fixedCost: { mantissa: 3.47, exponent: 945 }, // 1e945.54 -> 1e1336.17 (~121s)
    costLogTable: [
      945.54, 962.61, 979.83, 997.2, 1014.73, 1032.41, 1050.24, 1068.23,
      1086.37, 1104.67, 1123.12, 1141.72, 1160.47, 1179.38, 1198.44, 1217.66,
      1237.02, 1256.55, 1276.22, 1296.05, 1316.04, 1336.17,
    ],
    isEndgame: true,
    isFinal: true,
    accentHex: '#38bdf8',
    cellMultPerLevel: 25,
    cellExpPerLevel: 0.055,
    matterMultPerLevel: { mantissa: 1, exponent: 20 }, // 1e20x Matter/lv
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '25x & +0.055 exp / lv',
    ch1EffectText: '1e20x Matter / lv',
  },
  {
    id: 'genesisOmega',
    name: 'Omega Biosphere',
    subtitle: 'Final Sun-Crown Tree',
    maxLevel: 17,
    fixedCost: { mantissa: 1.86, exponent: 1356 }, // 1e1356.27 -> 1e1850.43 (~109s)
    costLogTable: [
      1356.27, 1384.91, 1413.85, 1443.09, 1472.62, 1502.46, 1532.6, 1563.03,
      1593.77, 1624.8, 1656.14, 1687.77, 1719.7, 1751.94, 1784.47, 1817.3,
      1850.43,
    ],
    isEndgame: true,
    isFinal: true,
    accentHex: '#fde047',
    cellMultPerLevel: 100,
    cellExpPerLevel: 0.075,
    matterMultPerLevel: { mantissa: 1, exponent: 50 }, // 1e50x Matter/lv
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '100x & +0.075 exp / lv',
    ch1EffectText: '1e50x Matter / lv',
  },

  // 4 Heavenly Upgrade Trees (unlocked by The Tree of Heavens; max levels 28, 34, 39, 43)
  {
    id: 'astralCanopy',
    name: 'Astral Canopy',
    subtitle: 'Heavenly Starlight Tree',
    maxLevel: 28,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(188))),
    costHyperExpBase: 188,
    costHyperExpStep: 11.4,
    isEndgame: true,
    isHeavenly: true,
    accentHex: '#fef3c7',
    cellMultPerLevel: 1000,
    cellExpPerLevel: 0.25,
    matterMultPerLevel: { mantissa: 1, exponent: 120 },
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '1kx & +0.25 exp / lv',
    ch1EffectText: '1e120x Matter / lv',
  },
  {
    id: 'empyreanSap',
    name: 'Empyrean Sap',
    subtitle: 'Heavenly Vitality Tree',
    maxLevel: 34,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(190))),
    costHyperExpBase: 190,
    costHyperExpStep: 9.9,
    isEndgame: true,
    isHeavenly: true,
    accentHex: '#bae6fd',
    cellMultPerLevel: 5000,
    cellExpPerLevel: 0.4,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1e25,
    atomSpeedAddPerLevel: 2.0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: '5kx & +0.40 exp / lv',
    ch1EffectText: '1e25x Atoms & +200% spd / lv',
  },
  {
    id: 'celestialRoot',
    name: 'Celestial Root',
    subtitle: 'Heavenly Firmament Tree',
    maxLevel: 39,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(192))),
    costHyperExpBase: 192,
    costHyperExpStep: 9.0,
    isEndgame: true,
    isHeavenly: true,
    accentHex: '#e9d5ff',
    cellMultPerLevel: 25000,
    cellExpPerLevel: 0.6,
    matterMultPerLevel: { mantissa: 1, exponent: 40 },
    atomMultPerLevel: 1e40,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e40,
    neutronMultPerLevel: 1e40,
    electronMultPerLevel: 1e40,
    cellEffectText: '25kx & +0.60 exp / lv',
    ch1EffectText: '1e40x ALL Ch. 1 / lv',
  },
  {
    id: 'sovereignBloom',
    name: 'Sovereign Bloom',
    subtitle: 'Heavenly Multicell Crown',
    maxLevel: 43,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(186))),
    costHyperExpBase: 186,
    costHyperExpStep: 8.45,
    isEndgame: true,
    isHeavenly: true,
    passiveMcPercentPerLevel: 1,
    accentHex: '#ffd700',
    cellMultPerLevel: 100000,
    cellExpPerLevel: 1.0,
    matterMultPerLevel: { mantissa: 1, exponent: 60 },
    atomMultPerLevel: 1e60,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e60,
    neutronMultPerLevel: 1e60,
    electronMultPerLevel: 1e60,
    cellEffectText: '+1% passive MC/s & +1 exp / lv',
    ch1EffectText: '1e60x ALL Ch. 1 / lv',
  },
  // 10 Infirmary Upgrade Trees (unlocked by The Infirmary... at Evolution Tier 5).
  // Early levels start right at 1e1e574–1e1e578 SC; maxing all 10 reaches 1e1e589–1e1e595 SC
  // (requiring Sentiental Lv 3,000 [+2,000 Enchant] + at least 2 Secretency runes unlocked).
  {
    id: 'triageSpire',
    name: 'Triage Spire',
    subtitle: 'Infirmary Ward I',
    maxLevel: 25,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(573.5))),
    costHyperExpBase: 573.5,
    costHyperExpStep: 0.62,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#f87171',
    cellMultPerLevel: 1e6,
    cellExpPerLevel: 1.5,
    matterMultPerLevel: { mantissa: 1, exponent: 120 },
    atomMultPerLevel: 1e120,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e120,
    neutronMultPerLevel: 1e120,
    electronMultPerLevel: 1e120,
    cellEffectText: '1e6x & +1.5 exp / lv',
    ch1EffectText: '1e120x ALL Ch. 1 / lv',
  },
  {
    id: 'marrowConduit',
    name: 'Marrow Conduit',
    subtitle: 'Infirmary Ward II',
    maxLevel: 25,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(574.2))),
    costHyperExpBase: 574.2,
    costHyperExpStep: 0.62,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#fb7185',
    cellMultPerLevel: 1e7,
    cellExpPerLevel: 1.8,
    matterMultPerLevel: { mantissa: 1, exponent: 140 },
    atomMultPerLevel: 1e140,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e140,
    neutronMultPerLevel: 1e140,
    electronMultPerLevel: 1e140,
    cellEffectText: '1e7x & +1.8 exp / lv',
    ch1EffectText: '1e140x ALL Ch. 1 / lv',
  },
  {
    id: 'serumCanopy',
    name: 'Serum Canopy',
    subtitle: 'Infirmary Ward III',
    maxLevel: 25,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(574.8))),
    costHyperExpBase: 574.8,
    costHyperExpStep: 0.63,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#e2e8f0',
    cellMultPerLevel: 1e8,
    cellExpPerLevel: 2.1,
    matterMultPerLevel: { mantissa: 1, exponent: 165 },
    atomMultPerLevel: 1e165,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e165,
    neutronMultPerLevel: 1e165,
    electronMultPerLevel: 1e165,
    cellEffectText: '1e8x & +2.1 exp / lv',
    ch1EffectText: '1e165x ALL Ch. 1 / lv',
  },
  {
    id: 'sutureRoots',
    name: 'Suture Roots',
    subtitle: 'Infirmary Ward IV',
    maxLevel: 25,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(575.4))),
    costHyperExpBase: 575.4,
    costHyperExpStep: 0.63,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#ef4444',
    cellMultPerLevel: 1e9,
    cellExpPerLevel: 2.4,
    matterMultPerLevel: { mantissa: 1, exponent: 190 },
    atomMultPerLevel: 1e190,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e190,
    neutronMultPerLevel: 1e190,
    electronMultPerLevel: 1e190,
    cellEffectText: '1e9x & +2.4 exp / lv',
    ch1EffectText: '1e190x ALL Ch. 1 / lv',
  },
  {
    id: 'vitalWard',
    name: 'Vital Ward',
    subtitle: 'Infirmary Ward V',
    maxLevel: 30,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(576.0))),
    costHyperExpBase: 576.0,
    costHyperExpStep: 0.55,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#fda4af',
    cellMultPerLevel: 1e10,
    cellExpPerLevel: 2.8,
    matterMultPerLevel: { mantissa: 1, exponent: 215 },
    atomMultPerLevel: 1e215,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e215,
    neutronMultPerLevel: 1e215,
    electronMultPerLevel: 1e215,
    cellEffectText: '1e10x & +2.8 exp / lv',
    ch1EffectText: '1e215x ALL Ch. 1 / lv',
  },
  {
    id: 'plasmaAtrium',
    name: 'Plasma Atrium',
    subtitle: 'Infirmary Ward VI',
    maxLevel: 30,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(576.6))),
    costHyperExpBase: 576.6,
    costHyperExpStep: 0.56,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#dc2626',
    cellMultPerLevel: 1e12,
    cellExpPerLevel: 3.2,
    matterMultPerLevel: { mantissa: 1, exponent: 240 },
    atomMultPerLevel: 1e240,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e240,
    neutronMultPerLevel: 1e240,
    electronMultPerLevel: 1e240,
    cellEffectText: '1e12x & +3.2 exp / lv',
    ch1EffectText: '1e240x ALL Ch. 1 / lv',
  },
  {
    id: 'biopsyNexus',
    name: 'Biopsy Nexus',
    subtitle: 'Infirmary Ward VII',
    maxLevel: 30,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(577.2))),
    costHyperExpBase: 577.2,
    costHyperExpStep: 0.56,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#f43f5e',
    cellMultPerLevel: 1e14,
    cellExpPerLevel: 3.6,
    matterMultPerLevel: { mantissa: 1, exponent: 265 },
    atomMultPerLevel: 1e265,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e265,
    neutronMultPerLevel: 1e265,
    electronMultPerLevel: 1e265,
    cellEffectText: '1e14x & +3.6 exp / lv',
    ch1EffectText: '1e265x ALL Ch. 1 / lv',
  },
  {
    id: 'quarantineVeil',
    name: 'Quarantine Veil',
    subtitle: 'Infirmary Ward VIII',
    maxLevel: 35,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(577.8))),
    costHyperExpBase: 577.8,
    costHyperExpStep: 0.51,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#cbd5e1',
    cellMultPerLevel: 1e16,
    cellExpPerLevel: 4.0,
    matterMultPerLevel: { mantissa: 1, exponent: 280 },
    atomMultPerLevel: 1e280,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e280,
    neutronMultPerLevel: 1e280,
    electronMultPerLevel: 1e280,
    cellEffectText: '1e16x & +4.0 exp / lv',
    ch1EffectText: '1e280x ALL Ch. 1 / lv',
  },
  {
    id: 'panaceaHeart',
    name: 'Panacea Heart',
    subtitle: 'Infirmary Ward IX',
    maxLevel: 35,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(578.5))),
    costHyperExpBase: 578.5,
    costHyperExpStep: 0.51,
    isEndgame: true,
    isInfirmary: true,
    accentHex: '#fecaca',
    cellMultPerLevel: 1e18,
    cellExpPerLevel: 4.5,
    matterMultPerLevel: { mantissa: 1, exponent: 295 },
    atomMultPerLevel: 1e295,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e295,
    neutronMultPerLevel: 1e295,
    electronMultPerLevel: 1e295,
    cellEffectText: '1e18x & +4.5 exp / lv',
    ch1EffectText: '1e295x ALL Ch. 1 / lv',
  },
  {
    id: 'infirmaryApex',
    name: 'Infirmary Apex',
    subtitle: 'Infirmary Sovereign Crown',
    maxLevel: 40,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(579.0))),
    costHyperExpBase: 579.0,
    costHyperExpStep: 0.45,
    isEndgame: true,
    isInfirmary: true,
    passiveMcPercentPerLevel: 2,
    accentHex: '#ffe4e6',
    cellMultPerLevel: 1e22,
    cellExpPerLevel: 5.5,
    matterMultPerLevel: { mantissa: 1, exponent: 300 },
    atomMultPerLevel: 1e300,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1e300,
    neutronMultPerLevel: 1e300,
    electronMultPerLevel: 1e300,
    cellEffectText: '+2% passive MC/s & +5.5 exp / lv',
    ch1EffectText: '1e300x ALL Ch. 1 / lv',
  },
  // Cracked Infinity Tree Upgrade (Evolution Tier 6, manual purchase ONLY, excluded from auto-buy).
  // Balanced right at maxing everything in the game including ALL 6 Secretency runes at Lv 5,000
  // (max SC rate ≈ 1e1e639.79 vs Secretency Lv 1 ≈ 1e1e638.16 and Lv 4,500 ≈ 1e1e638.52).
  {
    id: 'infinityRoot',
    name: 'Roots of Infinity',
    subtitle: 'Corrupted Sovereign Relic',
    maxLevel: 1,
    fixedCost: pow10BigNum(pow10BigNum(fromNumber(639.6))),
    isEndgame: true,
    isInfinity: true,
    excludeFromAutoBuy: true,
    accentHex: '#fde047',
    cellMultPerLevel: 1,
    cellExpPerLevel: 0,
    matterMultPerLevel: ONE,
    atomMultPerLevel: 1,
    atomSpeedAddPerLevel: 0,
    protonMultPerLevel: 1,
    neutronMultPerLevel: 1,
    electronMultPerLevel: 1,
    cellEffectText: 'Manual buy · No Autotree',
    ch1EffectText: 'Unlocks Button of Infinity',
  },
];

export const CORE_TREE_BRANCH_IDS: ReadonlyArray<TreeBranchId> = [
  'chloroplast',
  'mitosis',
  'cytoplasm',
  'symbiote',
  'biosphere',
];

export const BASE_TREE_BRANCH_DEFINITIONS: ReadonlyArray<TreeBranchDefinition> =
  TREE_BRANCH_DEFINITIONS.filter((b) => !b.isHeavenly && !b.isInfirmary && !b.isInfinity);

export const INFIRMARY_TREE_BRANCH_DEFINITIONS: ReadonlyArray<TreeBranchDefinition> =
  TREE_BRANCH_DEFINITIONS.filter((b) => b.isInfirmary);

export const INFINITY_TREE_BRANCH_DEFINITION: TreeBranchDefinition =
  TREE_BRANCH_DEFINITIONS.find((b) => b.isInfinity)!;

export function createInitialTreeBranches(): Record<TreeBranchId, number> {
  return {
    chloroplast: 0,
    mitosis: 0,
    cytoplasm: 0,
    symbiote: 0,
    biosphere: 0,
    dnaHelix: 0,
    ribosome: 0,
    mitochondria: 0,
    neuron: 0,
    extremophile: 0,
    primordialApex: 0,
    cosmicPhotosynthesis: 0,
    cellularSingularity: 0,
    genesisOmega: 0,
    astralCanopy: 0,
    empyreanSap: 0,
    celestialRoot: 0,
    sovereignBloom: 0,
    triageSpire: 0,
    marrowConduit: 0,
    serumCanopy: 0,
    sutureRoots: 0,
    vitalWard: 0,
    plasmaAtrium: 0,
    biopsyNexus: 0,
    quarantineVeil: 0,
    panaceaHeart: 0,
    infirmaryApex: 0,
    infinityRoot: 0,
  };
}

export function createInitialTreeOfLife(): TreeOfLifeLevels {
  return {
    automateCh1: false,
    branches: createInitialTreeBranches(),
  };
}

export interface TreeOfLifeBonuses {
  cellMult: BigNum;
  cellExpBonus: number;
  matterMult: BigNum;
  atomMult: BigNum;
  atomSpeedMult: number;
  protonMult: BigNum;
  neutronMult: BigNum;
  electronMult: BigNum;
  /** Passive Multicell gain per second (% of pending reset MC) */
  passiveMcPercent: number;
}

export function computeTreeOfLifeBonuses(
  tree?: TreeOfLifeLevels,
  treeOfHeavensUnlocked = false,
  infirmaryUnlocked = false
): TreeOfLifeBonuses {
  let cellMult = ONE;
  let cellExpBonus = 0;
  let matterMult = ONE;
  let atomMult = ONE;
  let atomSpeedMult = 1;
  let protonMult = ONE;
  let neutronMult = ONE;
  let electronMult = ONE;
  let passiveMcPercent = 0;

  if (!tree?.branches) {
    return {
      cellMult,
      cellExpBonus,
      matterMult,
      atomMult,
      atomSpeedMult,
      protonMult,
      neutronMult,
      electronMult,
      passiveMcPercent,
    };
  }

  for (const def of TREE_BRANCH_DEFINITIONS) {
    if (def.isHeavenly && !treeOfHeavensUnlocked) continue;
    if (def.isInfirmary && !infirmaryUnlocked) continue;
    if (def.isInfinity) continue;
    const cap = getEffectiveTreeBranchMaxLevel(def, treeOfHeavensUnlocked);
    const lv = Math.max(0, Math.min(cap, Math.floor(tree.branches[def.id] ?? 0)));
    if (lv <= 0) continue;

    if (def.cellMultPerLevel !== 1) {
      cellMult = mulBigNum(cellMult, powBigNum(fromNumber(def.cellMultPerLevel), lv));
    }
    if (def.cellExpPerLevel > 0) {
      cellExpBonus += def.cellExpPerLevel * lv;
    }
    if (def.matterMultPerLevel.mantissa !== 1 || def.matterMultPerLevel.exponent !== 0) {
      matterMult = mulBigNum(matterMult, powBigNum(def.matterMultPerLevel, lv));
    }
    if (def.atomMultPerLevel !== 1) {
      atomMult = mulBigNum(atomMult, powBigNum(fromNumber(def.atomMultPerLevel), lv));
    }
    if (def.atomSpeedAddPerLevel > 0) {
      atomSpeedMult += def.atomSpeedAddPerLevel * lv;
    }
    if (def.protonMultPerLevel !== 1) {
      protonMult = mulBigNum(
        protonMult,
        powBigNum(fromNumber(def.protonMultPerLevel), lv)
      );
    }
    if (def.neutronMultPerLevel !== 1) {
      neutronMult = mulBigNum(
        neutronMult,
        powBigNum(fromNumber(def.neutronMultPerLevel), lv)
      );
    }
    if (def.electronMultPerLevel !== 1) {
      electronMult = mulBigNum(
        electronMult,
        powBigNum(fromNumber(def.electronMultPerLevel), lv)
      );
    }
    if (def.passiveMcPercentPerLevel && def.passiveMcPercentPerLevel > 0) {
      passiveMcPercent += def.passiveMcPercentPerLevel * lv;
    }
  }

  return {
    cellMult,
    cellExpBonus,
    matterMult,
    atomMult,
    atomSpeedMult,
    protonMult,
    neutronMult,
    electronMult,
    passiveMcPercent,
  };
}

export function getTreeBranchCost(
  def: TreeBranchDefinition,
  level: number
): BigNum {
  if (
    typeof def.costHyperExpBase === 'number' &&
    typeof def.costHyperExpStep === 'number'
  ) {
    const expVal = def.costHyperExpBase + Math.max(0, level) * def.costHyperExpStep;
    return pow10BigNum(pow10BigNum(fromNumber(expVal)));
  }
  if (def.costLogTable && def.costLogTable.length > 0) {
    const safeLv = Math.max(0, Math.floor(level));
    let logVal: number;
    if (safeLv < def.costLogTable.length) {
      logVal = def.costLogTable[safeLv];
    } else {
      // Smoothly extrapolate beyond the base table for The Tree of Heavens (+50 levels)
      const lastIdx = def.costLogTable.length - 1;
      const step =
        lastIdx > 0
          ? def.costLogTable[lastIdx] - def.costLogTable[lastIdx - 1]
          : 20;
      logVal = def.costLogTable[lastIdx] + (safeLv - lastIdx) * step;
    }
    return pow10BigNum(fromNumber(logVal));
  }
  if (!def.costGrowthPerLevel || def.costGrowthPerLevel <= 1 || level <= 0) {
    return def.fixedCost;
  }
  return mulBigNum(
    def.fixedCost,
    powBigNum(fromNumber(def.costGrowthPerLevel), level)
  );
}

export function getTreeBranchBuyMax(
  def: TreeBranchDefinition,
  currentLevel: number,
  balance: BigNum,
  infinite: boolean,
  maxLevelOverride?: number
): { levels: number; totalCost: BigNum } {
  const effectiveMax = maxLevelOverride ?? def.maxLevel;
  const remaining = Math.max(0, effectiveMax - currentLevel);
  if (remaining <= 0) {
    return { levels: 0, totalCost: fromNumber(0) };
  }
  const firstCost = getTreeBranchCost(def, currentLevel);
  if (infinite) {
    return { levels: remaining, totalCost: fromNumber(0) };
  }
  if (!gteBigNum(balance, firstCost)) {
    return { levels: 0, totalCost: fromNumber(0) };
  }
  if (
    !def.costLogTable &&
    typeof def.costHyperExpBase !== 'number' &&
    (!def.costGrowthPerLevel || def.costGrowthPerLevel <= 1)
  ) {
    // Single remaining level (e.g. Roots of Infinity): return exact cost directly without log math
    if (remaining === 1) {
      return { levels: 1, totalCost: firstCost };
    }
    // Exact O(1) calculation because every level has the exact same fixed cost
    if (
      getHyper(balance) > getHyper(def.fixedCost) ||
      (getHyper(balance) === getHyper(def.fixedCost) &&
        getLayer(balance) > getLayer(def.fixedCost))
    ) {
      return { levels: remaining, totalCost: mulBigNum(def.fixedCost, fromNumber(remaining)) };
    }
    const bLog = log10ToNumber(balance);
    const cLog = log10ToNumber(def.fixedCost);
    if (!Number.isFinite(bLog) || !Number.isFinite(cLog)) {
      const bulkCost = mulBigNum(def.fixedCost, fromNumber(remaining));
      return gteBigNum(balance, bulkCost)
        ? { levels: remaining, totalCost: bulkCost }
        : { levels: 1, totalCost: firstCost };
    }
    const ratio = Math.pow(10, Math.min(12, bLog - cLog));
    if (!Number.isFinite(ratio)) {
      return { levels: 1, totalCost: firstCost };
    }
    let levels = Math.min(remaining, Math.max(1, Math.floor(ratio)));
    let totalCost =
      levels === 1 ? firstCost : mulBigNum(def.fixedCost, fromNumber(levels));
    while (levels > 1 && !gteBigNum(balance, totalCost)) {
      levels -= 1;
      totalCost =
        levels === 1 ? firstCost : mulBigNum(def.fixedCost, fromNumber(levels));
    }
    return { levels, totalCost };
  }
  // Exponential / hyper-log branch buy-max loop
  let totalCost: BigNum = fromNumber(0);
  let levels = 0;
  for (let lv = currentLevel; lv < effectiveMax; lv++) {
    const nextCost = getTreeBranchCost(def, lv);
    const candidate = addBigNum(totalCost, nextCost);
    if (!gteBigNum(balance, candidate)) break;
    totalCost = candidate;
    levels += 1;
  }
  return { levels, totalCost };
}

export function getNextEvolutionTier(
  currentTier: number
): EvolutionTierDefinition | null {
  return EVOLUTION_TIERS.find((t) => t.tier === currentTier + 1) ?? null;
}

export const SINGLE_CELL_BASE_RATE = fromNumber(1);

// ============================================================================
// Single Cell Organism Upgrades (Chapter 2 Main Currency)
// ============================================================================

export type SingleCellUpgradeId =
  | 'soManyCells'
  | 'cellsBeHappy'
  | 'cellsHousehold';

export type SingleCellUpgradeLevels = Record<SingleCellUpgradeId, number>;

export interface SingleCellUpgradeDefinition {
  id: SingleCellUpgradeId;
  name: string;
  maxLevel: number;
  effectText: string;
}

export const SINGLE_CELL_UPGRADE_DEFINITIONS: ReadonlyArray<SingleCellUpgradeDefinition> =
  [
    {
      id: 'soManyCells',
      name: 'so many cells',
      maxLevel: 100,
      effectText: '5x single cell gain per level',
    },
    {
      id: 'cellsBeHappy',
      name: 'cells be happy :D',
      maxLevel: 13,
      effectText: '^1.1 single cell gain per level',
    },
    {
      id: 'cellsHousehold',
      name: 'cells household',
      maxLevel: 60,
      effectText: '5% faster single cell gain per level (multiplicative)',
    },
  ];

// Simulation-verified ~15–16 min full Chapter 2 curve (all 3 upgrades + all 11 Tree branches)
const HAPPY_COSTS: ReadonlyArray<BigNum> = [
  { mantissa: 1, exponent: 6 }, // Lv 0 -> 1: 1M
  { mantissa: 1, exponent: 20 }, // Lv 1 -> 2
  { mantissa: 1, exponent: 40 }, // Lv 2 -> 3
  { mantissa: 1, exponent: 105 }, // Lv 3 -> 4
  { mantissa: 1, exponent: 123 }, // Lv 4 -> 5
  { mantissa: 7.94, exponent: 169 }, // Lv 5 -> 6 (1e169.9)
  { mantissa: 2.51, exponent: 195 }, // Lv 6 -> 7 (1e195.4)
  { mantissa: 1, exponent: 232 }, // Lv 7 -> 8
  { mantissa: 1, exponent: 287 }, // Lv 8 -> 9
  { mantissa: 1.26, exponent: 349 }, // Lv 9 -> 10 (1e349.1)
  { mantissa: 5.01, exponent: 444 }, // Lv 10 -> 11 (1e444.7)
  { mantissa: 1, exponent: 535 }, // Lv 11 -> 12
  { mantissa: 7.94, exponent: 632 }, // Lv 12 -> 13 (1e632.9)
];

// Smoothly woven across the 15–16 minute Chapter 2 progression curve
const HOUSEHOLD_COSTS: ReadonlyArray<BigNum> = [
  { mantissa: 3.16, exponent: 7 }, // 1e7.5
  { mantissa: 1, exponent: 22 }, // 1e22
  { mantissa: 1, exponent: 42 }, // 1e42
  { mantissa: 1, exponent: 102 }, // 1e102
  { mantissa: 1, exponent: 121 }, // 1e121
  { mantissa: 1, exponent: 169 }, // 1e169
  { mantissa: 3.16, exponent: 194 }, // 1e194.5
  { mantissa: 3.16, exponent: 231 }, // 1e231.5
  { mantissa: 1, exponent: 286 }, // 1e286
  { mantissa: 3.16, exponent: 348 }, // 1e348.5
];

export function createInitialSingleCellUpgrades(): SingleCellUpgradeLevels {
  return {
    soManyCells: 0,
    cellsBeHappy: 0,
    cellsHousehold: 0,
  };
}

export const ABSOLUTE_CELLS_BONUS_PER_LEVEL = 50;

export function getEffectiveSingleCellUpgradeMaxLevel(
  def: SingleCellUpgradeDefinition,
  absoluteCellsLevel = 0
): number {
  return def.maxLevel + Math.max(0, Math.floor(absoluteCellsLevel)) * ABSOLUTE_CELLS_BONUS_PER_LEVEL;
}

export function getSingleCellUpgradeCost(
  id: SingleCellUpgradeId,
  level: number
): BigNum {
  if (id === 'soManyCells') {
    if (level < 100) {
      return mulBigNum(fromNumber(15), powBigNum(fromNumber(4.55), level));
    }
    // Hyper-log scaling for Absolute Cells levels (Lv 100..600+, exp 185..529)
    return pow10BigNum(pow10BigNum(fromNumber(185 + (level - 100) * 0.69)));
  }
  if (id === 'cellsBeHappy') {
    if (level < HAPPY_COSTS.length) {
      return HAPPY_COSTS[level];
    }
    // Hyper-log scaling for Absolute Cells levels (Lv 13..513+, exp 187..536)
    return pow10BigNum(pow10BigNum(fromNumber(187 + (level - HAPPY_COSTS.length) * 0.7)));
  }
  if (level < HOUSEHOLD_COSTS.length) {
    return HOUSEHOLD_COSTS[level];
  }
  if (level < 60) {
    const t = (level - HOUSEHOLD_COSTS.length) / (59 - HOUSEHOLD_COSTS.length);
    const expLog = 352 + 392 * t;
    const expInt = Math.floor(expLog);
    const mant = Math.round(Math.pow(10, expLog - expInt) * 10) / 10;
    return normalizeBigNum(mant, expInt);
  }
  // Hyper-log scaling for Absolute Cells levels (Lv 60..560+, exp 186..533)
  return pow10BigNum(pow10BigNum(fromNumber(186 + (level - 60) * 0.695)));
}

export function getSingleCellExponent(level: number): number {
  return Math.pow(1.1, Math.max(0, level));
}

export function getSingleCellHouseholdMult(level: number): number {
  return Math.pow(1.05, Math.max(0, level));
}

export function getSingleCellBaseRatePerSec(
  upgrades: SingleCellUpgradeLevels,
  tree?: TreeOfLifeLevels,
  runeSingleCellMult?: BigNum,
  treeOfHeavensUnlocked = false,
  infirmaryUnlocked = false
): BigNum {
  const treeBonuses = computeTreeOfLifeBonuses(
    tree,
    treeOfHeavensUnlocked,
    infirmaryUnlocked
  );
  const cellMult = powBigNum(fromNumber(5), Math.max(0, upgrades.soManyCells));
  let boostedBase = mulBigNum(
    mulBigNum(SINGLE_CELL_BASE_RATE, cellMult),
    treeBonuses.cellMult
  );
  if (runeSingleCellMult && runeSingleCellMult.mantissa > 0) {
    boostedBase = mulBigNum(boostedBase, runeSingleCellMult);
  }
  const expPower =
    getSingleCellExponent(upgrades.cellsBeHappy) + treeBonuses.cellExpBonus;
  const powered = powBigNum(boostedBase, expPower);
  const speedMult = getSingleCellHouseholdMult(upgrades.cellsHousehold);
  return mulBigNum(powered, fromNumber(speedMult));
}

export function getSingleCellUpgradeBuyMax(
  id: SingleCellUpgradeId,
  currentLevel: number,
  maxLevel: number,
  balance: BigNum,
  infinite: boolean
): { levels: number; totalCost: BigNum } {
  if (currentLevel >= maxLevel) {
    return { levels: 0, totalCost: fromNumber(0) };
  }
  if (infinite) {
    return { levels: maxLevel - currentLevel, totalCost: fromNumber(0) };
  }
  let totalCost: BigNum = fromNumber(0);
  let levels = 0;
  for (let lv = currentLevel; lv < maxLevel; lv++) {
    const nextCost = getSingleCellUpgradeCost(id, lv);
    const candidate = addBigNum(totalCost, nextCost);
    if (!gteBigNum(balance, candidate)) break;
    totalCost = candidate;
    levels += 1;
  }
  return { levels, totalCost };
}

export function getBigNumLogProgress(value: BigNum, target: BigNum): number {
  if (gteBigNum(value, target)) return 1;
  if (value.mantissa <= 0 || target.mantissa <= 0) return 0;
  if (getHyper(value) > getHyper(target)) return 1;
  if (getHyper(target) > getHyper(value)) return 0.015;
  if (getLayer(value) > getLayer(target)) return 1;
  if (getLayer(target) > getLayer(value)) return 0.015;
  if (getHyper(target) > 0 || getLayer(target) > 0) {
    return target.exponent > 0
      ? Math.max(0.015, Math.min(0.95, value.exponent / target.exponent))
      : 0.015;
  }
  const targetLog = target.exponent + Math.log10(target.mantissa);
  const valueLog = value.exponent + Math.log10(value.mantissa);
  if (targetLog <= 0) return 1;
  const diff = targetLog - valueLog;
  if (diff < 2.2) {
    const linear = Math.pow(10, -diff);
    return Math.max(0.02, Math.min(1, linear));
  }
  return Math.max(0.015, Math.min(0.95, valueLog / targetLog));
}

export function formatEtaSeconds(
  value: BigNum,
  target: BigNum,
  ratePerSec: BigNum
): string {
  if (gteBigNum(value, target)) return 'Ready';
  if (ratePerSec.mantissa <= 0) return '—';
  const th = getHyper(target);
  const rh = getHyper(ratePerSec);
  if (rh > th) return '1s';
  if (th > rh) return '> 1y';
  const tl = getLayer(target);
  const rl = getLayer(ratePerSec);
  if (rl > tl) return '1s';
  if (tl > rl) return '> 1y';
  if (th > 0 || tl > 0) {
    if (ratePerSec.exponent >= target.exponent - 1e-9) return '1s';
    return '> 1y';
  }
  const targetLog = target.exponent + Math.log10(target.mantissa);
  const rateLog = ratePerSec.exponent + Math.log10(ratePerSec.mantissa);
  const valueLog =
    value.mantissa > 0 ? log10ToNumber(value) : -Infinity;
  const logRemaining =
    valueLog > targetLog - 6 && valueLog > -Infinity
      ? targetLog +
        Math.log10(Math.max(1e-12, 1 - Math.pow(10, valueLog - targetLog)))
      : targetLog;
  const logSec = logRemaining - rateLog;
  if (logSec > 7.5) return '> 1y';
  const sec = Math.pow(10, logSec);
  if (!Number.isFinite(sec) || sec <= 0.4) return 'Ready';
  if (sec < 60) return `${Math.ceil(sec)}s`;
  if (sec < 3600) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}m ${s}s`;
  }
  if (sec < 86400) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${h}h ${m}m`;
  }
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  return `${d}d ${h}h`;
}
