import { z } from 'zod';
import { localizedStringSchema } from './i18n';
import { NOISE_TYPES } from './taxonomy';
import { drawingSchema, SYSTEM_IDS } from './technical-system';

/**
 * What only one service page tells (ADR-0025). The three pages do not share a template:
 * each has its own shape here and its own layout in the web app. Facts common to all doors
 * (hero, solutions, promise, FAQ) stay in `doorSchema`; the ids below point at them and
 * are checked when the content loads.
 */
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id must be kebab-case');
const text = localizedStringSchema;

/** Mechanical: the plant schedule, then the vibration's way out of the machine. */
export const mechanicalPageSchema = z.object({
  /** One row per door scenario: how it is heard, which way it travels, what is treated. */
  equipment: z.array(z.object({ scenario: id, heard: text, path: text, treatment: text })).min(3),
  /** Source → transmission path → air. */
  stages: z
    .array(z.object({ id, title: text, body: text, solutions: z.array(id).min(1), system: z.enum(SYSTEM_IDS) }))
    .length(3),
  /** Data needed to select an isolator, and why. */
  selection: z.array(z.object({ item: text, why: text })).min(4).max(8),
});

/** Building: first the type of sound, then the surfaces, then what bypasses them. */
export const buildingPageSchema = z.object({
  kinds: z
    .array(
      z.object({
        id,
        title: text,
        examples: text,
        clue: text,
        travels: text,
        response: text,
        noise: z.enum(NOISE_TYPES),
        scenarios: z.array(id).min(1),
      }),
    )
    .length(3),
  surfaces: z.array(z.object({ id, title: text, solution: id, drawing: z.union([z.enum(SYSTEM_IDS), drawingSchema]), note: text })).length(3),
  bridges: z.array(z.object({ title: text, body: text })).min(4).max(8),
  /** Rows of an example room schedule ("mahal listesi"); an illustration, never a real project. */
  roomSchedule: z.array(z.object({ room: text, adjacent: text, sound: text, system: text })).min(3).max(6),
});

/** Commercial: two separate jobs, read venue by venue. */
export const commercialPageSchema = z.object({
  jobs: z.array(z.object({ id, title: text, question: text, body: text, means: z.array(text).min(2).max(6) })).length(2),
  venues: z.array(z.object({ scenario: id, outward: text, inward: text })).min(3),
  boxInBox: z.object({ drawing: drawingSchema, whenNeeded: z.array(text).min(2), whenNot: z.array(text).min(1) }),
  reverberation: z.object({
    drawing: drawingSchema,
    materials: z.array(z.object({ name: text, use: text, limit: text })).min(2).max(5),
  }),
});

export const servicePagesSchema = z.object({
  mechanical: mechanicalPageSchema,
  building: buildingPageSchema,
  commercial: commercialPageSchema,
});
export type ServicePages = z.infer<typeof servicePagesSchema>;
export type ServicePagesInput = z.input<typeof servicePagesSchema>;
