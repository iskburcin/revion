import { z } from 'zod';
import { localizedStringSchema } from './i18n';
import { knownBuildingTypeSchema } from './taxonomy';

/**
 * The three service doors (ZARF Akustik brand doc §5.2, ADR-0021). Each door has its own
 * tone, content and form. IDs are stable keys; slugs are what appears in the URL.
 * Order: mechanical & industrial (first, most prominent), building acoustics, commercial
 * & special spaces.
 */
export const DOOR_IDS = ['mechanical', 'building', 'commercial'] as const;
export type DoorId = (typeof DOOR_IDS)[number];
export const doorIdSchema = z.enum(DOOR_IDS);

/**
 * Door ids of the earlier five-door lobby (ADR-0013), retired in Z2 (ADR-0021).
 * `homeowners` + `projects` became `building`; `engineering` (studio & cinema) joined
 * `commercial`. `mechanical` and `commercial` kept their ids.
 */
export const LEGACY_DOOR_IDS = ['homeowners', 'projects', 'engineering'] as const;
export type LegacyDoorId = (typeof LEGACY_DOOR_IDS)[number];

/** Where each retired door went. The CMS migration applies the same map to stored rows. */
export const LEGACY_DOOR_MAP: Readonly<Record<LegacyDoorId, DoorId>> = {
  homeowners: 'building',
  projects: 'building',
  engineering: 'commercial',
};

/**
 * Current door for a current or retired id (e.g. an old offline draft or link);
 * `null` for anything else. Never widens `doorIdSchema`: callers decide to map.
 */
export function resolveDoorId(value: unknown): DoorId | null {
  if (typeof value !== 'string') return null;
  if ((DOOR_IDS as readonly string[]).includes(value)) return value as DoorId;
  return Object.hasOwn(LEGACY_DOOR_MAP, value) ? LEGACY_DOOR_MAP[value as LegacyDoorId] : null;
}

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case');

/**
 * A link to a knowledge-centre answer (`/bilgi-merkezi#<slug>`, brief §7.1–7.2).
 * The knowledge-centre module owns the answers; door content only refers to them.
 */
export const termRefSchema = z.object({
  slug: slugSchema,
  label: localizedStringSchema,
});
export type TermRef = z.infer<typeof termRefSchema>;

/** Question/answer pair (rendered as an accordion + schema.org FAQPage). */
export const faqItemSchema = z.object({
  question: localizedStringSchema,
  answer: localizedStringSchema,
  /** Knowledge-centre answer this question comes from ("Devamı →" link). */
  knowledgeSlug: slugSchema.optional(),
});
export type FaqItem = z.infer<typeof faqItemSchema>;

export const solutionSchema = z.object({
  id: slugSchema,
  icon: z.string(),
  title: localizedStringSchema,
  summary: localizedStringSchema,
  /** Technical detail shown in an expandable panel (brief §1: "Teknik detay açılır panellerde"). */
  detail: localizedStringSchema.optional(),
  /** "?" links next to the item (brief §7.2). */
  terms: z.array(termRefSchema).default([]),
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

/** Door × building type text (client question S42). */
export const doorVariantSchema = z.object({
  cause: localizedStringSchema,
  approach: localizedStringSchema,
});
export type DoorVariant = z.infer<typeof doorVariantSchema>;

export const doorSchema = z.object({
  id: doorIdSchema,
  slug: slugSchema,
  order: z.number().int().nonnegative(),
  icon: z.string(),
  /** Short label on the lobby card. */
  label: localizedStringSchema,
  teaser: localizedStringSchema,
  /**
   * Service scope: the sub-items of the door (brand doc §5.2), e.g. "Hidrofor ve pompa
   * odaları". Shown on the home page service list and the door page.
   */
  scope: z.array(localizedStringSchema).min(3).max(8),
  /** `title` is the problem the visitor lives with, not a product name. */
  hero: z.object({ title: localizedStringSchema, subtitle: localizedStringSchema }),
  /** Scenario cards (3–6; merged doors list more). Ids go into `?senaryo=`. */
  problems: z.array(solutionSchema).min(3).max(6),
  /** "Neden oluyor?" (2–3 sentences) and its "?" links. */
  cause: z.object({
    text: localizedStringSchema,
    terms: z.array(termRefSchema).max(4).default([]),
  }),
  /** "Ne yaparız?" (the brief's "Çözüm yönü"). */
  approach: localizedStringSchema,
  /** "Yapı tipine göre fark": how cause and approach change with the structure. */
  variants: z.partialRecord(knownBuildingTypeSchema, doorVariantSchema).default({}),
  /** Solution layers (4–6). The service page places them by id (`servicePagesSchema`). */
  solutions: z.array(solutionSchema).min(4).max(6),
  /** Scope note shown under the layers (e.g. studio: room acoustics with partners). */
  note: localizedStringSchema.optional(),
  /** Seeds the CMS `packages` collection; the website shows no packages (ADR-0025). */
  packages: z.array(packageSchema).default([]),
  /** What the process means on this door; titles come from the shared process. */
  process: z.array(z.object({ title: localizedStringSchema, body: localizedStringSchema })),
  /** "Ne vaat ederiz, ne etmeyiz". */
  promise: z.object({
    will: z.array(localizedStringSchema).min(2).max(5),
    wont: z.array(localizedStringSchema).min(2).max(5),
  }),
  /** Door FAQ (brief §5: 3–4 questions, linked to the knowledge centre). */
  faqs: z.array(faqItemSchema).max(4).default([]),
  formId: z.string(),
});
export type Door = z.infer<typeof doorSchema>;
export type DoorInput = z.input<typeof doorSchema>;
