import { z } from 'zod';
import { localizedStringSchema } from './i18n';

/**
 * The service area (brand doc §1), ADR-0027: one page with the real scope at each distance
 * instead of a copied page per city.
 */
export const SERVICE_LEVELS = ['base', 'region', 'national'] as const;
export type ServiceLevel = (typeof SERVICE_LEVELS)[number];

export const serviceAreaSchema = z.object({
  levels: z
    .array(z.object({ id: z.enum(SERVICE_LEVELS), title: localizedStringSchema, scope: localizedStringSchema, body: localizedStringSchema }))
    .refine((levels) => levels.map((l) => l.id).join() === SERVICE_LEVELS.join(), 'base, region, national, in order'),
  /** Provinces with on-site survey and installation, the home province first. */
  provinces: z.array(z.string().min(1)).min(1),
  remote: z.array(localizedStringSchema).min(2).max(6),
  onSite: z.array(localizedStringSchema).min(2).max(6),
  /** What to have ready before the survey. */
  prepare: z.array(z.object({ title: localizedStringSchema, body: localizedStringSchema })).min(3).max(6),
});
export type ServiceArea = z.infer<typeof serviceAreaSchema>;
