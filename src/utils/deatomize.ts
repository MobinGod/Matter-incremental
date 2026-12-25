import {
  type BigNum,
  ONE,
  ZERO,
  addBigNum,
  fromNumber,
  isLayeredBigNum,
  log10BigNum,
  log10ToNumber,
  mulBigNum,
  normalizeBigNum,
  pow10BigNum,
  powBigNum,
  subBigNum,
} from './bignum';

export const DEATOMIZE_ATOMS_PER_CURRENCY = 10000;

export type ProtonUpgradeId =
  | 'protonCharge'
  | 'quarkDensity'
  | 'nucleonBinding'
  | 'baryonSurge'
  | 'protonSingularity';

export type NeutronUpgradeId =
  | 'neutronPulse'
  | 'chainReaction'
  | 'fissionTempo';

export type ElectronResearchId =
  | 'autoCollect'
  | 'autoAtomizer'
  | 'autoMaker'
  | 'autoUltimacy'
  | 'autoPassiveMaker'
  | 'orbitalResonance'
  | 'rapidSweep'
  | 'electronOverdrive'
  | 'leptonLattice'
  | 'mesonCatalyst'
  | 'positronSurge'
  | 'autoProtonBuy'
  | 'autoNeutronBuy'
  | 'bosonHarmonics'
  | 'tachyonField'
  | 'vacuumCondenser'
  | 'hyperIonization'
  | 'omegaSingularity';

export type ReactorUpgradeId =
  | 'protonGod'
  | 'neutronGod'
  | 'electronGod'
  | 'protonEnhancer'
  | 'neutronEnhancer'
  | 'electronEnhancer'
  | 'overheat';

export type ReactorCostCurrency = 'protons' | 'neutrons' | 'electrons' | 'matter';

export type ProtonUpgradeLevels = Record<ProtonUpgradeId, number>;
export type NeutronUpgradeLevels = Record<NeutronUpgradeId, number>;
export type ElectronResearchCompleted = Record<ElectronResearchId, boolean>;
export type ReactorUpgradeLevels = Record<ReactorUpgradeId, number>;

export interface ActiveElectronResearch {
  id: ElectronResearchId;
  remainingSeconds: number;
}

export interface ProtonUpgradeDefinition {
  id: ProtonUpgradeId;
  name: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  gainPerLevel: number;
  description: string;
}

export interface NeutronUpgradeDefinition {
  id: NeutronUpgradeId;
  name: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  speedPerLevel: number;
  description: string;
}

export interface ElectronResearchDefinition {
  id: ElectronResearchId;
  name: string;
  cost: BigNum;
  durationSeconds: number;
  unlockElectronGodLevel: number;
  description: string;
  levelScalingText: string;
}

export interface ReactorUpgradeDefinition {
  id: ReactorUpgradeId;
  name: string;
  maxLevel: number;
  currency: ReactorCostCurrency;
  currencySymbol: string;
  description: string;
}

export interface ReactorBonuses {
  isActive: boolean;
  powerScore: number;
  powerScoreBN: BigNum;
  matterMultiplier: BigNum;
  atomMultiplier: BigNum;
  protonMultiplier: BigNum;
  neutronMultiplier: BigNum;
  electronMultiplier: BigNum;
  matterBonusPercent: BigNum;
  atomBonusPercent: BigNum;
  protonBonusPercent: BigNum;
  neutronBonusPercent: BigNum;
  electronBonusPercent: BigNum;
}

export interface DeAtomizeCurrencyGains {
  base: BigNum;
  protons: BigNum;
  neutrons: BigNum;
  electrons: BigNum;
}

export const PROTON_UPGRADE_DEFINITIONS: ReadonlyArray<ProtonUpgradeDefinition> =
  [
    {
      id: 'protonCharge',
      name: 'Proton Charge',
      maxLevel: 15,
      baseCost: 1,
      costMultiplier: 4.1,
      gainPerLevel: 1.72,
      description: 'Multiplies atom gain by 1.72x per level.',
    },
    {
      id: 'quarkDensity',
      name: 'Quark Density',
      maxLevel: 15,
      baseCost: 60,
      costMultiplier: 6.2,
      gainPerLevel: 1.76,
      description: 'Multiplies atom gain by 1.76x per level.',
    },
    {
      id: 'nucleonBinding',
      name: 'Nucleon Binding',
      maxLevel: 15,
      baseCost: 5000,
      costMultiplier: 9.8,
      gainPerLevel: 1.8,
      description: 'Multiplies atom gain by 1.80x per level.',
    },
    {
      id: 'baryonSurge',
      name: 'Baryon Surge',
      maxLevel: 15,
      baseCost: 900000,
      costMultiplier: 16.5,
      gainPerLevel: 1.84,
      description: 'Multiplies atom gain by 1.84x per level.',
    },
    {
      id: 'protonSingularity',
      name: 'Proton Singularity',
      maxLevel: 15,
      baseCost: 2e8,
      costMultiplier: 28,
      gainPerLevel: 1.88,
      description: 'Multiplies atom gain by 1.88x per level.',
    },
  ];

