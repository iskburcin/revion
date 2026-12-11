import type { Logger } from '@revion/logger';
import { presignRequestSchema, uploadCompleteSchema, type PresignResponseBody } from '@revion/schemas';
import { createObjectKey, FILE_KINDS, getUploadPolicy, type FileKindId } from '@revion/storage';
import { HttpError } from '../lib/http';

export const PRESIGN_TTL_SECONDS = 300;
export const MAX_PENDING_PER_DRAFT = 20;

/** Port: S3-compatible object storage (MinIO in Türkiye). */
export interface ObjectStorage {
  presignPost(input: { bucket: string; key: string; maxBytes: number; contentType: string; expiresSeconds: number }): Promise<{ url: string; fields: Record<string, string> }>;
  head(bucket: string, key: string): Promise<{ size: number } | null>;
  get(bucket: string, key: string): Promise<Buffer>;
  put(bucket: string, key: string, body: Buffer, contentType: string): Promise<void>;
  delete(bucket: string, key: string): Promise<void>;
}

export type ScanStatus = 'awaiting_upload' | 'pending' | 'clean' | 'infected' | 'error';

export interface UploadRecord {
  readonly id: string;
  readonly draftId: string;
  readonly bucket: string;
  readonly objectKey: string;
  readonly kind: FileKindId;
  readonly declaredSize: number;
  readonly mime: string;
  readonly scanStatus: ScanStatus;
}

/** Port: upload bookkeeping (Payload `lead-files` collection). */
export interface UploadStore {
  countPendingForDraft(draftId: string): Promise<number>;
  /** Sum of `declaredSize` of the draft's unclaimed uploads (policy total, ADR-0018). */
  declaredBytesForDraft(draftId: string): Promise<number>;
  create(record: Omit<UploadRecord, 'id' | 'scanStatus'> & { policyId: string }): Promise<{ id: string }>;
  find(id: string): Promise<UploadRecord | null>;
  update(id: string, patch: Partial<Pick<UploadRecord, 'scanStatus' | 'objectKey'>> & { sizeBytes?: number; sha256?: string; scannedAt?: string }): Promise<void>;
}

export interface UploadServiceDeps {
  readonly storage: ObjectStorage;
  readonly store: UploadStore;
  readonly bucket: string;
  readonly logger: Logger;
  /** Called after a successful upload so the scan job can run. */
  readonly enqueueScan: (uploadId: string) => Promise<void>;
  readonly now?: () => Date;
}

/**
 * Direct-to-storage uploads (ADR-0004): the API only issues short-lived,
 * policy-constrained presigned POSTs; file bytes never pass through the app.
 */
export class UploadService {
  constructor(private readonly deps: UploadServiceDeps) {}

  async presign(body: unknown): Promise<PresignResponseBody> {
    const { storage, store, bucket, logger } = this.deps;
    const parsed = presignRequestSchema.safeParse(body);
    if (!parsed.success) throw new HttpError(400, 'invalid_request');
    const request = parsed.data;

    let policy;
    try {
      policy = getUploadPolicy(request.policyId);
    } catch {
      throw new HttpError(400, 'unknown_policy');
    }
    const kind = request.kind as FileKindId;
    if (!policy.allowedKinds.includes(kind)) throw new HttpError(415, 'kind_not_allowed');
    if (request.size > policy.maxFileBytes) throw new HttpError(413, 'file_too_large');
    if (!FILE_KINDS[kind].mimeTypes.includes(request.type)) throw new HttpError(415, 'type_mismatch');
    if ((await store.countPendingForDraft(request.draftId)) >= MAX_PENDING_PER_DRAFT) {
      throw new HttpError(429, 'too_many_uploads');
    }
    // 10 × 200 MB per draft (S30): the client picks draft ids, so the total is enforced here too.
    if ((await store.declaredBytesForDraft(request.draftId)) + request.size > policy.maxTotalBytes) {
      throw new HttpError(413, 'total_too_large');
    }

    const now = (this.deps.now ?? (() => new Date()))();
    const objectKey = createObjectKey('quarantine', kind, now);
    const contentType = request.type || FILE_KINDS[kind].mimeTypes[0] || 'application/octet-stream';
    const { id } = await store.create({
      draftId: request.draftId,
      bucket,
      objectKey,
      kind,
      declaredSize: request.size,
      mime: contentType,
      policyId: policy.id,
    });
    const post = await storage.presignPost({
      bucket,
      key: objectKey,
      maxBytes: request.size,
      contentType,
      expiresSeconds: PRESIGN_TTL_SECONDS,
    });
    logger.info('upload presigned', { uploadId: id, kind, size: request.size });
    return {
      uploadId: id,
      url: post.url,
      fields: post.fields,
      expiresAt: new Date(now.getTime() + PRESIGN_TTL_SECONDS * 1000).toISOString(),
    };
  }

  async complete(body: unknown): Promise<{ uploadId: string; status: ScanStatus }> {
    const { storage, store, logger } = this.deps;
    const parsed = uploadCompleteSchema.safeParse(body);
    if (!parsed.success) throw new HttpError(400, 'invalid_request');
    const record = await store.find(parsed.data.uploadId);
    if (!record) throw new HttpError(404, 'upload_not_found');
    if (record.scanStatus !== 'awaiting_upload') return { uploadId: record.id, status: record.scanStatus };

    const head = await storage.head(record.bucket, record.objectKey);
    if (!head) throw new HttpError(409, 'object_missing');
    if (head.size > record.declaredSize) {
      await storage.delete(record.bucket, record.objectKey);
      await store.update(record.id, { scanStatus: 'error', sizeBytes: head.size });
      logger.warn('upload larger than declared', { uploadId: record.id });
      throw new HttpError(413, 'size_mismatch');
    }
    await store.update(record.id, { scanStatus: 'pending', sizeBytes: head.size });
    await this.deps.enqueueScan(record.id);
    logger.info('upload completed', { uploadId: record.id });
    return { uploadId: record.id, status: 'pending' };
  }
}
