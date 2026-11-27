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
export const OPT_OUT_KEY = 'revion:drafts-opt-out';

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

export function currentPolicy(): PersistencePolicy {
  if (typeof window === 'undefined') return { draftsEnabled: false, persistPii: false, ttlDays: DRAFT_TTL_DAYS };
  return resolvePersistencePolicy(window.location.hostname, readOptOut(window.localStorage));
}
