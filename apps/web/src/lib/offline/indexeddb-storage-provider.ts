import type { IDBPDatabase } from 'idb';
import { StorageError, type StorageProvider, type StoredObjectMeta } from '@revion/storage';
import { createAppLogger } from '../logger';
import type { RevionDB } from './db';

const log = createAppLogger('offline/files');

/**
 * Phase-1 StorageProvider: keeps selected files as Blobs in IndexedDB so a
 * page refresh or going offline does not lose them. Phase 2 uploads them via
 * PresignedUploadClient and deletes the local copies after success.
 */
export class IndexedDbStorageProvider implements StorageProvider {
  constructor(
    private readonly db: () => Promise<IDBPDatabase<RevionDB>>,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async put(meta: Omit<StoredObjectMeta, 'createdAt'>, data: Blob): Promise<StoredObjectMeta> {
    const full: StoredObjectMeta = { ...meta, createdAt: this.now().toISOString() };
    try {
      await (await this.db()).put('draftFiles', { ...full, blob: data });
      log.debug('file stored locally', { kind: meta.kind, size: meta.size });
      return full;
    } catch (cause) {
      const quota = cause instanceof DOMException && cause.name === 'QuotaExceededError';
      log.warn('local file store failed', { quota });
      throw new StorageError('Could not store file locally', quota ? 'quota_exceeded' : 'unavailable', { cause });
    }
  }

  async get(key: string) {
    const record = await (await this.db()).get('draftFiles', key);
    if (!record) return null;
    const { blob, ...meta } = record;
    return { meta, data: blob };
  }

  async list(owner: string): Promise<StoredObjectMeta[]> {
    const records = await (await this.db()).getAllFromIndex('draftFiles', 'byOwner', owner);
    return records
      .map(({ blob: _blob, ...meta }) => meta)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async delete(key: string): Promise<void> {
    await (await this.db()).delete('draftFiles', key);
  }

  async deleteByOwner(owner: string): Promise<number> {
    const db = await this.db();
    const keys = await db.getAllKeysFromIndex('draftFiles', 'byOwner', owner);
    await Promise.all(keys.map((key) => db.delete('draftFiles', key)));
    return keys.length;
  }
}
