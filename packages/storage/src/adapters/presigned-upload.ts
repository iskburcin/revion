import type { Logger } from '@revion/logger';
import type { FileKindId } from '../file-kinds';
import { StorageError } from '../provider';

/**
 * Phase-2 client for direct-to-object-storage uploads (MinIO/S3 in Turkey).
 *
 * Flow: browser → API `POST /uploads/presign` (server checks policy, picks a
 * `quarantine/...` key, returns a short-lived presigned POST) → browser POSTs the
 * file straight to storage → API `POST /uploads/complete` → worker scans
 * (magic bytes + ClamAV + EXIF strip) → moves to the private clean bucket.
 *
 * The app server never proxies file bytes, so uploads scale independently.
 */
export interface PresignRequest {
  readonly policyId: string;
  readonly kind: FileKindId;
  readonly size: number;
  readonly type: string;
  readonly draftId: string;
}

export interface PresignedPost {
  readonly uploadId: string;
  readonly url: string;
  readonly fields: Readonly<Record<string, string>>;
  readonly expiresAt: string;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface PresignedUploadClientOptions {
  readonly apiBaseUrl: string;
  /** Origins the browser may POST files to (e.g. https://files.revion.com.tr). */
  readonly allowedUploadOrigins: readonly string[];
  readonly fetch?: FetchLike;
  readonly logger?: Logger;
}

export class PresignedUploadClient {
  private readonly fetchImpl: FetchLike;

  constructor(private readonly options: PresignedUploadClientOptions) {
    this.fetchImpl = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  }

  async upload(file: Blob, request: PresignRequest): Promise<{ uploadId: string }> {
    const presigned = await this.presign(request);
    const form = new FormData();
    for (const [key, value] of Object.entries(presigned.fields)) form.append(key, value);
    // Never send the user's original file name to storage.
    form.append('file', file, 'upload');

    const response = await this.fetchImpl(presigned.url, { method: 'POST', body: form });
    if (!response.ok) {
      this.options.logger?.error('direct upload failed', { status: response.status });
      throw new StorageError('Upload failed', 'upload_failed');
    }
    await this.post('/uploads/complete', { uploadId: presigned.uploadId });
    this.options.logger?.info('file uploaded', { uploadId: presigned.uploadId, kind: request.kind });
    return { uploadId: presigned.uploadId };
  }

  private async presign(request: PresignRequest): Promise<PresignedPost> {
    const body = await this.post('/uploads/presign', request);
    return this.parsePresigned(body);
  }

  /** Validates the API response and pins the upload target to allow-listed origins. */
  private parsePresigned(body: unknown): PresignedPost {
    const value = body as Partial<PresignedPost> | null;
    const fieldsOk =
      typeof value?.fields === 'object' &&
      value.fields !== null &&
      Object.values(value.fields).every((v) => typeof v === 'string');
    if (!value || typeof value.uploadId !== 'string' || typeof value.url !== 'string' || !fieldsOk) {
      throw new StorageError('Invalid presign response', 'upload_failed');
    }
    let origin: string;
    try {
      origin = new URL(value.url).origin;
    } catch {
      throw new StorageError('Invalid upload URL', 'upload_failed');
    }
    if (!this.options.allowedUploadOrigins.includes(origin)) {
      this.options.logger?.error('upload origin not allowed', { origin });
      throw new StorageError('Upload origin not allowed', 'upload_failed');
    }
    return value as PresignedPost;
  }

  private async post(path: string, body: unknown): Promise<unknown> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.options.apiBaseUrl}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // Public API: no cookies (also removes the CSRF surface).
        credentials: 'omit',
        body: JSON.stringify(body),
      });
    } catch (cause) {
      throw new StorageError('Storage API unreachable', 'unavailable', { cause });
    }
    if (!response.ok) {
      this.options.logger?.warn('storage api error', { path, status: response.status });
      throw new StorageError(`Storage API error ${response.status}`, 'upload_failed');
    }
    return response.json();
  }
}
