import {
  type BigNum,
  ONE,
  ZERO,
  fromNumber,
  isLayeredBigNum,
  gteBigNum,
  mulBigNum,
  normalizeBigNum,
  powBigNum,
  subBigNum,
} from './bignum';

export type UpgradeId = 'expo' | 'generator' | 'duplicator';
export type SpecialUpgradeId = 'matterfication' | 'unmatterize' | 'mystery';

export interface UpgradeLevels {
  expo: number;
  generator: number;
  duplicator: number;
}

export interface SpecialUpgradeLevels {
  matterfication: number;
  unmatterize: number;
  mystery: number;
}

export interface UpgradeDefinition {
  id: UpgradeId;
  name: string;
  baseMaxLevel: number;
  formulaLabel: string;
  description: string;
}

export interface SpecialUpgradeDefinition {
  id: SpecialUpgradeId;
  name: string;
  nameClass: string;
  maxLevel: number;
  cost: BigNum;
  description: string;
}

export const FASTER_MATTER_MAX_LEVEL = 9999;
export const FASTER_MATTER_COST_STEP = 1.233315;
const FASTER_MATTER_START_EXP = 267;

// Precompute cumulative log10 multiplier for "matter get faster!" (levels 0..9999)
// Starts at 5x at level 1, compounding by a step that decays very slowly from 5x toward a 1.5x floor.
const FASTER_MATTER_LOG10_TABLE = (() => {
  const table = new Float64Array(FASTER_MATTER_MAX_LEVEL + 1);
  table[0] = 0;
  table[1] = Math.log10(5);
  for (let k = 2; k <= FASTER_MATTER_MAX_LEVEL; k++) {
    const step = Math.max(1.5, 1.5 + 3.5 * Math.exp(-(k - 2) / 4500));
    table[k] = table[k - 1] + Math.log10(step);
  }
  return table;
})();

export const UPGRADE_DEFINITIONS: ReadonlyArray<UpgradeDefinition> = [
  {
    id: 'expo',
    name: 'The Expo Matter',
    baseMaxLevel: 100,
    formulaLabel: '(n)^(0+x)',
    description: 'Raises matter gain (n) to the power of (0 + x), where x is your level.',
  },
  {
    id: 'generator',
    name: 'The Matter Generator',
    baseMaxLevel: 75,
    formulaLabel: '+1 / sec per level',
    description: 'Generates +1 base matter every second for each level.',
  },
  {
    id: 'duplicator',
    name: 'The Matter Duplicator',
    baseMaxLevel: 275,
    formulaLabel: '2x multiplier per level',
    description: 'Doubles your matter gain multiplier with every level up.',
  },
];

export const SPECIAL_UPGRADE_DEFINITIONS: ReadonlyArray<SpecialUpgradeDefinition> = [
  {
    id: 'matterfication',
    name: 'the matterfication',
    nameClass: 'name-glitch-black',
    maxLevel: 1,
    cost: normalizeBigNum(150, 150),
    description:
      'Unlocks auto-buying for The Expo Matter and The Matter Duplicator.',
  },
  {
    id: 'unmatterize',
    name: 'THE UNMATTERIZE',
    nameClass: 'name-glow-purple',
    maxLevel: 1,
    cost: normalizeBigNum(279, 260),
    description:
      'Adds +150 to The Expo Matter and The Matter Duplicator level caps.',
  },
  {
    id: 'mystery',
    name: 'The ????????',
    nameClass: 'name-glitch-white',
    maxLevel: 1,
    cost: normalizeBigNum(1, 270),
    description: 'Unlocks a new panel for what comes next.',
  },
];

const WAIT_BONUS_LOG = 0.72;

export function getUpgradeMaxLevel(
  id: UpgradeId,
  unmatterizeUnlocked: boolean
): number {
  const bonus = unmatterizeUnlocked && (id === 'expo' || id === 'duplicator') ? 150 : 0;
  switch (id) {
    case 'expo':
      return 100 + bonus;
    case 'generator':
      return 75;
    case 'duplicator':
      return 275 + bonus;
  }
}

