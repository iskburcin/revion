import { createAppLogger } from '../logger';

/**
 * Pre-rebrand browser storage (ADR-0019). Before the ZARF Akustik rename the site
 * stored drafts in the IndexedDB database `revion` and the opt-out under a
 * `revion:` key. The new database `zarf` starts empty; the old one is deleted so no
 * stale form data stays behind (KVKK data minimisation). The opt-out key is migrated
 * in persistence-policy (`migrateLegacyOptOut`) so it applies from the first render.
 */
export const LEGACY_DB_NAME = 'revion';

const log = createAppLogger('legacy-cleanup');

/** Deletes the legacy IndexedDB database. Never throws; resolves whether or not it existed. */
export function deleteLegacyDatabase(factory: IDBFactory | undefined): Promise<void> {
  if (!factory) return Promise.resolve();
  return new Promise((resolve) => {
    try {
      const request = factory.deleteDatabase(LEGACY_DB_NAME);
      request.onsuccess = () => resolve();
      request.onerror = () => {
        log.warn('legacy db delete failed');
        resolve();
      };
      // Another open tab still holds the old database: it is deleted once that tab closes.
      request.onblocked = () => {
        log.info('legacy db delete blocked');
        resolve();
      };
    } catch {
      resolve();
    }
  });
}