export const NEUTRON_UPGRADE_DEFINITIONS: ReadonlyArray<NeutronUpgradeDefinition> =
  [
    {
      id: 'neutronPulse',
      name: 'Neutron Pulse',
      maxLevel: 10,
      baseCost: 1,
      costMultiplier: 5.8,
      speedPerLevel: 1.27,
      description: 'Speeds up atom spawning by 1.27x per level.',
    },
    {
      id: 'chainReaction',
      name: 'Chain Reaction',
      maxLevel: 10,
      baseCost: 220,
      costMultiplier: 16.5,
      speedPerLevel: 1.34,
      description: 'Speeds up atom spawning by 1.34x per level.',
    },
    {
      id: 'fissionTempo',
      name: 'Fission Tempo',
      maxLevel: 10,
      baseCost: 5e12,
      costMultiplier: 74,
      speedPerLevel: 1.42,
      description: 'Speeds up atom spawning by 1.42x per level.',
    },
  ];

export const ELECTRON_RESEARCH_DEFINITIONS: ReadonlyArray<ElectronResearchDefinition> =
  [
    {
      id: 'autoCollect',
      name: 'Auto-Collect Field',
      cost: fromNumber(1),
      durationSeconds: 3,
      unlockElectronGodLevel: 0,
      description:
        'Automatically collects glowing atoms in the field every 0.85s.',
      levelScalingText: '1.038x atoms & faster sweep per extra level.',
    },
    {
      id: 'autoAtomizer',
      name: 'Atomizer Auto-Buy',
      cost: fromNumber(2),
      durationSeconds: 12,
      unlockElectronGodLevel: 0,
      description: 'Automatically buys the atomizer when affordable.',
      levelScalingText: '1.038x atoms per extra level.',
    },
    {
      id: 'autoMaker',
      name: 'Maker Auto-Buy',
      cost: fromNumber(5),
      durationSeconds: 25,
      unlockElectronGodLevel: 0,
      description: 'Automatically buys the atom maker when affordable.',
      levelScalingText: '1.038x spawn speed per extra level.',
    },
    {
      id: 'autoUltimacy',
      name: 'Ultimacy Auto-Buy',
      cost: fromNumber(12),
      durationSeconds: 45,
      unlockElectronGodLevel: 0,
      description: 'Automatically buys the ultimacy atom when affordable.',
      levelScalingText: '1.045x atoms per extra level.',
    },
    {
      id: 'autoPassiveMaker',
      name: 'ATOM MAKER Auto-Buy',
      cost: fromNumber(22),
      durationSeconds: 55,
      unlockElectronGodLevel: 0,
      description: 'Automatically buys ATOM MAKER when affordable.',
      levelScalingText: '1.047x atoms per extra level.',
    },
    {
      id: 'orbitalResonance',
      name: 'Orbital Resonance',
      cost: fromNumber(45),
      durationSeconds: 70,
      unlockElectronGodLevel: 0,
      description: 'Multiplies atom gain by 4x.',
      levelScalingText: '1.091x atoms per extra level.',
    },
    {
      id: 'rapidSweep',
      name: 'Rapid Auto-Sweep',
      cost: normalizeBigNum(1, 14),
      durationSeconds: 95,
      unlockElectronGodLevel: 0,
      description:
        'Speeds up Auto-Collect sweep to 0.30s and gives 2.2x atom spawn speed.',
      levelScalingText: '1.079x spawn speed & faster sweep per extra level.',
    },
    {
      id: 'electronOverdrive',
      name: 'Electron Overdrive',
      cost: normalizeBigNum(1, 29),
      durationSeconds: 180,
      unlockElectronGodLevel: 0,
      description: 'Multiplies atom gain by 8x and Matter gain by 1,000,000x.',
      levelScalingText: '1.122x atoms & 1m x Matter per extra level.',
    },
    // 10 New Researches unlocked 1 per level by THE ELECTRON GOD (Lv 1..10)
    {
      id: 'leptonLattice',
      name: 'Lepton Lattice',
      cost: normalizeBigNum(1, 32),
      durationSeconds: 1500,
      unlockElectronGodLevel: 1,
      description: 'Multiplies atom gain by 10x.',
      levelScalingText: '1.138x atoms per extra level.',
    },
    {
      id: 'mesonCatalyst',
      name: 'Meson Catalyst',
      cost: normalizeBigNum(1, 34),
      durationSeconds: 9000,
      unlockElectronGodLevel: 2,
      description: 'Multiplies atom gain by 8x and Matter gain by 1e15x.',
      levelScalingText: '1.089x atoms & 1e15x Matter per extra level.',
    },
    {
      id: 'positronSurge',
      name: 'Positron Surge',
      cost: normalizeBigNum(1, 36),
      durationSeconds: 52000,
      unlockElectronGodLevel: 3,
      description: 'Multiplies spawn speed by 2x and atom gain by 6x.',
      levelScalingText: '1.138x atoms & 1.062x speed per extra level.',
    },
    {
      id: 'autoProtonBuy',
      name: 'Proton Auto-Synth',
      cost: normalizeBigNum(1, 38),
      durationSeconds: 280000,
      unlockElectronGodLevel: 4,
      description:
        'Auto-buys Proton upgrades and multiplies atom gain by 11x.',
      levelScalingText: '1.143x atoms per extra level.',
    },
    {
      id: 'autoNeutronBuy',
      name: 'Neutron Auto-Synth',
      cost: normalizeBigNum(1, 40),
      durationSeconds: 1.5e6,
      unlockElectronGodLevel: 5,
      description:
        'Auto-buys Neutron upgrades, multiplies atom gain by 6x and spawn speed by 2x.',
      levelScalingText: '1.052x atoms & 1.086x speed per extra level.',
    },
    {
      id: 'bosonHarmonics',
      name: 'Boson Harmonics',
      cost: normalizeBigNum(1, 42),
      durationSeconds: 8e6,
      unlockElectronGodLevel: 6,
      description: 'Multiplies atom gain by 8x and Matter gain by 1e50x.',
      levelScalingText: '1.079x atoms & 1e50x Matter per extra level.',
    },
    {
      id: 'tachyonField',
      name: 'Tachyon Field',
      cost: normalizeBigNum(1, 44),
      durationSeconds: 4.5e7,
      unlockElectronGodLevel: 7,
      description: 'Multiplies atom gain by 8x and spawn speed by 2.1x.',
      levelScalingText: '1.164x atoms & 1.079x speed per extra level.',
    },
    {
      id: 'vacuumCondenser',
      name: 'Vacuum Condenser',
      cost: normalizeBigNum(1, 46),
      durationSeconds: 2.4e8,
      unlockElectronGodLevel: 8,
      description: 'Multiplies atom gain by 10x and Matter gain by 1e120x.',
      levelScalingText: '1.091x atoms & 1e120x Matter per extra level.',
    },
    {
      id: 'hyperIonization',
      name: 'Hyper Ionization',
      cost: normalizeBigNum(1, 48),
      durationSeconds: 1.3e9,
      unlockElectronGodLevel: 9,
      description: 'Multiplies De-Atomize P / N / E gain by 2.4x.',
      levelScalingText: '1.109x P / N / E per extra level.',
    },
    {
      id: 'omegaSingularity',
      name: 'Omega Singularity',
      cost: normalizeBigNum(1, 50),
      durationSeconds: 7e9,
      unlockElectronGodLevel: 10,
      description: 'Multiplies atom gain by 15x and Matter gain by 1e300x.',
      levelScalingText: '1.233x atoms & 1e300x Matter per extra level.',
    },
  ];

