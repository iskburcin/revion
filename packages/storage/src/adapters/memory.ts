import type { StorageProvider, StoredObjectMeta } from '../provider';

/** In-memory StorageProvider for tests and as a fallback when IndexedDB is unavailable. */
export class InMemoryStorageProvider implements StorageProvider {
  private readonly objects = new Map<string, { meta: StoredObjectMeta; data: Blob }>();

  constructor(private readonly now: () => Date = () => new Date()) {}

  async put(meta: Omit<StoredObjectMeta, 'createdAt'>, data: Blob): Promise<StoredObjectMeta> {
    const full: StoredObjectMeta = { ...meta, createdAt: this.now().toISOString() };
    this.objects.set(meta.key, { meta: full, data });
    return full;
  }

  async get(key: string) {
    return this.objects.get(key) ?? null;
  }

  async list(owner: string): Promise<StoredObjectMeta[]> {
    return [...this.objects.values()].filter((o) => o.meta.owner === owner).map((o) => o.meta);
  }

  async delete(key: string): Promise<void> {
    this.objects.delete(key);
  }

  async deleteByOwner(owner: string): Promise<number> {
    let removed = 0;
    for (const [key, object] of this.objects) {
      if (object.meta.owner === owner) {
        this.objects.delete(key);
        removed += 1;
      }
    }
    return removed;
  }
}
