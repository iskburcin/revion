import type { Logger } from '@revion/logger';
import { extensionOf, FILE_KINDS, SNIFF_BYTES, sniffKind, type FileCategory, type FileKindId } from './file-kinds';
import type { UploadPolicy } from './policy';

/** Minimal Blob/File shape so validation works in browsers, Node and tests. */
export interface FileLike {
  readonly name: string;
  readonly type: string;
  readonly size: number;
  slice(start?: number, end?: number): { arrayBuffer(): Promise<ArrayBuffer> };
}

export type RejectionCode =
  | 'too_many_files'
  | 'file_too_large'
  | 'total_too_large'
  | 'empty_file'
  | 'extension_not_allowed'
  | 'content_not_allowed'
  | 'type_mismatch'
  | 'too_long';

export interface AcceptedFile<F extends FileLike = FileLike> {
  readonly file: F;
  readonly kind: FileKindId;
}

export interface RejectedFile<F extends FileLike = FileLike> {
  readonly file: F;
  readonly code: RejectionCode;
}

export interface ValidationResult<F extends FileLike = FileLike> {
  readonly accepted: AcceptedFile<F>[];
  readonly rejected: RejectedFile<F>[];
}

/** Port: reads a recording's duration in seconds; null when it cannot be read. */
export type DurationProbe<F extends FileLike = FileLike> = (file: F, category: FileCategory) => Promise<number | null>;

export interface ValidateOptions<F extends FileLike = FileLike> {
  /** Files already attached to the draft (count & bytes). */
  readonly existing?: { count: number; bytes: number };
  readonly logger?: Logger;
  /**
   * Checks `policy.maxDurationSeconds` (browser: media metadata). Without a probe, or
   * when the duration cannot be read, the file is accepted: the limit is guidance.
   */
  readonly probeDuration?: DurationProbe<F>;
}

/**
 * Validates candidate files against a policy. A file is accepted only when its
 * extension, declared MIME type and magic bytes all agree on an allowed kind.
 * Limits are checked before any bytes are read or stored.
 */
export async function validateFiles<F extends FileLike>(
  files: readonly F[],
  policy: UploadPolicy,
  options: ValidateOptions<F> = {},
): Promise<ValidationResult<F>> {
  const accepted: AcceptedFile<F>[] = [];
  const rejected: RejectedFile<F>[] = [];
  let count = options.existing?.count ?? 0;
  let bytes = options.existing?.bytes ?? 0;

  for (const file of files) {
    const code = await checkFile(file, policy, count, bytes, options.probeDuration);
    if (typeof code === 'string') {
      rejected.push({ file, code });
      options.logger?.warn('file rejected', { code, size: file.size, ext: extensionOf(file.name) });
      continue;
    }
    accepted.push({ file, kind: code.kind });
    count += 1;
    bytes += file.size;
  }

  options.logger?.info('files validated', {
    policy: policy.id,
    accepted: accepted.length,
    rejected: rejected.length,
  });
  return { accepted, rejected };
}

async function checkFile<F extends FileLike>(
  file: F,
  policy: UploadPolicy,
  count: number,
  bytes: number,
  probeDuration?: DurationProbe<F>,
): Promise<RejectionCode | { kind: FileKindId }> {
  if (count >= policy.maxFiles) return 'too_many_files';
  if (file.size === 0) return 'empty_file';
  if (file.size > policy.maxFileBytes) return 'file_too_large';
  if (bytes + file.size > policy.maxTotalBytes) return 'total_too_large';

  const ext = extensionOf(file.name);
  const byExtension = policy.allowedKinds.filter((id) => FILE_KINDS[id].extensions.includes(ext));
  if (byExtension.length === 0) return 'extension_not_allowed';

  const head = new Uint8Array(await file.slice(0, SNIFF_BYTES).arrayBuffer());
  const kind = sniffKind(head, policy.allowedKinds);
  if (!kind) return 'content_not_allowed';
  if (!byExtension.includes(kind)) return 'type_mismatch';

  const declared = file.type.toLowerCase();
  // An empty declared type is only accepted for kinds that list '' (DWG, HEIC).
  const mimeOk = FILE_KINDS[kind].mimeTypes.includes(declared);
  if (!mimeOk) return 'type_mismatch';

  const category = FILE_KINDS[kind].category;
  const maxSeconds = policy.maxDurationSeconds?.[category];
  if (maxSeconds !== undefined && probeDuration) {
    const seconds = await probeDuration(file, category).catch(() => null);
    // Half a second of tolerance: recorders round the length they display.
    if (seconds !== null && seconds > maxSeconds + 0.5) return 'too_long';
  }

  return { kind };
}
