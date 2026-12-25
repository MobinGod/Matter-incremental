export type NotationMode = 'static' | 'standard' | 'scientific';

export interface BigNumberLike {
  mantissa: number;
  exponent: number;
  layer?: number;
  hyper?: number;
}

export type NumberValue = number | BigNumberLike;

const BASE_SUFFIXES = [
  '',
  'k',
  'm',
  'b',
  'T',
  'qa',
  'qn',
  'sx',
  'sp',
  'oc',
  'no',
] as const;

const EXP_SUFFIXES = [
  '',
  'k',
  'M',
  'B',
  'T',
  'qa',
  'qn',
  'sx',
  'sp',
  'oc',
  'no',
] as const;

const UNITS = ['', 'U', 'D', 'T', 'Qa', 'Qn', 'Sx', 'Sp', 'Oc', 'No'] as const;
const TENS = ['', 'Dc', 'Vg', 'Tg', 'Qag', 'Qng', 'Sxg', 'Spg', 'Ocg', 'Nog'] as const;
const HUNDREDS = ['', 'Ce', 'Duc', 'Trc', 'Qac', 'Qnc', 'Sxc', 'Spc', 'Occ', 'Noc'] as const;

const UNCENTILLION_TIER = 102; // 10^(3 * 102) = 10^306 = 1Uce
const STATIC_EXP_ABBREV_THRESHOLD = 999;

function normalizeValue(value: NumberValue): BigNumberLike {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value === 0) {
      return { mantissa: 0, exponent: 0 };
    }
    const sign = value < 0 ? -1 : 1;
    const abs = Math.abs(value);
    let exponent = Math.floor(Math.log10(abs));
    let mantissa = abs / Math.pow(10, exponent);

    if (mantissa >= 10) {
      mantissa /= 10;
      exponent += 1;
    } else if (mantissa < 1) {
      mantissa *= 10;
      exponent -= 1;
    }

    return { mantissa: sign * mantissa, exponent };
  }

  const { mantissa: rawM, exponent: rawE, layer: rawL, hyper: rawH } = value;
  const hyper =
    typeof rawH === 'number' && Number.isFinite(rawH) && rawH >= 2
      ? Math.floor(rawH)
      : 0;
  const layer =
    typeof rawL === 'number' && Number.isFinite(rawL) && rawL > 0
      ? Math.floor(rawL)
      : 0;
  if (!Number.isFinite(rawM) || Number.isNaN(rawE) || rawM === 0) {
    return { mantissa: 0, exponent: 0 };
  }

  const sign = rawM < 0 ? -1 : 1;
  if (hyper >= 2) {
    if (!Number.isFinite(rawE)) {
      return rawE > 0
        ? { mantissa: sign, exponent: 15, layer: layer + 1, hyper }
        : { mantissa: 0, exponent: 0 };
    }
    let h = hyper;
    let l = layer;
    let e = Math.max(0, rawE);
    while (e >= 1e15) {
      e = Math.log10(e);
      l += 1;
    }
    while (l >= 1e15) {
      e = Math.log10(l);
      l = 0;
      h += 1;
    }
    return l > 0
      ? { mantissa: sign, exponent: e, layer: l, hyper: h }
      : { mantissa: sign, exponent: e, hyper: h };
  }
  if (layer > 0) {
    if (!Number.isFinite(rawE)) {
      return rawE > 0
        ? { mantissa: sign, exponent: 15, layer: layer + 1 }
        : { mantissa: 0, exponent: 0 };
    }
    let e = rawE;
    let l = layer;
    while (e >= 1e15) {
      e = Math.log10(e);
      l += 1;
    }
    if (l >= 1e15) {
      return { mantissa: sign, exponent: Math.log10(l), hyper: 2 };
    }
    return { mantissa: sign, exponent: e, layer: l };
  }

  if (!Number.isFinite(rawE)) {
    return rawE > 0
      ? { mantissa: sign, exponent: 15, layer: 1 }
      : { mantissa: 0, exponent: 0 };
  }

  if (rawE >= 1e15) {
    let e = rawE;
    let l = 0;
    while (e >= 1e15) {
      e = Math.log10(e);
      l += 1;
    }
    return { mantissa: sign, exponent: e, layer: l };
  }

  let abs = Math.abs(rawM);
  let exponent = Math.floor(rawE);
  const shift = Math.floor(Math.log10(abs));
  abs /= Math.pow(10, shift);
  exponent += shift;

  if (abs >= 10) {
    abs /= 10;
    exponent += 1;
  } else if (abs < 1) {
    abs *= 10;
    exponent -= 1;
  }

  return { mantissa: sign * abs, exponent };
}

