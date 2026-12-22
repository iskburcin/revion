import { z } from 'zod';
import { doorIdSchema, termRefSchema } from './door';
import { localizedStringSchema } from './i18n';

/**
 * Technical section drawings (brief §6.4, brand doc §5.4; ADR-0025). The web app owns the
 * SVG, content owns every word: the alt text and the numbered legend. A drawing carries no
 * text besides the numbers, so it stays translatable and readable on phones.
 */

/** The eight systems of `/teknik-sistemler`, in page order. */
export const SYSTEM_IDS = [
  'mass-spring-mass',
  'decoupled-frame',
  'wool-barrier',
  'floating-floor',
  'spring-base',
  'pipe-hangers',
  'enclosure-silencer',
  'flanking-paths',
] as const;
export type SystemId = (typeof SYSTEM_IDS)[number];

/** Every drawing: the eight systems plus the ones that belong to a single service page. */
export const DRAWING_IDS = [...SYSTEM_IDS, 'resilient-ceiling', 'box-in-box', 'room-reflections'] as const;
export type DrawingId = (typeof DRAWING_IDS)[number];

export const drawingSchema = z.object({
  id: z.enum(DRAWING_IDS),
  /** Text alternative: what the section shows, in one sentence. */
  alt: localizedStringSchema,
  /** Numbered legend; the length must match the drawing's callouts (unit-tested in the web app). */
  parts: z.array(localizedStringSchema).min(3).max(6),
});
export type Drawing = z.infer<typeof drawingSchema>;

export const technicalSystemSchema = z
  .object({
    id: z.enum(SYSTEM_IDS),
    /** Anchor on `/teknik-sistemler`. */
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case'),
    title: localizedStringSchema,
    /** Which problem it is used for. */
    purpose: localizedStringSchema,
    /** How it works. */
    principle: localizedStringSchema,
    /** What decides on site whether it works. */
    watchOuts: z.array(localizedStringSchema).min(2).max(4),
    /** Where the system reaches its limit (brand doc §3 "Materials"). */
    limit: localizedStringSchema,
    drawing: drawingSchema,
    doors: z.array(doorIdSchema).min(1),
    terms: z.array(termRefSchema).max(3).default([]),
  })
  .refine((s) => s.drawing.id === s.id, { path: ['drawing', 'id'], message: 'a system uses its own drawing' });
export type TechnicalSystem = z.infer<typeof technicalSystemSchema>;
export type TechnicalSystemInput = z.input<typeof technicalSystemSchema>;
