export interface BigNum {
  /** Signed mantissa; for layer > 0 or hyper >= 2, |mantissa| is always 1 (sign gives overall sign). */
  mantissa: number;
  /**
   * For hyper === 0, layer === 0: base-10 exponent (|x| = |mantissa| * 10^exponent).
   * For hyper === 0, layer >= 1: top of the base-10 power tower with (layer + 1) tens.
   * For hyper >= 2: top/log exponent of the hyper-arrow argument `arg` in `10 ↑^{hyper} arg`.
   */
  exponent: number;
  /**
   * Optional hyper-log layer above standard mantissa*10^exponent (0/undefined = standard).
   * For hyper >= 2, represents the sub-tower layer depth of `arg`.
   */
  layer?: number;
  /**
   * Optional Knuth up-arrow tier for truly limitless numbers past 1e^1qa:
   * - undefined / 0: standard scientific or `1e^layer(exp)` tower
   * - 2: tetration `10 ↑↑ arg` (smoothly promotes past layer >= 1e15)
   * - 3: pentation `10 ↑↑↑ arg`
   * - N: `10 ↑^{N} arg` (promotes upward whenever `arg`'s layer reaches 1e15)
   */
  hyper?: number;
}

export const ZERO: BigNum = { mantissa: 0, exponent: 0 };
export const ONE: BigNum = { mantissa: 1, exponent: 0 };

/**
 * Promote from layer L to L + 1 once exponent reaches 1e15, where IEEE-754
 * double exponent precision drops below 1 digit — keeping infinite dynamic range.
 */
const LAYER_PROMOTE_EXP = 1e15;
const LAYER_DEMOTE_EXP = 15;

export function getLayer(n: BigNum): number {
  const raw = n.layer;
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return 0;
  return Math.floor(raw);
}

export function getHyper(n: BigNum): number {
  const raw = n.hyper;
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 2) return 0;
  return Math.floor(raw);
}

/** True whenever a BigNum is above plain scientific `mantissa * 10^exponent` range. */
export function isLayeredBigNum(n: BigNum): boolean {
  return getHyper(n) > 0 || getLayer(n) > 0;
}

function packBigNum(
  mantissa: number,
  exponent: number,
  layer: number,
  hyper = 0
): BigNum {
  if (hyper >= 2) {
    if (layer > 0) {
      return { mantissa, exponent, layer, hyper };
    }
    return { mantissa, exponent, hyper };
  }
  if (layer <= 0) {
    return { mantissa, exponent };
  }
  return { mantissa, exponent, layer };
}