function formatHyperExponent(exp: number): string {
  if (!Number.isFinite(exp)) return '∞';
  if (Math.round(exp * 100) / 100 < 1000) return formatTrimmed(exp, 2);
  let tier = Math.floor(Math.log10(exp) / 3);
  let scaled = exp / Math.pow(10, tier * 3);
  let roundedScaled = Math.round(scaled * 100) / 100;
  if (roundedScaled >= 1000) {
    roundedScaled /= 1000;
    tier += 1;
  }
  if (tier <= UNCENTILLION_TIER) {
    return `${formatTrimmed(roundedScaled, 2)}${getExponentSuffix(tier)}`;
  }
  const logE = Math.floor(Math.log10(exp));
  const m = exp / Math.pow(10, logE);
  return `${formatTrimmed(m, 2)}e${formatHyperExponent(logE)}`;
}

function formatLayer1ExponentSuffix(exp: number, mode: NotationMode): string {
  if (mode === 'scientific') {
    return `1e${formatHyperExponent(exp)}`;
  }
  const intExp = Math.floor(exp);
  const fracExp = exp - intExp;
  let tier = Math.floor(intExp / 3);
  let scaled = Math.pow(10, intExp - tier * 3 + fracExp);
  let roundedScaled = Math.round(scaled * 100) / 100;
  if (roundedScaled >= 1000) {
    roundedScaled /= 1000;
    tier += 1;
  }
  return `${formatTrimmed(roundedScaled, 2)}${getExponentSuffix(tier)}`;
}

function formatHyperArgValue(norm: BigNumberLike, mode: NotationMode): string {
  const layer = norm.layer ?? 0;
  if (layer > 0) {
    return formatLayeredNumber({ mantissa: 1, exponent: norm.exponent, layer }, mode);
  }
  const exp = norm.exponent;
  if (exp < 3) {
    return formatTrimmed(Math.pow(10, exp), 2);
  }
  if (exp < 15) {
    if (mode === 'scientific' && exp >= 6) {
      const intExp = Math.floor(exp);
      const mant = Math.pow(10, exp - intExp);
      return `${formatTrimmed(mant, 2)}e${intExp}`;
    }
    return formatHyperExponent(Math.pow(10, exp));
  }
  const intExp = Math.floor(exp);
  const mant = Math.pow(10, exp - intExp);
  const roundedM = Math.round(mant * 100) / 100;
  const finalM = roundedM >= 10 ? 1 : roundedM;
  const finalE = roundedM >= 10 ? intExp + 1 : intExp;
  if (mode === 'scientific' || finalE >= 1e12) {
    return `${formatTrimmed(finalM, 2)}e${formatHyperExponent(finalE)}`;
  }
  let tier = Math.floor(finalE / 3);
  let scaled = Math.pow(10, exp - tier * 3);
  let roundedScaled = Math.round(scaled * 100) / 100;
  if (roundedScaled >= 1000) {
    roundedScaled /= 1000;
    tier += 1;
  }
  if (mode === 'static' && tier > UNCENTILLION_TIER) {
    return `${formatTrimmed(finalM, 2)}e${formatHyperExponent(finalE)}`;
  }
  return `${formatTrimmed(roundedScaled, 2)}${getStandardSuffix(tier)}`;
}

