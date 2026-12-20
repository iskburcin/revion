import { z } from 'zod';
import { faqItemSchema } from './door';
import { localizedStringSchema } from './i18n';

export const SOCIAL_PLATFORMS = [
  'instagram',
  'linkedin',
  'youtube',
  'facebook',
  'x',
  'tiktok',
  'whatsapp',
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const socialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  url: z.url({ protocol: /^https$/ }),
  handle: z.string().min(1),
});
export type SocialLink = z.infer<typeof socialLinkSchema>;

/**
 * Where the slogan may appear (brand doc §1: brand communication only, never in
 * technical content as a performance claim). Owner question Z-S10 decides the final set.
 */
export const SLOGAN_PLACEMENTS = ['hero', 'footer', 'social', 'about'] as const;
export type SloganPlacement = (typeof SLOGAN_PLACEMENTS)[number];

/**
 * Turkish tax number (VKN): exactly 10 digits. The site settings are public, so an 11-digit
 * TCKN (a natural person's national ID, personal data under KVKK) is rejected on purpose
 * (security review, ADR-0021). A sole proprietorship shows tax office + MERSIS instead.
 */
export const taxNumberSchema = z.string().regex(/^\d{10}$/, 'VKN: exactly 10 digits (TCKN is not accepted)');

/** Bare host name, e.g. `www.zarfakustik.com` (no scheme, no path). */
const domainSchema = z
  .string()
  .regex(/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/, 'host name, e.g. www.example.com');

/** Company identity for the corporate page, legal texts and payment-provider checks (brand doc §1, §6). */
export const companySchema = z.object({
  /** Tax office (vergi dairesi). */
  taxOffice: z.string().min(1),
  /** Optional until the owner provides it (Z-S1); legal pages show a TODO until then. */
  taxNumber: taxNumberSchema.optional(),
  /** Own domain; optional until it is live (Z8). The site keeps the GitHub Pages address until then. */
  domain: domainSchema.optional(),
});
export type Company = z.infer<typeof companySchema>;

export const siteConfigSchema = z.object({
  name: z.string().min(1),
  legalName: z.string().min(1),
  /** "Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama" (brand doc §1). */
  activity: localizedStringSchema,
  /** Short form of the activity line ("Mekanik ve Yapı Akustiği Sistemleri"). */
  activityShort: localizedStringSchema,
  company: companySchema,
  slogan: localizedStringSchema,
  /** Surfaces that may show the slogan; anything else must not render it. */
  sloganPlacements: z.array(z.enum(SLOGAN_PLACEMENTS)).default(['hero', 'footer']),
  /** Line under the slogan on the lobby. */
  heroSubtitle: localizedStringSchema,
  /** Small print at the bottom of the lobby (no 'zero noise' promise). */
  disclaimer: localizedStringSchema,
  /** Meta description / footer blurb. */
  description: localizedStringSchema,
  contact: z.object({
    phone: z.string().min(1),
    whatsapp: z.string().regex(/^\d{10,15}$/, 'digits only, with country code'),
    /**
     * Optional until the domain e-mail exists (info@zarfakustik.com, Z8): the site hides
     * the e-mail line when absent.
     */
    email: z.email().optional(),
    address: localizedStringSchema,
    workingHours: localizedStringSchema,
  }),
  location: z.object({
    /** Optional: without an exact pin, directions use `mapsQuery`. */
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    /** Search query used for the Google Maps embed and directions link. */
    mapsQuery: z.string().min(1),
  }),
  social: z.array(socialLinkSchema),
  /** General questions shown on the lobby. */
  faqs: z.array(faqItemSchema).default([]),
});
export type SiteConfig = z.infer<typeof siteConfigSchema>;

/** True when `placement` may show the slogan (brand doc §1). */
export function sloganAllowed(site: Pick<SiteConfig, 'sloganPlacements'>, placement: SloganPlacement): boolean {
  return site.sloganPlacements.includes(placement);
}
