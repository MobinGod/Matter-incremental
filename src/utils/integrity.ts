/**
 * Lightweight client-side save integrity & anti-tamper helpers.
 * Protects critical progression keys from manual localStorage editing while:
 *  - Allowing legacy unsealed saves to migrate silently on first load
 *  - Never throttling clicks (autoclickers are fully allowed)
 *  - Keeping the Admin Panel as the sole authorized cheat/override path
 */

export const SAVE_INTEGRITY_KEY = 'incremental_save_seal';

const SEAL_SALT = 'matter_ch2_seal_v1::9f3a7c2e1b4d8f06';

// Salted hash of the Admin Panel code (so the PIN isn't stored in plain text)
const ADMIN_SALT = 'adm_pin_v1::7c41b9e205';
const ADMIN_PIN_DIGEST = '7996ad3759129c03';

/** Deterministic 64-bit keyed dual-lane hash (fast, zero-dependency, browser-safe). */
function mixHash(input: string, salt: string): string {
  let h1 = 0x811c9dc5 ^ salt.length;
  let h2 = 0x01000193 ^ input.length;
  const full = `${salt}|${input}|${salt}`;
  for (let i = 0; i < full.length; i++) {
    const c = full.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i * 31) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
    h2 ^= h2 >>> 13;
  }
  // Final avalanche mix
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x7feb352d);
  h1 ^= h1 >>> 15;
  h2 ^= h2 >>> 16;
  h2 = Math.imul(h2, 0xc2b2ae35);
  h2 ^= h2 >>> 16;
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

/** Verifies the Admin Panel access code without storing it in plain text. */
export function verifyAdminCode(rawInput: string): boolean {
  const cleaned = rawInput.trim();
  if (!cleaned) return false;
  return mixHash(cleaned, ADMIN_SALT) === ADMIN_PIN_DIGEST;
}

export interface SaveSealPayload {
  v: 1;
  keys: Record<string, string>;
  sig: string;
}

function buildCanonicalDigest(keyHashes: Record<string, string>): string {
  const ordered = Object.keys(keyHashes)
    .sort()
    .map((k) => `${k}=${keyHashes[k]}`)
    .join('&');
  return mixHash(ordered, `${SEAL_SALT}::master`);
}

/** Computes and stores the signed integrity seal for all protected save keys. */
export function sealProtectedKeys(protectedKeys: ReadonlyArray<string>): void {
  try {
    const keyHashes: Record<string, string> = {};
    for (const key of protectedKeys) {
      const val = localStorage.getItem(key);
      if (val !== null) {
        keyHashes[key] = mixHash(val, `${SEAL_SALT}::${key}`);
      }
    }
    const payload: SaveSealPayload = {
      v: 1,
      keys: keyHashes,
      sig: buildCanonicalDigest(keyHashes),
    };
    localStorage.setItem(SAVE_INTEGRITY_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

/**
 * Checks all protected keys against the stored integrity seal BEFORE state hydration.
 * - If no seal exists yet (existing save from before v1.16), allows migration and returns [].
 * - If a master signature is invalid (seal itself was forged/edited), clears all tampered keys.
 * - If individual keys were edited/injected directly in DevTools, clears ONLY those keys.
 */
export function verifyAndSanitizeStorageOnBoot(
  protectedKeys: ReadonlyArray<string>
): string[] {
  try {
    const rawSeal = localStorage.getItem(SAVE_INTEGRITY_KEY);
    if (!rawSeal) {
      // Legacy save migration: allow existing progress and seal on first commit.
      return [];
    }

    let parsed: SaveSealPayload | null = null;
    try {
      parsed = JSON.parse(rawSeal) as SaveSealPayload;
    } catch {
      parsed = null;
    }

    // Seal corrupted/manually altered -> treat as tampered
    if (
      !parsed ||
      parsed.v !== 1 ||
      typeof parsed.sig !== 'string' ||
      !parsed.keys ||
      typeof parsed.keys !== 'object'
    ) {
      const removed: string[] = [];
      for (const key of protectedKeys) {
        if (localStorage.getItem(key) !== null) {
          localStorage.removeItem(key);
          removed.push(key);
        }
      }
      localStorage.removeItem(SAVE_INTEGRITY_KEY);
      return removed;
    }

    // Master signature tampered -> reject seal and reset modified keys
    const expectedMaster = buildCanonicalDigest(parsed.keys);
    if (parsed.sig !== expectedMaster) {
      const removed: string[] = [];
      for (const key of protectedKeys) {
        if (localStorage.getItem(key) !== null) {
          localStorage.removeItem(key);
          removed.push(key);
        }
      }
      localStorage.removeItem(SAVE_INTEGRITY_KEY);
      return removed;
    }

    // Verify each protected key individually (catches edits, deletions, and injected keys)
    const tampered: string[] = [];
    for (const key of protectedKeys) {
      const currentVal = localStorage.getItem(key);
      const savedHash = parsed.keys[key];

      if (currentVal === null) {
        // Key was simply not saved yet — allow.
        continue;
      }
      if (typeof savedHash !== 'string') {
        // Key was injected into localStorage after seal was written -> strip it.
        localStorage.removeItem(key);
        tampered.push(key);
        continue;
      }
      const actualHash = mixHash(currentVal, `${SEAL_SALT}::${key}`);
      if (actualHash !== savedHash) {
        localStorage.removeItem(key);
        tampered.push(key);
      }
    }

    return tampered;
  } catch {
    return [];
  }
}

/** Clamps real frame delta seconds to prevent debugger-pause or OS clock-skip exploits. */
export function clampAntiCheatDeltaSeconds(rawDeltaSeconds: number): number {
  if (!Number.isFinite(rawDeltaSeconds) || rawDeltaSeconds <= 0) return 0;
  return Math.min(2.0, rawDeltaSeconds);
}
