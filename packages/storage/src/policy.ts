import type { FileCategory, FileKindId } from './file-kinds';

const MB = 1024 * 1024;

/**
 * Upload limits per form/door. Client default S30 (2026-12-11, ADR-0018): at most
 * 10 files, 200 MB per file, video ≤ 2 min, audio ≤ 60 s.
 * Phase 2 enforces the count/size policy server-side when issuing presigned URLs.
 */
export interface UploadPolicy {
  readonly id: string;
  readonly allowedKinds: readonly FileKindId[];
  readonly maxFiles: number;
  readonly maxFileBytes: number;
  readonly maxTotalBytes: number;
  /** Longest accepted recording per category, in seconds (checked when the duration can be read). */
  readonly maxDurationSeconds?: Partial<Record<FileCategory, number>>;
}

const IMAGES: readonly FileKindId[] = ['jpeg', 'png', 'webp', 'heic'];
const MEDIA: readonly FileKindId[] = ['mp4', 'mov', 'm4a', 'mp3', 'wav'];

/** S30 limits shared by every door (DRY). */
const LIMITS = {
  maxFiles: 10,
  maxFileBytes: 200 * MB,
  maxTotalBytes: 10 * 200 * MB,
  maxDurationSeconds: { video: 120, audio: 60 },
} as const;

export const UPLOAD_POLICIES = {
  /** Homeowners: photos, short videos and sound recordings of the noise. */
  homeowners: {
    id: 'homeowners',
    allowedKinds: [...IMAGES, ...MEDIA],
    ...LIMITS,
  },
  /** Mechanical & industrial: photos/videos/recordings of the machine, measurement PDFs. */
  mechanical: {
    id: 'mechanical',
    allowedKinds: [...IMAGES, 'pdf', ...MEDIA],
    ...LIMITS,
  },
  /** Contractors/architects: plus project PDFs and DWG drawings. */
  projects: {
    id: 'projects',
    allowedKinds: [...IMAGES, 'pdf', 'dwg', 'mp4', 'mov'],
    ...LIMITS,
  },
  /** Studio & cinema: measurement reports, drawings, recordings. */
  engineering: {
    id: 'engineering',
    allowedKinds: [...IMAGES, 'pdf', 'dwg', ...MEDIA],
    ...LIMITS,
  },
  /** Commercial & large venues: photos, plans (PDF/DWG), videos and recordings. */
  commercial: {
    id: 'commercial',
    allowedKinds: [...IMAGES, 'pdf', 'dwg', ...MEDIA],
    ...LIMITS,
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
