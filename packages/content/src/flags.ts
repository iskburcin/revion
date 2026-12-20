import type { ContentFlagsInput } from '@zarf/schemas';

/**
 * Content flags (brand doc §3, §6; plan Ç1–Ç3; ADR-0021). Phase 2: the "Site settings"
 * global in the CMS (tab "Bayraklar") holds the live values; this is the default and the seed.
 *
 * - `payments.*` stay off until the virtual-POS contract (PayTR / Paynkolay) confirms
 *   badges and installment terms (Z-S4).
 * - `trust.turkakPartner` stays null until the owner names a lab and its accreditation
 *   scope has been verified (Z-S6). While null, no accreditation body is named anywhere.
 */
export const contentFlags = {
  payments: { badgesEnabled: false, installmentsEnabled: false },
  trust: { turkakPartner: null },
} satisfies ContentFlagsInput;
