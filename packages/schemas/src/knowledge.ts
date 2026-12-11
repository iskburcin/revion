import { z } from 'zod';
import { localizedStringSchema, type LocalizedString } from './i18n';

/**
 * Bilgi Merkezi (knowledge centre, brief v3 §7) and the "?" glossary (§7.2), ADR-0014.
 * The website, the `<Term>` popover and (phase 2) the CMS collections share these shapes.
 */

/**
 * Filter categories. The first five are brief §7.1; `process` holds §7.3 "Süreç ve fiyat",
 * which none of the five fits (TODO(client): confirm the sixth filter, new question for the S-list).
 * §7.3 sub-headings map as: "Temel kavramlar" + "Kütle ve ayrışma" → basics,
 * "Yüzer döşeme ve darbe sesi" → residential-impact.
 */
export const KNOWLEDGE_CATEGORIES = [
  'basics',
  'residential-impact',
  'vibration',
  'building-types',
  'measurement',
  'process',
] as const;
export type KnowledgeCategory = (typeof KNOWLEDGE_CATEGORIES)[number];
export const knowledgeCategorySchema = z.enum(KNOWLEDGE_CATEGORIES);

/** Permanent anchor (`/bilgi-merkezi/#slug`): lowercase ASCII words joined by hyphens. */
export const knowledgeSlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);

/** Brief §7.2: a term explanation is one sentence of at most 25 words. */
export const GLOSSARY_MAX_WORDS = 25;

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Sentences = terminal punctuation followed by whitespace and a capital/opening character. */
export function countSentences(text: string): number {
  return text.trim().split(/(?<=[.?!])\s+(?=[\p{Lu}“"(0-9])/u).filter(Boolean).length;
}

const oneSentence = (max?: number) =>
  localizedStringSchema.refine(
    (value) =>
      Object.values(value).every(
        (text) => countSentences(text) === 1 && /[.?!]$/.test(text.trim()) && (max === undefined || countWords(text) <= max),
      ),
    { message: max ? `must be one sentence of at most ${max} words` : 'must be one sentence' },
  );

export const knowledgeQuestionSchema = z.object({
  slug: knowledgeSlugSchema,
  category: knowledgeCategorySchema,
  /** Shown as the heading: always a question sentence (brief §7.1, §10). */
  question: localizedStringSchema.refine((v) => Object.values(v).every((q) => q.trim().endsWith('?')), {
    message: 'question must end with "?"',
  }),
  /** "Kısa cevap": the first 1–2 sentences of the answer. */
  shortAnswer: localizedStringSchema.refine((v) => Object.values(v).every((s) => countSentences(s) <= 2), {
    message: 'short answer is at most two sentences',
  }),
  /** The rest of the answer ("devamı"); full answer = shortAnswer + " " + details. */
  details: localizedStringSchema.optional(),
  /** "İlgili sorular": 2–3 other question slugs (brief §7.1). */
  related: z.array(knowledgeSlugSchema).min(2).max(3),
  /** "Son güncelleme" (ISO date). */
  updatedAt: z.iso.date(),
});
export type KnowledgeQuestion = z.infer<typeof knowledgeQuestionSchema>;

const aliasSchema = z.string().trim().min(2).max(60);

export const glossaryTermSchema = z.object({
  /** Stable key used by `<Term id="…">`. */
  id: knowledgeSlugSchema,
  /** Label shown in text and in the popover heading. */
  term: z.object({ tr: z.string().trim().min(1).max(60), en: z.string().trim().min(1).max(60) }),
  /** One sentence, ≤ 25 words (brief §7.2). */
  definition: oneSentence(GLOSSARY_MAX_WORDS),
  /** "Devamı →" target: a knowledge question slug. */
  questionSlug: knowledgeSlugSchema,
  /** Extra spellings matched when auto-linking blog text (the term itself always matches). */
  // Bounded (linker work grows with patterns × text) and never blank (a " " alias would link spaces).
  aliases: z
    .object({ tr: z.array(aliasSchema).max(10), en: z.array(aliasSchema).max(10) })
    .default({ tr: [], en: [] }),
});
export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
export type GlossaryTermInput = z.input<typeof glossaryTermSchema>;

/** Full answer text (short answer + details), e.g. for FAQPage JSON-LD and search. */
export function fullAnswer(question: Pick<KnowledgeQuestion, 'shortAnswer' | 'details'>): LocalizedString {
  const join = (a: string, b?: string) => (b ? `${a} ${b}` : a);
  return {
    tr: join(question.shortAnswer.tr, question.details?.tr),
    en: join(question.shortAnswer.en, question.details?.en),
  };
}

/**
 * Cross-reference check for a whole knowledge base: unique slugs and term ids, no self
 * references, and every related slug / glossary target resolves. Returns readable issues
 * (empty = valid); the static repository fails the build on any issue.
 */
export function knowledgeIntegrityIssues(
  questions: readonly Pick<KnowledgeQuestion, 'slug' | 'related'>[],
  terms: readonly Pick<GlossaryTerm, 'id' | 'questionSlug'>[],
): string[] {
  const issues: string[] = [];
  const slugs = new Set<string>();
  for (const q of questions) {
    if (slugs.has(q.slug)) issues.push(`duplicate question slug "${q.slug}"`);
    slugs.add(q.slug);
  }
  for (const q of questions) {
    if (new Set(q.related).size !== q.related.length) issues.push(`"${q.slug}" lists a related question twice`);
    for (const r of q.related) {
      if (r === q.slug) issues.push(`"${q.slug}" relates to itself`);
      else if (!slugs.has(r)) issues.push(`"${q.slug}" relates to unknown "${r}"`);
    }
  }
  const ids = new Set<string>();
  for (const term of terms) {
    if (ids.has(term.id)) issues.push(`duplicate glossary term "${term.id}"`);
    ids.add(term.id);
    if (!slugs.has(term.questionSlug)) issues.push(`term "${term.id}" targets unknown "${term.questionSlug}"`);
  }
  return issues;
}