export const REACTOR_UPGRADE_DEFINITIONS: ReadonlyArray<ReactorUpgradeDefinition> =
  [
    {
      id: 'protonGod',
      name: 'THE PROTON GOD',
      maxLevel: 100,
      currency: 'protons',
      currencySymbol: 'P',
      description:
        'Gives 10x more Protons from De-Atomize per level (multiplicative).',
    },
    {
      id: 'neutronGod',
      name: 'THE NEUTRON GOD',
      maxLevel: 100,
      currency: 'neutrons',
      currencySymbol: 'N',
      description:
        'Gives 10x more Neutrons from De-Atomize per level (multiplicative).',
    },
    {
      id: 'electronGod',
      name: 'THE ELECTRON GOD',
      maxLevel: 100,
      currency: 'electrons',
      currencySymbol: 'E',
      description:
        'Gives 10x Electrons & 5x research speed per level. Lv 1-10 add a new research; Lv 11+ give +1 level to every Electron research.',
    },
    {
      id: 'protonEnhancer',
      name: 'THE PROTON ENHANCER',
      maxLevel: 1,
      currency: 'protons',
      currencySymbol: 'P',
      description: 'Reactor boosts Proton gains enough to max THE PROTON GOD.',
    },
    {
      id: 'neutronEnhancer',
      name: 'NEUTRON ENHANCER',
      maxLevel: 1,
      currency: 'neutrons',
      currencySymbol: 'N',
      description: 'Reactor boosts Neutron gains enough to max THE NEUTRON GOD.',
    },
    {
      id: 'electronEnhancer',
      name: 'ELECTRON ENHANCER',
      maxLevel: 1,
      currency: 'electrons',
      currencySymbol: 'E',
      description:
        'Reactor boosts Electron gains enough to max THE ELECTRON GOD.',
    },
    {
      id: 'overheat',
      name: 'THE OVERHEAT',
      maxLevel: 1,
      currency: 'matter',
      currencySymbol: 'Matter',
      description: 'Unlocks the BREAK UNIVERSE button.',
    },
  ];

