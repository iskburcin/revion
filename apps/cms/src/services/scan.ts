import { createHash } from 'node:crypto';
import type { Logger } from '@revion/logger';
import { FILE_KINDS, SNIFF_BYTES, sniffKind } from '@revion/storage';
import type { VirusScanner } from '../lib/clamav';
import type { ObjectStorage, ScanStatus, UploadStore } from './uploads';

/** Re-encodes an image to drop EXIF/GPS metadata (sharp in production). */
export type ImageSanitizer = (input: Buffer, kind: 'jpeg' | 'png' | 'webp') => Promise<Buffer>;

export interface ScanServiceDeps {
  readonly storage: ObjectStorage;
  readonly store: UploadStore;
  readonly scanner: VirusScanner;
  readonly sanitizeImage: ImageSanitizer;
  readonly logger: Logger;
  readonly now?: () => Date;
}

const SANITIZABLE = new Set(['jpeg', 'png', 'webp']);

/**
 * quarantine → (magic bytes) → (ClamAV) → (metadata strip) → clean.
 * Fails closed: anything unexpected deletes the object and marks the record.
 */
export class ScanService {
  constructor(private readonly deps: ScanServiceDeps) {}

  async process(uploadId: string): Promise<ScanStatus> {
    const { storage, store, scanner, logger } = this.deps;
    const record = await store.find(uploadId);
    if (!record || record.scanStatus !== 'pending') return record?.scanStatus ?? 'error';

    const reject = async (status: 'infected' | 'error', reason: string) => {
      await storage.delete(record.bucket, record.objectKey).catch(() => undefined);
      await store.update(record.id, { scanStatus: status, scannedAt: this.now() });
      logger.warn('upload rejected', { uploadId, reason });
      return status;
    };

    let data: Buffer;
    try {
      data = await storage.get(record.bucket, record.objectKey);
    } catch (err) {
      logger.error('quarantine read failed', { uploadId, err });
      return reject('error', 'read_failed');
    }

    if (sniffKind(new Uint8Array(data.subarray(0, SNIFF_BYTES)), [record.kind]) !== record.kind) {
      return reject('infected', 'magic_bytes_mismatch');
    }

    const verdict = await scanner.scan(data);
    if (!verdict.clean) return reject(verdict.reason, verdict.reason === 'infected' ? 'virus_found' : 'scanner_error');

    let clean = data;
    if (SANITIZABLE.has(record.kind)) {
      try {
        clean = await this.deps.sanitizeImage(data, record.kind as 'jpeg' | 'png' | 'webp');
      } catch (err) {
        logger.error('image sanitize failed', { uploadId, err });
        return reject('error', 'sanitize_failed');
      }
    }

    const cleanKey = record.objectKey.replace(/^quarantine\//, 'clean/');
    await storage.put(record.bucket, cleanKey, clean, FILE_KINDS[record.kind].mimeTypes[0] ?? 'application/octet-stream');
    await storage.delete(record.bucket, record.objectKey);
    await store.update(record.id, {
      scanStatus: 'clean',
      objectKey: cleanKey,
      sizeBytes: clean.length,
      sha256: createHash('sha256').update(clean).digest('hex'),
      scannedAt: this.now(),
    });
    logger.info('upload clean', { uploadId, kind: record.kind });
    return 'clean';
  }

  private now() {
    return (this.deps.now ?? (() => new Date()))().toISOString();
  }
}