export function getUpgradeCost(id: UpgradeId, currentLevel: number): BigNum {
  switch (id) {
    case 'expo': {
      if (currentLevel <= 0) return fromNumber(67);
      if (currentLevel <= 100) {
        const p = currentLevel / 100;
        const g = Math.max(2, 75 * p);
        const d = 275 * p;
        const logRate = currentLevel * Math.log10(g) + d * Math.log10(2);
        const early = Math.log10(67) + currentLevel * Math.log10(3.5);
        const late =
          logRate + WAIT_BONUS_LOG + 0.12 * Math.floor(currentLevel / 25);
        const blend = Math.min(1, currentLevel / 10);
        const logCost = early * (1 - blend) + Math.max(early, late) * blend;
        return normalizeBigNum(1, logCost);
      }
      const extraP = (currentLevel - 100) / 150;
      const d = 275 + 150 * extraP;
      const fasterMaxLog = FASTER_MATTER_LOG10_TABLE[FASTER_MATTER_MAX_LEVEL];
      const logRate =
        currentLevel * Math.log10(75) + d * Math.log10(2) + fasterMaxLog;
      const logCost =
        logRate + 1.09 + 0.04 * Math.floor(currentLevel / 25);
      return normalizeBigNum(1, logCost);
    }
    case 'generator': {
      if (currentLevel <= 0) return fromNumber(50);
      const p = currentLevel / 75;
      const e = 100 * p;
      const d = 275 * p;
      const logRate =
        e * Math.log10(Math.max(2, currentLevel)) + d * Math.log10(2);
      const early = Math.log10(50) + currentLevel * Math.log10(1.35);
      const late = logRate + WAIT_BONUS_LOG;
      const blend = Math.min(1, currentLevel / 12);
      const logCost = early * (1 - blend) + Math.max(early, late) * blend;
      return normalizeBigNum(1, logCost);
    }
    case 'duplicator': {
      if (currentLevel <= 0) return fromNumber(1750);
      if (currentLevel <= 275) {
        const p = currentLevel / 275;
        const e = 100 * p;
        const g = Math.max(2, 75 * p);
        const logRate = e * Math.log10(g) + currentLevel * Math.log10(2);
        const early = Math.log10(1750) + currentLevel * Math.log10(1.35);
        const late = logRate + WAIT_BONUS_LOG;
        const blend = Math.min(1, currentLevel / 18);
        const logCost = early * (1 - blend) + Math.max(early, late) * blend;
        return normalizeBigNum(1, logCost);
      }
      const extraP = (currentLevel - 275) / 150;
      const e = 100 + 150 * extraP;
      const fasterMaxLog = FASTER_MATTER_LOG10_TABLE[FASTER_MATTER_MAX_LEVEL];
      const logRate =
        e * Math.log10(75) + currentLevel * Math.log10(2) + fasterMaxLog;
      const logCost = logRate + 1.09;
      return normalizeBigNum(1, logCost);
    }
  }
}

export function getFasterMatterCost(currentLevel: number): BigNum {
  const safeLevel = Math.max(0, Math.min(FASTER_MATTER_MAX_LEVEL, currentLevel));
  const logCost =
    FASTER_MATTER_START_EXP + safeLevel * Math.log10(FASTER_MATTER_COST_STEP);
  return normalizeBigNum(1, logCost);
}

export function getFasterMatterNextStep(currentLevel: number): number {
  if (currentLevel <= 0) return 5;
  if (currentLevel >= FASTER_MATTER_MAX_LEVEL) return 1.5;
  const nextLevel = currentLevel + 1;
  return Math.max(1.5, 1.5 + 3.5 * Math.exp(-(nextLevel - 2) / 4500));
}

export function getFasterMatterMultiplier(level: number): BigNum {
  const clamped = Math.max(0, Math.min(FASTER_MATTER_MAX_LEVEL, Math.floor(level)));
  if (clamped === 0) return ONE;
  return normalizeBigNum(1, FASTER_MATTER_LOG10_TABLE[clamped]);
}

export function computeFasterMatterBulkBuy(
  matter: BigNum,
  currentLevel: number
): { levelsToBuy: number; totalCost: BigNum } {
  if (currentLevel >= FASTER_MATTER_MAX_LEVEL || matter.mantissa <= 0) {
    return { levelsToBuy: 0, totalCost: ZERO };
  }

  const firstCost = getFasterMatterCost(currentLevel);
  if (!gteBigNum(matter, firstCost)) {
    return { levelsToBuy: 0, totalCost: ZERO };
  }

  const r = FASTER_MATTER_COST_STEP;
  const logR = Math.log10(r);
  const logFirst = Math.log10(firstCost.mantissa) + firstCost.exponent;
  if (isLayeredBigNum(matter)) {
    const levelsToBuy = FASTER_MATTER_MAX_LEVEL - currentLevel;
    return { levelsToBuy, totalCost: firstCost };
  }
  const logMatter = Math.log10(matter.mantissa) + matter.exponent;
  const diff = logMatter - logFirst;

  let rawCount: number;
  if (diff > 12) {
    rawCount = Math.floor((diff + Math.log10(r - 1)) / logR);
  } else {
    rawCount = Math.floor(
      Math.log10(Math.pow(10, diff) * (r - 1) + 1) / logR
    );
  }

  let levelsToBuy = Math.max(
    1,
    Math.min(FASTER_MATTER_MAX_LEVEL - currentLevel, rawCount)
  );

  const calcSeriesCost = (k: number): BigNum => {
    if (k <= 0) return ZERO;
    if (k === 1) return firstCost;
    const logRk = k * logR;
    let logSum: number;
    if (logRk > 12) {
      logSum = logFirst + logRk - Math.log10(r - 1);
    } else {
      logSum = logFirst + Math.log10((Math.pow(10, logRk) - 1) / (r - 1));
    }
    return normalizeBigNum(1, logSum);
  };

  let totalCost = calcSeriesCost(levelsToBuy);
  while (levelsToBuy > 1 && !gteBigNum(matter, totalCost)) {
    levelsToBuy -= 1;
    totalCost = calcSeriesCost(levelsToBuy);
  }

  return { levelsToBuy, totalCost };
}