export function normalizeBigNum(
  mantissa: number,
  exponent: number,
  initialLayer = 0,
  initialHyper = 0
): BigNum {
  if (!Number.isFinite(mantissa) || mantissa === 0 || Number.isNaN(exponent)) {
    return ZERO;
  }

  const sign = mantissa < 0 ? -1 : 1;
  let hyper =
    Number.isFinite(initialHyper) && initialHyper >= 2
      ? Math.floor(initialHyper)
      : 0;
  let layer =
    Number.isFinite(initialLayer) && initialLayer > 0
      ? Math.floor(initialLayer)
      : 0;
  let exp = exponent;

  // Handle hyper >= 2 Knuth arrow tier (`sign * 10 ↑^{hyper} arg`, where arg = (layer, exp) in log10 form)
  if (hyper >= 2) {
    if (exp === Infinity) {
      return packBigNum(sign, LAYER_DEMOTE_EXP, layer + 1, hyper);
    }
    if (exp === -Infinity || exp < 0) {
      return hyper === 2
        ? normalizeBigNum(sign, LAYER_DEMOTE_EXP, LAYER_PROMOTE_EXP - 1, 0)
        : ZERO;
    }

    while (exp >= LAYER_PROMOTE_EXP) {
      exp = Math.log10(exp);
      layer += 1;
    }

    // Promote `layer >= 1e15` cleanly into the next Knuth arrow tier (`hyper + 1`)
    while (layer >= LAYER_PROMOTE_EXP) {
      exp = Math.log10(layer);
      layer = 0;
      hyper += 1;
    }

    while (layer > 0 && exp < LAYER_DEMOTE_EXP) {
      layer -= 1;
      exp = Math.pow(10, exp);
    }

    // Demote `hyper === 2` smoothly back down to a plain power tower if below 1e15 layers
    if (hyper === 2 && layer === 0 && exp < LAYER_DEMOTE_EXP) {
      const towerHeight = Math.pow(10, exp);
      const nextLayer = Math.max(0, Math.floor(towerHeight) - 1);
      return normalizeBigNum(sign, LAYER_DEMOTE_EXP, nextLayer, 0);
    }

    return packBigNum(sign, exp, layer, hyper);
  }

  // Handle infinite exponents cleanly by promoting instead of losing magnitude
  if (exp === Infinity) {
    if (layer >= LAYER_PROMOTE_EXP) {
      return packBigNum(sign, Math.log10(layer), 0, 2);
    }
    return normalizeBigNum(sign, LAYER_DEMOTE_EXP, layer + 1, 0);
  }
  if (exp === -Infinity) {
    return ZERO;
  }

  // Handle layer >= 1e15 (including Infinity) by promoting seamlessly to tetration (`hyper = 2`)
  if (!Number.isFinite(initialLayer) && initialLayer > 0) {
    return packBigNum(sign, LAYER_DEMOTE_EXP, 0, 2);
  }
  if (layer >= LAYER_PROMOTE_EXP) {
    return normalizeBigNum(sign, Math.log10(layer), 0, 2);
  }

  if (layer === 0) {
    let abs = Math.abs(mantissa);
    if (Math.abs(exp) < LAYER_PROMOTE_EXP) {
      let intExp = Math.floor(exp);
      const fracExp = exp - intExp;
      if (fracExp !== 0) {
        abs *= Math.pow(10, fracExp);
      }

      const shift = Math.floor(Math.log10(abs));
      abs /= Math.pow(10, shift);
      intExp += shift;

      if (abs >= 10) {
        abs /= 10;
        intExp += 1;
      } else if (abs < 1) {
        abs *= 10;
        intExp -= 1;
      }

      if (intExp >= LAYER_PROMOTE_EXP) {
        exp = intExp;
      } else if (intExp <= -LAYER_PROMOTE_EXP) {
        return ZERO;
      } else {
        return { mantissa: sign * abs, exponent: intExp };
      }
    } else if (exp <= -LAYER_PROMOTE_EXP) {
      return ZERO;
    }

    // Promote layer 0 -> layer 1+
    while (exp >= LAYER_PROMOTE_EXP) {
      exp = Math.log10(exp);
      layer += 1;
    }
    return packBigNum(sign, exp, layer, 0);
  }

  // layer >= 1
  if (exp < 0) {
    return ZERO;
  }

  while (exp >= LAYER_PROMOTE_EXP) {
    exp = Math.log10(exp);
    layer += 1;
  }

  if (layer >= LAYER_PROMOTE_EXP) {
    return normalizeBigNum(sign, Math.log10(layer), 0, 2);
  }

  while (layer > 0 && exp < LAYER_DEMOTE_EXP) {
    layer -= 1;
    exp = Math.pow(10, exp);
  }

  if (layer === 0) {
    return normalizeBigNum(sign, exp, 0, 0);
  }

  return packBigNum(sign, exp, layer, 0);
}

/** Extracts the exact `arg` magnitude of a `hyper >= 2` BigNum (`10 ↑^{hyper} arg`). */
export function getHyperArgBigNum(n: BigNum): BigNum {
  const layer = getLayer(n);
  if (layer === 0) {
    return normalizeBigNum(1, n.exponent, 0, 0);
  }
  return normalizeBigNum(1, n.exponent, layer, 0);
}

/** Constructs a limitless Knuth up-arrow BigNum `10 ↑^{hyper} arg` for any positive `arg`. */
export function makeHyperBigNum(hyper: number, arg: BigNum, sign = 1): BigNum {
  const safeHyper = Math.max(2, Math.floor(hyper));
  if (arg.mantissa <= 0) {
    return safeHyper === 2
      ? normalizeBigNum(sign, LAYER_DEMOTE_EXP, 0, 0)
      : ZERO;
  }
  const argHyper = getHyper(arg);
  if (argHyper >= 2) {
    // `10 ↑^{h} (10 ↑^{ah} subArg)` -> promote one arrow above `max(h, ah)`
    const nextHyper = Math.max(safeHyper, argHyper) + 1;
    return normalizeBigNum(sign, LAYER_DEMOTE_EXP, 0, nextHyper);
  }
  const argLayer = getLayer(arg);
  if (argLayer === 0) {
    const log10Arg = arg.exponent + Math.log10(Math.abs(arg.mantissa));
    return normalizeBigNum(sign, Math.max(0, log10Arg), 0, safeHyper);
  }
  return normalizeBigNum(sign, arg.exponent, argLayer, safeHyper);
}

