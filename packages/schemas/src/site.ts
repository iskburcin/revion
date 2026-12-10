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

export const siteConfigSchema = z.object({
  name: z.string().min(1),
  legalName: z.string().min(1),
  slogan: localizedStringSchema,
  /** Line under the slogan on the lobby. */
  heroSubtitle: localizedStringSchema,
  /** Small print at the bottom of the lobby (no 'zero noise' promise). */
  disclaimer: localizedStringSchema,
  /** Meta description / footer blurb. */
  description: localizedStringSchema,
  contact: z.object({
    phone: z.string().min(1),
    whatsapp: z.string().regex(/^\d{10,15}$/, 'digits only, with country code'),
    /** Optional until the client provides one: the site hides the e-mail line when absent. */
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
