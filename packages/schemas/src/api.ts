import { z } from 'zod';
import { createReference } from './reference';
import { leadSubmissionSchema } from './lead';

/**
 * Public API contracts between the website and the CMS/API (phase 2).
 * Both sides import these, so request/response shapes cannot drift (DRY).
 */

const FILE_KIND_RE = /^[a-z0-9]{2,10}$/;

export const presignRequestSchema = z.object({
  policyId: z.string().min(1).max(40),
  kind: z.string().regex(FILE_KIND_RE),
  size: z.number().int().positive(),
  type: z.string().max(100),
  /**
   * Random per-session id (= the lead's clientFormId). Uploads can only be
   * claimed by a lead submitted with the same id (prevents file hijacking).
   */
  draftId: z.uuid(),
});
export type PresignRequestBody = z.infer<typeof presignRequestSchema>;

export const presignResponseSchema = z.object({
  uploadId: z.string().min(1),
  url: z.url(),
  fields: z.record(z.string(), z.string()),
  expiresAt: z.iso.datetime(),
});
export type PresignResponseBody = z.infer<typeof presignResponseSchema>;

export const uploadCompleteSchema = z.object({ uploadId: z.string().min(1).max(100) });

export const leadIntakeRequestSchema = z.object({
  submission: leadSubmissionSchema,
  /** Idempotency key: the same draft can never create two leads (double click, retry). */
  clientFormId: z.uuid(),
});
export type LeadIntakeRequest = z.infer<typeof leadIntakeRequestSchema>;

export const leadIntakeResponseSchema = z.object({
  reference: z.string().regex(/^ZA-\d{6}-[A-Z2-9]{4}$/),
  status: z.literal('received'),
});
export type LeadIntakeResponse = z.infer<typeof leadIntakeResponseSchema>;

/** Human-friendly lead reference, e.g. ZA-261127-7K3M (no ambiguous 0/O/1/I). */
export function createLeadReference(now?: Date, random?: () => number): string {
  return createReference('ZA', now, random);
}

/** Staff roles (single source; the CMS access rules import these). */
export const STAFF_ROLES = ['owner', 'editor', 'sales', 'field'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Owner invites a staff member (no password: the invitee sets it via the invite link). */
export const inviteUserSchema = z.object({
  email: z.email().max(254),
  displayName: z.string().trim().max(120).optional(),
  roles: z.array(z.enum(STAFF_ROLES)).min(1).max(STAFF_ROLES.length),
});
export type InviteUserRequest = z.infer<typeof inviteUserSchema>;
