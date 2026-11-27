/**
 * StorageProvider port. Business code depends on this interface only (DIP):
 * - phase 1: IndexedDB adapter in apps/web (drafts survive refresh/offline)
 * - tests:   InMemoryStorageProvider
 * - phase 2: S3/MinIO via presigned URLs (PresignedUploadClient) on Turkish infrastructure
 */
export interface StoredObjectMeta {
  readonly key: string;
  readonly name: string;
  readonly type: string;
  readonly size: number;
  readonly kind: string;
  readonly createdAt: string;
  /** Free-form grouping (e.g. the draft/form id the file belongs to). */
  readonly owner: string;
}

export interface StorageProvider {
  put(meta: Omit<StoredObjectMeta, 'createdAt'>, data: Blob): Promise<StoredObjectMeta>;
  get(key: string): Promise<{ meta: StoredObjectMeta; data: Blob } | null>;
  list(owner: string): Promise<StoredObjectMeta[]>;
  delete(key: string): Promise<void>;
  deleteByOwner(owner: string): Promise<number>;
}

export class StorageError extends Error {
  constructor(
    message: string,
    readonly code: 'not_found' | 'quota_exceeded' | 'upload_failed' | 'unavailable',
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = 'StorageError';
  }
}