export function createInitialProtonUpgrades(): ProtonUpgradeLevels {
  return {
    protonCharge: 0,
    quarkDensity: 0,
    nucleonBinding: 0,
    baryonSurge: 0,
    protonSingularity: 0,
  };
}

export function createInitialNeutronUpgrades(): NeutronUpgradeLevels {
  return {
    neutronPulse: 0,
    chainReaction: 0,
    fissionTempo: 0,
  };
}

export function createInitialElectronCompleted(): ElectronResearchCompleted {
  return {
    autoCollect: false,
    autoAtomizer: false,
    autoMaker: false,
    autoUltimacy: false,
    autoPassiveMaker: false,
    orbitalResonance: false,
    rapidSweep: false,
    electronOverdrive: false,
    leptonLattice: false,
    mesonCatalyst: false,
    positronSurge: false,
    autoProtonBuy: false,
    autoNeutronBuy: false,
    bosonHarmonics: false,
    tachyonField: false,
    vacuumCondenser: false,
    hyperIonization: false,
    omegaSingularity: false,
  };
}

export function createInitialReactorUpgrades(): ReactorUpgradeLevels {
  return {
    protonGod: 0,
    neutronGod: 0,
    electronGod: 0,
    protonEnhancer: 0,
    neutronEnhancer: 0,
    electronEnhancer: 0,
    overheat: 0,
  };
}

export function getElectronBonusResearchLevels(electronGodLevel: number): number {
  return Math.max(0, Math.floor(electronGodLevel) - 10);
}

export function getEffectiveResearchLevel(
  id: ElectronResearchId,
  completed: ElectronResearchCompleted,
  electronGodLevel: number
): number {
  if (!completed[id]) return 0;
  return 1 + getElectronBonusResearchLevels(electronGodLevel);
}

export function getElectronResearchSpeedMultiplier(
  electronGodLevel: number
): number {
  const safeLv = Math.max(0, Math.floor(electronGodLevel));
  if (safeLv === 0) return 1;
  return Math.pow(5, safeLv);
}

export function getReactorUpgradeCost(
  id: ReactorUpgradeId,
  currentLevel: number
): BigNum {
  const lv = Math.max(0, Math.floor(currentLevel));
  if (id === 'overheat') {
    // 1e1M = 1e1,000,000 Matter
    return normalizeBigNum(1, 1_000_000);
  }
  if (
    id === 'protonEnhancer' ||
    id === 'neutronEnhancer' ||
    id === 'electronEnhancer'
  ) {
    // 1TDc = 1e42 P / N / E
    return normalizeBigNum(1, 42);
  }
  // 10no = 1e31 (100no / 10), x100 every levelup
  return normalizeBigNum(1, 31 + lv * 2);
}

