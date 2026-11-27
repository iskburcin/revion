import { createCorrelationId } from '@revion/logger';
import type { FileKindId } from './file-kinds';
import { FILE_KINDS } from './file-kinds';

export type KeyPrefix = 'quarantine' | 'clean' | 'public';

/**
 * Server-style object key: `<prefix>/<yyyy>/<mm>/<uuid>.<ext>`.
 * Never derived from the user's file name (path traversal, PII leakage).
 */
export function createObjectKey(
  prefix: KeyPrefix,
  kind: FileKindId,
  now: Date = new Date(),
  id: string = createCorrelationId(),
): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const ext = FILE_KINDS[kind].extensions[0];
  return `${prefix}/${yyyy}/${mm}/${id}.${ext}`;
}

/** Display-safe file name: strips paths/control chars and limits length. */
export function sanitizeFileName(name: string, maxLength = 120): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  // Strips C0/C1 controls, bidi overrides and zero-width chars (spoofing such as "gpj.exe") and reserved chars.
  const cleaned = base
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff<>:"|?*]/g, '')
    .trim();
  if (cleaned.length <= maxLength) return cleaned || 'file';
  const dot = cleaned.lastIndexOf('.');
  const ext = dot > 0 ? cleaned.slice(dot) : '';
  return cleaned.slice(0, maxLength - ext.length) + ext;
}
