import { z } from 'zod';
import { localizedStringSchema, type LocalizedString } from './i18n';
import { knownBuildingTypeSchema, type BuildingType } from './taxonomy';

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

/**
 * The "örnek şema" drawn next to the cause block. The web app owns the drawing; content
 * owns the numbered legend, so the legend length must match the drawing's markers.
 */
export const DOOR_DIAGRAMS = ['floor-ceiling', 'machine-isolation', 'build-stage', 'room-in-room', 'venue'] as const;
export type DoorDiagram = (typeof DOOR_DIAGRAMS)[number];

export const diagramPartSchema = z.object({
  label: localizedStringSchema,
  /** Optional "?" link for this part of the drawing. */
  term: termRefSchema.optional(),
});
export type DiagramPart = z.infer<typeof diagramPartSchema>;

/**
 * Door × building type text (brief §5 block 3, client question S42). Both fields are
 * optional: an empty field falls back to the door's general text.
 */
export const doorVariantSchema = z.object({
  cause: localizedStringSchema.optional(),
  approach: localizedStringSchema.optional(),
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
  /** Block 1 (brief §5): `title` is the problem the visitor lives with, not a product name. */
  hero: z.object({ title: localizedStringSchema, subtitle: localizedStringSchema }),
  /** Block 2: scenario cards (3–6; merged doors list more). Ids go into `?senaryo=`. */
  problems: z.array(solutionSchema).min(3).max(6),
  /** Block 4: "Neden oluyor?" (2–3 sentences), its "?" links and the example drawing. */
  cause: z.object({
    text: localizedStringSchema,
    terms: z.array(termRefSchema).max(4).default([]),
    diagram: z.enum(DOOR_DIAGRAMS),
    parts: z.array(diagramPartSchema).min(2).max(6),
  }),
  /** Block 5 intro: "Ne yaparız?" (the brief's "Çözüm yönü"). */
  approach: localizedStringSchema,
  /** Block 3: door × building type texts; missing types use the general texts. */
  variants: z.partialRecord(knownBuildingTypeSchema, doorVariantSchema).default({}),
  /** Block 5: solution layers (brief §5: 4–6 items, detail in an expandable panel). */
  solutions: z.array(solutionSchema).min(4).max(6),
  /** Scope note shown under the layers (e.g. studio: room acoustics with partners). */
  note: localizedStringSchema.optional(),
  /** Building-acoustics door: show the building-type matrix (data owned by the building-types module). */
  buildingMatrix: z.boolean().default(false),
  packages: z.array(packageSchema).default([]),
  /** Packages stay in the data but are hidden until the client decides (S23). */
  showPackages: z.boolean().default(false),
  /** Block 6: ordered process steps. */
  process: z.array(z.object({ title: localizedStringSchema, body: localizedStringSchema })),
  /** Block 6: "Ne vaat ederiz, ne etmeyiz". */
  promise: z.object({
    will: z.array(localizedStringSchema).min(2).max(5),
    wont: z.array(localizedStringSchema).min(2).max(5),
  }),
  /** Block 7: door FAQ (brief §5: 3–4 questions, linked to the knowledge centre). */
  faqs: z.array(faqItemSchema).max(4).default([]),
  formId: z.string(),
});
export type Door = z.infer<typeof doorSchema>;
export type DoorInput = z.input<typeof doorSchema>;

export interface ResolvedDoorText {
  cause: LocalizedString;
  approach: LocalizedString;
  /** True when at least one of the two texts is specific to the building type. */
  specific: boolean;
}

/** Door × building type text with the general text as fallback (brief §5 block 3). */
export function resolveDoorText(
  door: Pick<Door, 'cause' | 'approach' | 'variants'>,
  building: BuildingType | null | undefined,
): ResolvedDoorText {
  const variant = building && building !== 'unknown' ? door.variants[building] : undefined;
  return {
    cause: variant?.cause ?? door.cause.text,
    approach: variant?.approach ?? door.approach,
    specific: Boolean(variant?.cause || variant?.approach),
  };
}