export function fromNumber(value: number): BigNum {
  if (!Number.isFinite(value) || value === 0) return ZERO;
  return normalizeBigNum(value, 0, 0, 0);
}

/** Exact base-10 logarithm of |n| as a limitless BigNum. */
export function log10BigNum(n: BigNum): BigNum {
  if (n.mantissa === 0) return ZERO;
  const hyper = getHyper(n);
  if (hyper >= 2) {
    // At tetration/pentation scale, log10(n) is indistinguishable from |n|
    return packBigNum(1, n.exponent, getLayer(n), hyper);
  }
  const layer = getLayer(n);
  if (layer === 0) {
    return fromNumber(n.exponent + Math.log10(Math.abs(n.mantissa)));
  }
  return normalizeBigNum(1, n.exponent, layer - 1, 0);
}

/** Safe JS-number log10(|n|); returns Infinity for layer >= 1 beyond double range or hyper >= 2. */
export function log10ToNumber(n: BigNum): number {
  if (n.mantissa === 0) return -Infinity;
  if (getHyper(n) >= 2) return Infinity;
  const layer = getLayer(n);
  if (layer === 0) {
    return n.exponent + Math.log10(Math.abs(n.mantissa));
  }
  if (layer === 1) {
    return n.exponent <= 308 ? Math.pow(10, n.exponent) : Infinity;
  }
  return Infinity;
}

/** Exact 10^exp as a limitless BigNum. */
export function pow10BigNum(exp: BigNum): BigNum {
  if (exp.mantissa === 0) return ONE;
  const hyper = getHyper(exp);
  if (hyper >= 2) {
    return exp.mantissa < 0
      ? ZERO
      : packBigNum(1, exp.exponent, getLayer(exp), hyper);
  }
  const layer = getLayer(exp);

  if (exp.mantissa < 0) {
    if (layer === 0 && exp.exponent < LAYER_DEMOTE_EXP) {
      const val = -Math.abs(exp.mantissa) * Math.pow(10, exp.exponent);
      return normalizeBigNum(1, val, 0, 0);
    }
    return ZERO;
  }

  if (layer === 0) {
    if (exp.exponent < LAYER_DEMOTE_EXP) {
      const val = exp.mantissa * Math.pow(10, exp.exponent);
      return normalizeBigNum(1, val, 0, 0);
    }
    return normalizeBigNum(1, exp.exponent + Math.log10(exp.mantissa), 1, 0);
  }

  return normalizeBigNum(1, exp.exponent, layer + 1, 0);
}

function cmpAbsBigNum(a: BigNum, b: BigNum): -1 | 0 | 1 {
  const az = a.mantissa === 0;
  const bz = b.mantissa === 0;
  if (az && bz) return 0;
  if (az) return -1;
  if (bz) return 1;

  const ha = getHyper(a);
  const hb = getHyper(b);
  if (ha !== hb) return ha > hb ? 1 : -1;

  const la = getLayer(a);
  const lb = getLayer(b);
  if (la !== lb) return la > lb ? 1 : -1;

  if (a.exponent !== b.exponent) {
    if (Math.abs(a.exponent - b.exponent) < 1e-12 && (ha > 0 || la > 0)) return 0;
    return a.exponent > b.exponent ? 1 : -1;
  }

  if (ha > 0 || la > 0) return 0;

  const am = Math.abs(a.mantissa);
  const bm = Math.abs(b.mantissa);
  if (Math.abs(am - bm) < 1e-12) return 0;
  return am > bm ? 1 : -1;
}

export function addBigNum(a: BigNum, b: BigNum): BigNum {
  if (a.mantissa === 0) return b;
  if (b.mantissa === 0) return a;

  const ha = getHyper(a);
  const hb = getHyper(b);
  const la = getLayer(a);
  const lb = getLayer(b);

  // At hyper-arrow or hyper-log layers, the larger magnitude completely dominates
  if (ha > 0 || hb > 0 || la > 0 || lb > 0) {
    const absCmp = cmpAbsBigNum(a, b);
    if (absCmp === 0 && a.mantissa > 0 !== b.mantissa > 0) {
      return ZERO;
    }
    return absCmp >= 0 ? a : b;
  }

  const diff = a.exponent - b.exponent;
  if (diff > 15) return a;
  if (diff < -15) return b;

  if (diff >= 0) {
    const combined = a.mantissa + b.mantissa / Math.pow(10, diff);
    return normalizeBigNum(combined, a.exponent, 0, 0);
  } else {
    const combined = a.mantissa / Math.pow(10, -diff) + b.mantissa;
    return normalizeBigNum(combined, b.exponent, 0, 0);
  }
}