function formatLayeredNumber(norm: BigNumberLike, mode: NotationMode): string {
  const sign = norm.mantissa < 0 ? '-' : '';
  const hyper = norm.hyper ?? 0;
  if (hyper >= 2) {
    const argStr = formatHyperArgValue(norm, mode);
    if (hyper === 2) {
      return `${sign}1e^${argStr}`;
    }
    if (hyper === 3) {
      return `${sign}10↑↑↑${argStr}`;
    }
    if (hyper === 4) {
      return `${sign}10↑↑↑↑${argStr}`;
    }
    const arrowStr = hyper >= 1000 ? formatHyperExponent(hyper) : String(hyper);
    return `${sign}10{${arrowStr}}${argStr}`;
  }
  const layer = norm.layer ?? 0;
  if (layer === 1) {
    return `${sign}1e${formatLayer1ExponentSuffix(norm.exponent, mode)}`;
  }
  const layerCount = layer + 1;
  const layerStr =
    layerCount >= 1000 ? formatHyperExponent(layerCount) : String(layerCount);
  return `${sign}1e^${layerStr}(${formatHyperExponent(norm.exponent)})`;
}

function formatTrimmed(num: number, decimals = 2): string {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(num * factor) / factor;
  if (Object.is(rounded, -0)) return '0';
  return Number(rounded.toFixed(decimals)).toString();
}

function getIllionName(index: number): string {
  if (index <= 0) return '';
  if (index < 1000) {
    const u = index % 10;
    const t = Math.floor(index / 10) % 10;
    const h = Math.floor(index / 100) % 10;

    // Match "Uce" (uncentillion) when hundreds=1, tens=0, units>0
    if (h === 1 && t === 0 && u > 0) {
      return `${UNITS[u]}ce`;
    }
    return `${UNITS[u]}${TENS[t]}${HUNDREDS[h]}`;
  }

  // Conway-Wechsler style extension for STANDARD mode past 10^3003
  const highPrefixes = ['', 'Mi', 'Mc', 'Na', 'Pc', 'Fm', 'At', 'Zp', 'Yc'];
  const groups: number[] = [];
  let rem = index;
  while (rem > 0) {
    groups.push(rem % 1000);
    rem = Math.floor(rem / 1000);
  }

  return groups
    .map((groupVal, idx) => {
      if (groupVal === 0 && idx > 0) return '';
      const prefix = idx < highPrefixes.length ? highPrefixes[idx] : `M${idx}`;
      if (idx === 0) return getIllionName(groupVal);
      if (groupVal === 1) return prefix;
      return `${getIllionName(groupVal)}${prefix}`;
    })
    .reverse()
    .join('');
}

export function getStandardSuffix(tier: number): string {
  if (tier <= 0) return '';
  if (tier < BASE_SUFFIXES.length) {
    return BASE_SUFFIXES[tier];
  }
  return getIllionName(tier - 1);
}

function getExponentSuffix(tier: number): string {
  if (tier <= 0) return '';
  if (tier < EXP_SUFFIXES.length) {
    return EXP_SUFFIXES[tier];
  }
  return getIllionName(tier - 1);
}

function formatStaticLargeExponent(exp: number): string {
  if (exp <= STATIC_EXP_ABBREV_THRESHOLD) {
    return String(exp);
  }

  let tier = Math.floor(Math.log10(exp) / 3);
  let scaled = exp / Math.pow(10, tier * 3);
  let roundedScaled = Math.round(scaled * 100) / 100;

  if (roundedScaled >= 1000) {
    roundedScaled /= 1000;
    tier += 1;
  }

  return `${formatTrimmed(roundedScaled, 2)}${getExponentSuffix(tier)}`;
}

