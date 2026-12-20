import { z } from 'zod';
import { localizedStringSchema } from './i18n';

/**
 * Owner-switched content flags (brand doc §3, §6; plan Ç1–Ç3; ADR-0021).
 * Everything starts off: payment badges and installment wording appear only after the
 * virtual-POS contract confirms them, and an accredited lab is named only once the lab
 * and its accreditation scope have been verified.
 */

const isoDate = z.iso.date();

/**
 * A verified accredited measurement partner. ZARF itself is not accredited: the site may
 * name the partner for this scope only, never as ZARF's own accreditation.
 */
export const accreditedPartnerSchema = z.object({
  /** Laboratory name as on its accreditation certificate. */
  name: z.string().min(1),
  /** Accreditation number (e.g. AB-0000-T). */
  accreditationNumber: z.string().min(1),
  /** Measurement scope the accreditation covers (shown next to the name). */
  scope: localizedStringSchema,
  /** Date the owner checked the certificate and scope. */
  verifiedAt: isoDate,
  /** Public certificate or lab page, https only. */
  url: z.url({ protocol: /^https$/ }).optional(),
});
export type AccreditedPartner = z.infer<typeof accreditedPartnerSchema>;

export const contentFlagsSchema = z.object({
  payments: z
    .object({
      /** SSL / card-brand badges in the footer (Ç2). Off until the provider approves. */
      badgesEnabled: z.boolean().default(false),
      /** Installment wording ("taksit") anywhere on the site (Ç3). Off until the contract says so. */
      installmentsEnabled: z.boolean().default(false),
    })
    .default({ badgesEnabled: false, installmentsEnabled: false }),
  trust: z
    .object({
      /** Verified accredited (TÜRKAK) partner lab, or null: then no accreditation body is named. */
      turkakPartner: accreditedPartnerSchema.nullable().default(null),
    })
    .default({ turkakPartner: null }),
});
export type ContentFlags = z.infer<typeof contentFlagsSchema>;
export type ContentFlagsInput = z.input<typeof contentFlagsSchema>;

/** Every flag off: the safe value when the CMS or content is unavailable. */
export const DEFAULT_CONTENT_FLAGS: ContentFlags = contentFlagsSchema.parse({});

/** Small read-only accessor so pages ask a question instead of digging into the shape. */
export interface ContentFlagReader {
  readonly paymentBadges: boolean;
  readonly installments: boolean;
  readonly accreditedPartner: AccreditedPartner | null;
}

export function readContentFlags(flags: ContentFlags | null | undefined): ContentFlagReader {
  const value = flags ?? DEFAULT_CONTENT_FLAGS;
  return {
    paymentBadges: value.payments.badgesEnabled,
    installments: value.payments.installmentsEnabled,
    accreditedPartner: value.trust.turkakPartner,
  };
}