export function subBigNum(a: BigNum, b: BigNum): BigNum {
  const negatedB = packBigNum(-b.mantissa, b.exponent, getLayer(b), getHyper(b));
  const result = addBigNum(a, negatedB);
  if (result.mantissa < 0) return ZERO;
  return result;
}

export function mulBigNum(a: BigNum, b: BigNum): BigNum {
  if (a.mantissa === 0 || b.mantissa === 0) return ZERO;

  const ha = getHyper(a);
  const hb = getHyper(b);
  const la = getLayer(a);
  const lb = getLayer(b);
  const sign = (a.mantissa < 0 ? -1 : 1) * (b.mantissa < 0 ? -1 : 1);

  if (ha === 0 && hb === 0 && la === 0 && lb === 0) {
    const sumExp = a.exponent + b.exponent;
    if (Math.abs(sumExp) < LAYER_PROMOTE_EXP) {
      return normalizeBigNum(a.mantissa * b.mantissa, sumExp, 0, 0);
    }
  }

  const logProd = addBigNum(log10BigNum(a), log10BigNum(b));
  const mag = pow10BigNum(logProd);
  if (mag.mantissa === 0) return ZERO;
  return sign < 0
    ? packBigNum(-Math.abs(mag.mantissa), mag.exponent, getLayer(mag), getHyper(mag))
    : mag;
}

export function powBigNum(base: BigNum, power: number | BigNum): BigNum {
  const isPowerBig = typeof power !== 'number';
  if (isPowerBig ? power.mantissa === 0 : power === 0) return ONE;
  if (base.mantissa === 0) return ZERO;
  if (!isPowerBig && power === 1) return base;

  const hb = getHyper(base);
  const lb = getLayer(base);
  const sign =
    !isPowerBig && base.mantissa < 0 && Math.abs(power % 2) === 1 ? -1 : 1;

  // Fast exact path for normal layer === 0, hyper === 0 bases and numeric powers
  if (!isPowerBig && hb === 0 && lb === 0) {
    const absM = Math.abs(base.mantissa);
    const log10Base = Math.log10(absM) + base.exponent;
    const totalLog10 = log10Base * power;
    if (Number.isNaN(totalLog10)) return ZERO;

    if (Math.abs(totalLog10) < LAYER_PROMOTE_EXP) {
      const newExp = Math.floor(totalLog10);
      const newMantissa = Math.pow(10, totalLog10 - newExp);
      return normalizeBigNum(sign * newMantissa, newExp, 0, 0);
    }
    if (totalLog10 >= LAYER_PROMOTE_EXP) {
      return normalizeBigNum(sign, totalLog10, 0, 0);
    }
    return ZERO;
  }

  // General limitless path across all layers, hyper-arrows, and BigNum exponents
  const powerBN = isPowerBig ? power : fromNumber(power);
  const totalLog = mulBigNum(log10BigNum(base), powerBN);
  const mag = pow10BigNum(totalLog);
  if (mag.mantissa === 0) return ZERO;
  return sign < 0
    ? packBigNum(-Math.abs(mag.mantissa), mag.exponent, getLayer(mag), getHyper(mag))
    : mag;
}

export function cmpBigNum(a: BigNum, b: BigNum): -1 | 0 | 1 {
  if (a.mantissa === 0 && b.mantissa === 0) return 0;
  if (a.mantissa >= 0 && b.mantissa < 0) return 1;
  if (a.mantissa < 0 && b.mantissa >= 0) return -1;
  if (a.mantissa === 0) return b.mantissa > 0 ? -1 : 1;
  if (b.mantissa === 0) return a.mantissa > 0 ? 1 : -1;

  const sign = a.mantissa > 0 ? 1 : -1;
  const absCmp = cmpAbsBigNum(a, b);
  return absCmp === 0 ? 0 : ((absCmp * sign) as -1 | 1);
}

export function gteBigNum(a: BigNum, b: BigNum): boolean {
  return cmpBigNum(a, b) >= 0;
}
