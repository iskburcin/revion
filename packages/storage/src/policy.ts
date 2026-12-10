import type { FileKindId } from './file-kinds';

const MB = 1024 * 1024;

/**
 * Upload limits per form/door. Limits follow docs/architecture/data-model.md
 * (browser side: 10 files, 50 MB per file, 150 MB per draft).
 * Phase 2 enforces the same policy server-side when issuing presigned URLs.
 */
export interface UploadPolicy {
  readonly id: string;
  readonly allowedKinds: readonly FileKindId[];
  readonly maxFiles: number;
  readonly maxFileBytes: number;
  readonly maxTotalBytes: number;
}

const IMAGES: readonly FileKindId[] = ['jpeg', 'png', 'webp', 'heic'];
const MEDIA: readonly FileKindId[] = ['mp4', 'mov', 'm4a', 'mp3', 'wav'];

export const UPLOAD_POLICIES = {
  /** Homeowners: photos, short videos and sound recordings of the noise. */
  homeowners: {
    id: 'homeowners',
    allowedKinds: [...IMAGES, ...MEDIA],
    maxFiles: 10,
    maxFileBytes: 50 * MB,
    maxTotalBytes: 150 * MB,
  },
  /** Mechanical & industrial: photos/videos/recordings of the machine, measurement PDFs. */
  mechanical: {
    id: 'mechanical',
    allowedKinds: [...IMAGES, 'pdf', ...MEDIA],
    maxFiles: 10,
    maxFileBytes: 50 * MB,
    maxTotalBytes: 150 * MB,
  },
  /** Contractors/architects: plus project PDFs and DWG drawings. */
  projects: {
    id: 'projects',
    allowedKinds: [...IMAGES, 'pdf', 'dwg', 'mp4', 'mov'],
    maxFiles: 10,
    maxFileBytes: 50 * MB,
    maxTotalBytes: 150 * MB,
  },
  /** Studio & cinema: measurement reports, drawings, recordings. */
  engineering: {
    id: 'engineering',
    allowedKinds: [...IMAGES, 'pdf', 'dwg', ...MEDIA],
    maxFiles: 10,
    maxFileBytes: 50 * MB,
    maxTotalBytes: 150 * MB,
  },
  /** Commercial & large venues: photos, plans (PDF/DWG), videos and recordings. */
  commercial: {
    id: 'commercial',
    allowedKinds: [...IMAGES, 'pdf', 'dwg', ...MEDIA],
    maxFiles: 10,
    maxFileBytes: 50 * MB,
    maxTotalBytes: 150 * MB,
  },
} as const satisfies Record<string, UploadPolicy>;

export type UploadPolicyId = keyof typeof UPLOAD_POLICIES;

export function getUploadPolicy(id: string): UploadPolicy {
  const policy = (UPLOAD_POLICIES as Record<string, UploadPolicy>)[id];
  if (!policy) throw new Error(`Unknown upload policy "${id}"`);
  return policy;
}

/** `accept` attribute for <input type="file"> derived from a policy (DRY). */
export function acceptAttribute(
  policy: UploadPolicy,
  kinds: Record<FileKindId, { extensions: readonly string[] }>,
): string {
  return policy.allowedKinds
    .flatMap((id) => kinds[id].extensions.map((ext) => `.${ext}`))
    .join(',');
}