export function getDeAtomizeGain(atoms: BigNum): BigNum {
  if (atoms.mantissa <= 0) return ZERO;
  if (isLayeredBigNum(atoms)) return atoms;
  if (atoms.exponent < 4) {
    return ZERO;
  }
  if (atoms.exponent <= 19) {
    const scaled = Math.floor(atoms.mantissa * Math.pow(10, atoms.exponent - 4));
    return scaled >= 1 ? fromNumber(scaled) : ZERO;
  }
  return normalizeBigNum(atoms.mantissa, atoms.exponent - 4);
}

export function getElectronDeAtomizeMultiplier(
  completed: ElectronResearchCompleted,
  electronGodLevel = 0
): BigNum {
  const lv = getEffectiveResearchLevel(
    'hyperIonization',
    completed,
    electronGodLevel
  );
  if (lv <= 0) return ONE;
  const logMult = Math.log10(2.4) + (lv - 1) * 0.045;
  return normalizeBigNum(1, logMult);
}

export function getDeAtomizeCurrencyGains(
  atoms: BigNum,
  reactorUpgrades: ReactorUpgradeLevels,
  electronCompleted: ElectronResearchCompleted,
  protons: BigNum = ZERO,
  neutrons: BigNum = ZERO,
  electrons: BigNum = ZERO
): DeAtomizeCurrencyGains {
  const base = getDeAtomizeGain(atoms);
  if (base.mantissa <= 0) {
    return {
      base: ZERO,
      protons: ZERO,
      neutrons: ZERO,
      electrons: ZERO,
    };
  }

  const researchMult = getElectronDeAtomizeMultiplier(
    electronCompleted,
    reactorUpgrades.electronGod
  );
  const reactorBonuses = getReactorBonuses(
    protons,
    neutrons,
    electrons,
    reactorUpgrades
  );
  const commonBase = mulBigNum(base, researchMult);

  return {
    base,
    protons: mulBigNum(
      mulBigNum(
        commonBase,
        normalizeBigNum(1, Math.max(0, reactorUpgrades.protonGod))
      ),
      reactorBonuses.protonMultiplier
    ),
    neutrons: mulBigNum(
      mulBigNum(
        commonBase,
        normalizeBigNum(1, Math.max(0, reactorUpgrades.neutronGod))
      ),
      reactorBonuses.neutronMultiplier
    ),
    electrons: mulBigNum(
      mulBigNum(
        commonBase,
        normalizeBigNum(1, Math.max(0, reactorUpgrades.electronGod))
      ),
      reactorBonuses.electronMultiplier
    ),
  };
}

export function getProtonUpgradeCost(
  id: ProtonUpgradeId,
  currentLevel: number
): BigNum {
  const def = PROTON_UPGRADE_DEFINITIONS.find((u) => u.id === id);
  if (!def) return ZERO;
  const level = Math.max(0, currentLevel);
  return mulBigNum(
    fromNumber(def.baseCost),
    powBigNum(fromNumber(def.costMultiplier), level)
  );
}

export function getNeutronUpgradeCost(
  id: NeutronUpgradeId,
  currentLevel: number
): BigNum {
  const def = NEUTRON_UPGRADE_DEFINITIONS.find((u) => u.id === id);
  if (!def) return ZERO;
  const level = Math.max(0, currentLevel);
  return mulBigNum(
    fromNumber(def.baseCost),
    powBigNum(fromNumber(def.costMultiplier), level)
  );
}

export function getProtonAtomMultiplier(levels: ProtonUpgradeLevels): BigNum {
  let mult = ONE;
  for (const def of PROTON_UPGRADE_DEFINITIONS) {
    const lv = Math.max(0, levels[def.id] || 0);
    if (lv > 0) {
      mult = mulBigNum(mult, powBigNum(fromNumber(def.gainPerLevel), lv));
    }
  }
  return mult;
}

export function getNeutronSpeedMultiplier(
  levels: NeutronUpgradeLevels
): number {
  let mult = 1;
  for (const def of NEUTRON_UPGRADE_DEFINITIONS) {
    const lv = Math.max(0, levels[def.id] || 0);
    if (lv > 0) {
      mult *= Math.pow(def.speedPerLevel, lv);
    }
  }
  return mult;
}

