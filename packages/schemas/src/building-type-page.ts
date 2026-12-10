import { z } from 'zod';
import { doorIdSchema } from './door';
import { localizedStringSchema } from './i18n';
import { KNOWN_BUILDING_TYPES } from './taxonomy';

/**
 * Building-type pages (brief v3 §6, ADR-0014). Every known structural system has one
 * page with the same pattern: where the problem appears → solution direction →
 * watch-outs → when measurement is needed → CTA to the pre-analysis form.
 * Copy comes from the brief only: no thicknesses, dB values or experience claims (S43).
 */

/** The six systems that get a page ("unknown" has a hint instead). */
export type KnownBuildingType = (typeof KNOWN_BUILDING_TYPES)[number];
export const knownBuildingTypeSchema = z.enum(
  KNOWN_BUILDING_TYPES as unknown as [KnownBuildingType, ...KnownBuildingType[]],
);

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case');

/** An illustrative diagram. The page always labels it "örnek şema" (brief §1). */
export const exampleDiagramSchema = z.object({
  /** Public path or CMS media URL. */
  src: z.string().min(1),
  alt: localizedStringSchema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type ExampleDiagram = z.infer<typeof exampleDiagramSchema>;

export const buildingTypePageSchema = z.object({
  id: knownBuildingTypeSchema,
  /** URL segment under /yapi-tipleri/ (ADR-0014). */
  slug: slugSchema,
  order: z.number().int().nonnegative(),
  icon: z.string().min(1),
  /** Page H1, written as a search phrase (brief §10), e.g. "Hafif çelik yapılarda ses yalıtımı". */
  title: localizedStringSchema,
  /** Typical forms of this system, from the brief heading (e.g. "kolon-kiriş, tünel kalıp"). */
  examples: localizedStringSchema.optional(),
  /** "Bu yapıda sorun nerede çıkar?" */
  problem: localizedStringSchema,
  /** "Çözüm yönü": one item per measure. */
  solutionDirection: z.array(localizedStringSchema).min(1),
  /** "Dikkat edilecekler". May be empty while the brief has no text (TODO(client)). */
  watchOuts: z.array(localizedStringSchema).default([]),
  /** Type-specific addition to the shared "when is measurement needed" text. */
  measurementNote: localizedStringSchema.optional(),
  /** Short forms for the building-type matrix (brief §5.3, a summary of §6). */
  summary: z.object({ problem: localizedStringSchema, approach: localizedStringSchema }),
  /** Doors (customer types) this system usually comes up in; shown as links. */
  relatedDoors: z.array(doorIdSchema).min(1),
  diagram: exampleDiagramSchema.optional(),
  seo: z.object({ title: localizedStringSchema, description: localizedStringSchema }),
});
export type BuildingTypePage = z.infer<typeof buildingTypePageSchema>;
export type BuildingTypePageInput = z.input<typeof buildingTypePageSchema>;
