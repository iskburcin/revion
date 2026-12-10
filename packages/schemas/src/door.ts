import { z } from 'zod';
import { localizedStringSchema } from './i18n';

/**
 * The five "lobby doors" (customer types, brief v3 axis 1). Each door has its own tone,
 * content and form. IDs are stable keys; slugs are what appears in the URL.
 * Lobby order (ADR-0013): home, mechanical & industrial, construction & projects,
 * studio & cinema (`engineering`, kept for data compatibility), commercial & large venues.
 */
export const DOOR_IDS = ['homeowners', 'mechanical', 'projects', 'engineering', 'commercial'] as const;
export type DoorId = (typeof DOOR_IDS)[number];
export const doorIdSchema = z.enum(DOOR_IDS);

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case');

/** Question/answer pair (rendered as an accordion + schema.org FAQPage). */
export const faqItemSchema = z.object({
  question: localizedStringSchema,
  answer: localizedStringSchema,
});
export type FaqItem = z.infer<typeof faqItemSchema>;

export const solutionSchema = z.object({
  id: slugSchema,
  icon: z.string(),
  title: localizedStringSchema,
  summary: localizedStringSchema,
});
export type Solution = z.infer<typeof solutionSchema>;

export const packageSchema = z.object({
  id: slugSchema,
  name: localizedStringSchema,
  summary: localizedStringSchema,
  durationDays: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }),
  features: z.array(localizedStringSchema).min(1),
  highlighted: z.boolean().default(false),
  /** Phase 1: prices are not shown until the client decides (TODO(client)). */
  priceFrom: z.number().positive().optional(),
});
export type Package = z.infer<typeof packageSchema>;

export const doorSchema = z.object({
  id: doorIdSchema,
  slug: slugSchema,
  order: z.number().int().nonnegative(),
  icon: z.string(),
  /** Short label on the lobby card. */
  label: localizedStringSchema,
  teaser: localizedStringSchema,
  hero: z.object({ title: localizedStringSchema, subtitle: localizedStringSchema }),
  problems: z.array(solutionSchema),
  solutions: z.array(solutionSchema),
  packages: z.array(packageSchema).default([]),
  /** Ordered list of process steps shown on the door page. */
  process: z.array(z.object({ title: localizedStringSchema, body: localizedStringSchema })),
  faqs: z.array(faqItemSchema).default([]),
  formId: z.string(),
});
export type Door = z.infer<typeof doorSchema>;
export type DoorInput = z.input<typeof doorSchema>;