export function getElectronAtomMultiplier(
  completed: ElectronResearchCompleted,
  electronGodLevel = 0
): BigNum {
  let logMult = 0;

  const autoCollectLv = getEffectiveResearchLevel(
    'autoCollect',
    completed,
    electronGodLevel
  );
  if (autoCollectLv > 1) {
    logMult += (autoCollectLv - 1) * 0.016;
  }

  const autoAtomizerLv = getEffectiveResearchLevel(
    'autoAtomizer',
    completed,
    electronGodLevel
  );
  if (autoAtomizerLv > 1) {
    logMult += (autoAtomizerLv - 1) * 0.016;
  }

  const autoUltimacyLv = getEffectiveResearchLevel(
    'autoUltimacy',
    completed,
    electronGodLevel
  );
  if (autoUltimacyLv > 1) {
    logMult += (autoUltimacyLv - 1) * 0.019;
  }

  const autoPassiveMakerLv = getEffectiveResearchLevel(
    'autoPassiveMaker',
    completed,
    electronGodLevel
  );
  if (autoPassiveMakerLv > 1) {
    logMult += (autoPassiveMakerLv - 1) * 0.02;
  }

  const orbitalLv = getEffectiveResearchLevel(
    'orbitalResonance',
    completed,
    electronGodLevel
  );
  if (orbitalLv > 0) {
    logMult += Math.log10(4) + (orbitalLv - 1) * 0.038;
  }

  const overdriveLv = getEffectiveResearchLevel(
    'electronOverdrive',
    completed,
    electronGodLevel
  );
  if (overdriveLv > 0) {
    logMult += Math.log10(8) + (overdriveLv - 1) * 0.05;
  }

  const leptonLv = getEffectiveResearchLevel(
    'leptonLattice',
    completed,
    electronGodLevel
  );
  if (leptonLv > 0) {
    logMult += 1 + (leptonLv - 1) * 0.056; // 10x at Lv1
  }

  const mesonLv = getEffectiveResearchLevel(
    'mesonCatalyst',
    completed,
    electronGodLevel
  );
  if (mesonLv > 0) {
    logMult += Math.log10(8) + (mesonLv - 1) * 0.037;
  }

  const positronLv = getEffectiveResearchLevel(
    'positronSurge',
    completed,
    electronGodLevel
  );
  if (positronLv > 0) {
    logMult += Math.log10(6) + (positronLv - 1) * 0.056;
  }

  const autoProtonLv = getEffectiveResearchLevel(
    'autoProtonBuy',
    completed,
    electronGodLevel
  );
  if (autoProtonLv > 0) {
    logMult += Math.log10(11) + (autoProtonLv - 1) * 0.058;
  }

  const autoNeutronLv = getEffectiveResearchLevel(
    'autoNeutronBuy',
    completed,
    electronGodLevel
  );
  if (autoNeutronLv > 0) {
    logMult += Math.log10(6) + (autoNeutronLv - 1) * 0.022;
  }

  const bosonLv = getEffectiveResearchLevel(
    'bosonHarmonics',
    completed,
    electronGodLevel
  );
  if (bosonLv > 0) {
    logMult += Math.log10(8) + (bosonLv - 1) * 0.033;
  }

  const tachyonLv = getEffectiveResearchLevel(
    'tachyonField',
    completed,
    electronGodLevel
  );
  if (tachyonLv > 0) {
    logMult += Math.log10(8) + (tachyonLv - 1) * 0.066;
  }

  const vacuumLv = getEffectiveResearchLevel(
    'vacuumCondenser',
    completed,
    electronGodLevel
  );
  if (vacuumLv > 0) {
    logMult += 1 + (vacuumLv - 1) * 0.038; // 10x at Lv1
  }

  const omegaLv = getEffectiveResearchLevel(
    'omegaSingularity',
    completed,
    electronGodLevel
  );
  if (omegaLv > 0) {
    logMult += Math.log10(15) + (omegaLv - 1) * 0.091;
  }

  if (logMult <= 0) return ONE;
  return normalizeBigNum(1, logMult);
}