function formatScientificNormalized(
  norm: BigNumberLike,
  abbreviateLargeExp = false
): string {
  if (norm.mantissa === 0) return '0';
  const sign = norm.mantissa < 0 ? '-' : '';
  const absM = Math.abs(norm.mantissa);
  let exp = norm.exponent;

  let rounded = Math.round(absM * 100) / 100;
  if (rounded >= 10) {
    rounded = 1;
    exp += 1;
  }

  const mantissaStr = Number(rounded.toFixed(2)).toString();
  const expStr = abbreviateLargeExp
    ? formatStaticLargeExponent(exp)
    : String(exp);
  return `${sign}${mantissaStr}e${expStr}`;
}

const GLITCH_SUFFIXES = [
  'Uce',
  'Dce',
  'Tce',
  'Qace',
  'SxDc',
  'NoNg',
  'Vg',
  'Tg',
  'Qg',
  'Cg',
  'M',
  'B',
  'T',
  'Dc',
  '∞',
];

let universeGlitchActive = false;

export function setUniverseGlitchActive(active: boolean): void {
  universeGlitchActive = active;
}

export function formatGlitchNumber(): string {
  const roll = Math.random();
  if (roll < 0.14) return 'NaN';
  if (roll < 0.19) return '-NaN';
  if (roll < 0.24) return 'Infinity';
  if (roll < 0.28) return '∞^∞';
  if (roll < 0.36) return `1ee1${GLITCH_SUFFIXES[Math.floor(Math.random() * 5)]}`;

  const mantissa = (1 + Math.random() * 8.99).toFixed(
    Math.random() < 0.5 ? 2 : 0
  );
  const suffix =
    GLITCH_SUFFIXES[Math.floor(Math.random() * GLITCH_SUFFIXES.length)];
  const pattern = Math.floor(Math.random() * 5);

  if (pattern === 0) {
    const inner = Math.floor(1 + Math.random() * 999);
    return `${mantissa}ee${inner}${suffix}`;
  }
  if (pattern === 1) {
    const e1 = Math.floor(10 + Math.random() * 990);
    return `1eee${e1}${suffix}`;
  }
  if (pattern === 2) {
    const exp = Math.floor(100 + Math.random() * 99999);
    return `${mantissa}e1e${exp}`;
  }
  if (pattern === 3) {
    const tet = Math.floor(10 + Math.random() * 9999);
    return `${mantissa}F${tet}`;
  }
  const inner = Math.floor(1 + Math.random() * 9999);
  return `${mantissa}e${inner}e${Math.floor(1 + Math.random() * 99)}${suffix}`;
}

export function formatMatter(value: NumberValue, mode: NotationMode): string {
  if (universeGlitchActive) {
    return formatGlitchNumber();
  }

  const norm = normalizeValue(value);

  if (norm.mantissa === 0) {
    return '0';
  }

  if ((norm.hyper ?? 0) >= 2 || (norm.layer ?? 0) > 0) {
    return formatLayeredNumber(norm, mode);
  }

  if (mode === 'scientific') {
    return formatScientificNormalized(norm, false);
  }

  const sign = norm.mantissa < 0 ? '-' : '';
  const absM = Math.abs(norm.mantissa);
  const exp = norm.exponent;

  // Values strictly between 0 and 1000 (e.g., 0.5, 1, 42, 999)
  if (exp < 3) {
    const rawNumber = absM * Math.pow(10, exp);
    const rounded = Math.round(rawNumber * 100) / 100;
    if (rounded >= 1000) {
      return `${sign}1k`;
    }
    return `${sign}${formatTrimmed(rounded, 2)}`;
  }

  let tier = Math.floor(exp / 3);
  let scaled = absM * Math.pow(10, exp - tier * 3);
  let roundedScaled = Math.round(scaled * 100) / 100;

  if (roundedScaled >= 1000) {
    roundedScaled /= 1000;
    tier += 1;
  }

  if ((mode === 'static' && tier > UNCENTILLION_TIER) || exp >= 1e12) {
    return formatScientificNormalized(norm, true);
  }

  const suffix = getStandardSuffix(tier);
  return `${sign}${formatTrimmed(roundedScaled, 2)}${suffix}`;
}
