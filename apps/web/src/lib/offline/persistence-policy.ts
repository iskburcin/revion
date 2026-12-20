/**
 * Decides what may be persisted in this browser.
 *
 * Threat model (docs/security/threat-model-phase-1.md): on `*.github.io` the
 * origin is shared with every other project of the account, so personal data
 * (fields flagged `pii`) is never persisted there. Non-PII answers and files
 * are persisted so a refresh/offline period does not lose the user's work.
 */
export interface PersistencePolicy {
  readonly draftsEnabled: boolean;
  readonly persistPii: boolean;
  readonly ttlDays: number;
}

export const DRAFT_TTL_DAYS = 30;
export const OPT_OUT_KEY = 'zarf:drafts-opt-out';
/** Pre-rebrand key (ADR-0019); migrated to OPT_OUT_KEY and removed. */
export const LEGACY_OPT_OUT_KEY = 'revion:drafts-opt-out';

export function resolvePersistencePolicy(
  hostname: string,
  optedOut: boolean,
): PersistencePolicy {
  const sharedOrigin = hostname.endsWith('.github.io');
  return { draftsEnabled: !optedOut, persistPii: !sharedOrigin, ttlDays: DRAFT_TTL_DAYS };
}

export function readOptOut(storage: Pick<Storage, 'getItem'> | undefined): boolean {
  try {
    return storage?.getItem(OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeOptOut(storage: Pick<Storage, 'setItem' | 'removeItem'>, optedOut: boolean) {
  try {
    if (optedOut) storage.setItem(OPT_OUT_KEY, '1');
    else storage.removeItem(OPT_OUT_KEY);
  } catch {
    // Storage may be blocked (private mode); the in-memory choice still applies.
  }
}

/** Carries a pre-rebrand opt-out over to the current key and removes the legacy key. */
export function migrateLegacyOptOut(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined): boolean {
  try {
    if (!storage) return false;
    const optedOut = storage.getItem(LEGACY_OPT_OUT_KEY) === '1';
    if (optedOut) storage.setItem(OPT_OUT_KEY, '1');
    storage.removeItem(LEGACY_OPT_OUT_KEY);
    return optedOut;
  } catch {
    return false; // storage blocked (private mode): nothing to migrate
  }
}

export function currentPolicy(): PersistencePolicy {
  if (typeof window === 'undefined') return { draftsEnabled: false, persistPii: false, ttlDays: DRAFT_TTL_DAYS };
  migrateLegacyOptOut(window.localStorage);
  return resolvePersistencePolicy(window.location.hostname, readOptOut(window.localStorage));
}