export function getElectronSpeedLog10(
  completed: ElectronResearchCompleted,
  electronGodLevel = 0
): number {
  let logSpeed = 0;

  const autoMakerLv = getEffectiveResearchLevel(
    'autoMaker',
    completed,
    electronGodLevel
  );
  if (autoMakerLv > 1) {
    logSpeed += (autoMakerLv - 1) * 0.016;
  }

  const rapidSweepLv = getEffectiveResearchLevel(
    'rapidSweep',
    completed,
    electronGodLevel
  );
  if (rapidSweepLv > 0) {
    logSpeed += Math.log10(2.2) + (rapidSweepLv - 1) * 0.033;
  }

  const positronLv = getEffectiveResearchLevel(
    'positronSurge',
    completed,
    electronGodLevel
  );
  if (positronLv > 0) {
    logSpeed += Math.log10(2) + (positronLv - 1) * 0.026;
  }

  const autoNeutronLv = getEffectiveResearchLevel(
    'autoNeutronBuy',
    completed,
    electronGodLevel
  );
  if (autoNeutronLv > 0) {
    logSpeed += Math.log10(2) + (autoNeutronLv - 1) * 0.036;
  }

  const tachyonLv = getEffectiveResearchLevel(
    'tachyonField',
    completed,
    electronGodLevel
  );
  if (tachyonLv > 0) {
    logSpeed += Math.log10(2.1) + (tachyonLv - 1) * 0.033;
  }

  return logSpeed;
}

export function getElectronSpeedMultiplierBigNum(
  completed: ElectronResearchCompleted,
  electronGodLevel = 0
): BigNum {
  const logSpeed = getElectronSpeedLog10(completed, electronGodLevel);
  if (logSpeed <= 0) return ONE;
  return normalizeBigNum(1, logSpeed);
}

export function getElectronSpeedMultiplier(
  completed: ElectronResearchCompleted,
  electronGodLevel = 0
): number {
  const logSpeed = getElectronSpeedLog10(completed, electronGodLevel);
  if (logSpeed <= 0) return 1;
  const mult = Math.pow(10, Math.min(250, logSpeed));
  return Number.isFinite(mult) ? mult : 1e250;
}

export function getElectronMatterMultiplier(
  completed: ElectronResearchCompleted,
  electronGodLevel = 0
): BigNum {
  let totalLog10 = 0;

  const overdriveLv = getEffectiveResearchLevel(
    'electronOverdrive',
    completed,
    electronGodLevel
  );
  if (overdriveLv > 0) totalLog10 += overdriveLv * 6;

  const mesonLv = getEffectiveResearchLevel(
    'mesonCatalyst',
    completed,
    electronGodLevel
  );
  if (mesonLv > 0) totalLog10 += mesonLv * 15;

  const bosonLv = getEffectiveResearchLevel(
    'bosonHarmonics',
    completed,
    electronGodLevel
  );
  if (bosonLv > 0) totalLog10 += bosonLv * 50;

  const vacuumLv = getEffectiveResearchLevel(
    'vacuumCondenser',
    completed,
    electronGodLevel
  );
  if (vacuumLv > 0) totalLog10 += vacuumLv * 120;

  const omegaLv = getEffectiveResearchLevel(
    'omegaSingularity',
    completed,
    electronGodLevel
  );
  if (omegaLv > 0) totalLog10 += omegaLv * 300;

  if (totalLog10 <= 0) return ONE;
  return normalizeBigNum(1, totalLog10);
}

export function getElectronAutoCollectIntervalSeconds(
  completed: ElectronResearchCompleted,
  enabled: boolean,
  electronGodLevel = 0
): number | null {
  if (!enabled || !completed.autoCollect) return null;
  const autoCollectLv = getEffectiveResearchLevel(
    'autoCollect',
    completed,
    electronGodLevel
  );
  const rapidSweepLv = getEffectiveResearchLevel(
    'rapidSweep',
    completed,
    electronGodLevel
  );

  let interval = rapidSweepLv > 0 ? 0.3 / Math.pow(1.2, rapidSweepLv - 1) : 0.85;
  if (autoCollectLv > 1) {
    interval /= Math.pow(1.1, autoCollectLv - 1);
  }
  return Math.max(0.05, interval);
}

function log10OnePlusBigNum(val: BigNum): BigNum {
  if (val.mantissa <= 0) return ZERO;
  if (isLayeredBigNum(val) || val.exponent > 12) {
    return log10BigNum(val);
  }
  const num = val.mantissa * Math.pow(10, val.exponent);
  return fromNumber(Math.log10(1 + Math.max(0, num)));
}

export function getReactorEnhancerMultiplier(powerScore: number | BigNum): BigNum {
  const ps = typeof powerScore === 'number' ? fromNumber(powerScore) : powerScore;
  if (ps.mantissa <= 0) return ONE;
  if (!isLayeredBigNum(ps) && ps.exponent < 12) {
    const n = ps.mantissa * Math.pow(10, ps.exponent);
    const logMult = Math.log10(2500) + 0.58 * Math.pow(n / 126, 1.94);
    return normalizeBigNum(1, logMult);
  }
  const scaled = mulBigNum(ps, fromNumber(1 / 126));
  const term = mulBigNum(fromNumber(0.58), powBigNum(scaled, 1.94));
  const logMultBN = addBigNum(fromNumber(Math.log10(2500)), term);
  return pow10BigNum(logMultBN);
}