export function getDuplicatorMultiplier(duplicatorLevel: number): BigNum {
  if (duplicatorLevel <= 0) return ONE;
  return powBigNum(fromNumber(2), duplicatorLevel);
}

export function applyExpoMatter(baseGain: BigNum, expoLevel: number): BigNum {
  if (baseGain.mantissa === 0) return ZERO;
  if (expoLevel <= 0) return baseGain;
  return powBigNum(baseGain, 0 + expoLevel);
}

export function getClickGain(
  levels: UpgradeLevels,
  fasterLevel = 0
): BigNum {
  const duplicatorMult = getDuplicatorMultiplier(levels.duplicator);
  const fasterMult = getFasterMatterMultiplier(fasterLevel);
  const baseExpo =
    levels.expo <= 0 ? ONE : applyExpoMatter(fromNumber(2), levels.expo);
  return mulBigNum(mulBigNum(baseExpo, duplicatorMult), fasterMult);
}

export function getMatterPerSecond(
  levels: UpgradeLevels,
  fasterLevel = 0
): BigNum {
  if (levels.generator <= 0) return ZERO;
  const duplicatorMult = getDuplicatorMultiplier(levels.duplicator);
  const fasterMult = getFasterMatterMultiplier(fasterLevel);
  const expoGen = applyExpoMatter(fromNumber(levels.generator), levels.expo);
  return mulBigNum(mulBigNum(expoGen, duplicatorMult), fasterMult);
}

export function spendBigNum(matter: BigNum, cost: BigNum): BigNum {
  return subBigNum(matter, cost);
}

export type AtomUpgradeId =
  | 'atomizer'
  | 'atomMaker'
  | 'ultimacyAtom'
  | 'atomPassiveMaker';

export interface AtomUpgradeLevels {
  atomizer: number;
  atomMaker: number;
  ultimacyAtom: number;
  atomPassiveMaker: number;
}

export interface AtomUpgradeDefinition {
  id: AtomUpgradeId;
  name: string;
  maxLevel: number;
  description: string;
}

export const ATOM_UPGRADE_DEFINITIONS: ReadonlyArray<AtomUpgradeDefinition> = [
  {
    id: 'atomizer',
    name: 'the atomizer',
    maxLevel: 10,
    description: 'Gives +1 more atom per hover collection for each level.',
  },
  {
    id: 'atomMaker',
    name: 'the atom maker',
    maxLevel: 10,
    description: 'Makes atoms spawn +1.5% faster (additive) per level.',
  },
  {
    id: 'ultimacyAtom',
    name: 'the ultimacy atom',
    maxLevel: 25,
    description:
      'Gives +5 more atoms, +2 atom cap, and +5% faster spawn speed (additive) per level.',
  },
  {
    id: 'atomPassiveMaker',
    name: 'ATOM MAKER',
    maxLevel: 10,
    description:
      'Generates (n)x(b) atoms per second passively, where n is your collection gain and b is level.',
  },
];

export function getAtomUpgradeCost(
  id: AtomUpgradeId,
  currentLevel: number
): BigNum {
  const level = Math.max(0, currentLevel);
  switch (id) {
    case 'atomizer':
      return fromNumber(10 * Math.pow(1.23, level));
    case 'atomMaker':
      return fromNumber(15 + ((Math.pow(1.06, level) - 1) / 0.06) * 18);
    case 'ultimacyAtom':
      return fromNumber(105 * Math.pow(1.13, level));
    case 'atomPassiveMaker':
      return mulBigNum(fromNumber(2500), powBigNum(fromNumber(40), level));
  }
}

export function getAtomGain(levels: AtomUpgradeLevels): BigNum {
  return fromNumber(1 + levels.atomizer + levels.ultimacyAtom * 5);
}

export function getAtomCap(levels: AtomUpgradeLevels): number {
  return 10 + levels.ultimacyAtom * 2;
}

export function getAtomSpawnSpeedBonusPercent(
  levels: AtomUpgradeLevels
): number {
  return levels.atomMaker * 1.5 + levels.ultimacyAtom * 5;
}

export function getAtomSpawnIntervalSeconds(
  levels: AtomUpgradeLevels
): number {
  const speedMultiplier = 1 + getAtomSpawnSpeedBonusPercent(levels) / 100;
  return 2 / speedMultiplier;
}