export function getReactorBonuses(
  protons: BigNum,
  neutrons: BigNum,
  electrons: BigNum,
  reactorUpgrades?: ReactorUpgradeLevels
): ReactorBonuses {
  const powerScoreBN = addBigNum(
    addBigNum(log10OnePlusBigNum(protons), log10OnePlusBigNum(neutrons)),
    log10OnePlusBigNum(electrons)
  );
  const rawPowerLog = log10ToNumber(powerScoreBN);
  const powerScore =
    powerScoreBN.mantissa <= 0
      ? 0
      : rawPowerLog < 308
        ? Math.pow(10, rawPowerLog)
        : Number.MAX_VALUE;

  if (powerScoreBN.mantissa <= 0) {
    return {
      isActive: false,
      powerScore: 0,
      powerScoreBN: ZERO,
      matterMultiplier: ONE,
      atomMultiplier: ONE,
      protonMultiplier: ONE,
      neutronMultiplier: ONE,
      electronMultiplier: ONE,
      matterBonusPercent: ZERO,
      atomBonusPercent: ZERO,
      protonBonusPercent: ZERO,
      neutronBonusPercent: ZERO,
      electronBonusPercent: ZERO,
    };
  }

  // Non-Matter Reactor boosts scale multiplicatively;
  // Matter Boost scales limitlessly across hyper-log layers (zero 1e308 cap!)
  const atomMultiplier = mulBigNum(
    powBigNum(addBigNum(ONE, powerScoreBN), 2.8),
    fromNumber(250)
  );
  const allThreeGodsMaxed =
    reactorUpgrades !== undefined &&
    reactorUpgrades.protonGod >= 100 &&
    reactorUpgrades.neutronGod >= 100 &&
    reactorUpgrades.electronGod >= 100;
  const matterBaseFactor = fromNumber(allThreeGodsMaxed ? 700 * 1.22 : 700);
  const matterExpBN = mulBigNum(
    matterBaseFactor,
    powBigNum(fromNumber(1.01035), powerScoreBN)
  );
  const matterMultiplier = pow10BigNum(matterExpBN);

  const enhancerMult = getReactorEnhancerMultiplier(powerScoreBN);
  const protonMultiplier =
    reactorUpgrades && reactorUpgrades.protonEnhancer >= 1 ? enhancerMult : ONE;
  const neutronMultiplier =
    reactorUpgrades && reactorUpgrades.neutronEnhancer >= 1 ? enhancerMult : ONE;
  const electronMultiplier =
    reactorUpgrades && reactorUpgrades.electronEnhancer >= 1 ? enhancerMult : ONE;

  const atomBonusPercent = mulBigNum(
    subBigNum(atomMultiplier, ONE),
    fromNumber(100)
  );
  const matterBonusPercent = mulBigNum(
    subBigNum(matterMultiplier, ONE),
    fromNumber(100)
  );
  const protonBonusPercent = mulBigNum(
    subBigNum(protonMultiplier, ONE),
    fromNumber(100)
  );
  const neutronBonusPercent = mulBigNum(
    subBigNum(neutronMultiplier, ONE),
    fromNumber(100)
  );
  const electronBonusPercent = mulBigNum(
    subBigNum(electronMultiplier, ONE),
    fromNumber(100)
  );

  return {
    isActive: true,
    powerScore,
    powerScoreBN,
    matterMultiplier,
    atomMultiplier,
    protonMultiplier,
    neutronMultiplier,
    electronMultiplier,
    matterBonusPercent,
    atomBonusPercent,
    protonBonusPercent,
    neutronBonusPercent,
    electronBonusPercent,
  };
}

export function formatResearchDuration(seconds: number): string {
  const safe = Math.max(0, seconds);
  if (safe > 0 && safe < 0.01) return '<0.01s';
  if (safe < 10) {
    const rounded = Math.round(safe * 100) / 100;
    return `${rounded}s`;
  }
  const ceilSec = Math.ceil(safe);
  const mins = Math.floor(ceilSec / 60);
  const secs = ceilSec % 60;
  if (mins <= 0) return `${secs}s`;
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}
