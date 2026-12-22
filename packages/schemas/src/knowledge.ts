import { z } from 'zod';
import { localizedStringSchema } from './i18n';

/**
 * Bilgi Merkezi (knowledge centre), FAQ and the "?" glossary (ADR-0015, ADR-0026).
 * Articles are `BlogPost`s (blog.ts); this file holds what ties them together: topics
 * (stable anchors → where a question is answered), FAQ entries and glossary terms.
 */

/** Permanent anchor or URL segment: lowercase ASCII words joined by hyphens. */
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

const questionText = localizedStringSchema.refine((v) => Object.values(v).every((q) => q.trim().endsWith('?')), {
  message: 'question must end with "?"',
});

/**
 * One question of the knowledge centre and where it is answered: the section `#<slug>` of an
 * article, or an entry of the FAQ page. Exactly one of the two.
 */
export const knowledgeTopicSchema = z
  .object({
    slug: knowledgeSlugSchema,
    question: questionText,
    article: knowledgeSlugSchema.optional(),
    faq: knowledgeSlugSchema.optional(),
  })
  .refine((topic) => (topic.article === undefined) !== (topic.faq === undefined), {
    message: 'a topic needs either an article or a faq target',
  });
export type KnowledgeTopic = z.infer<typeof knowledgeTopicSchema>;

/** Groups of the FAQ page, in display order. */
export const FAQ_GROUPS = ['expectations', 'sources', 'process'] as const;
export type FaqGroup = (typeof FAQ_GROUPS)[number];

/** One entry of the FAQ page `/sss/` (ZARF brief §6.8). */
export const siteFaqSchema = z.object({
  /** Permanent anchor on the FAQ page. */
  slug: knowledgeSlugSchema,
  group: z.enum(FAQ_GROUPS),
  question: questionText,
  answer: localizedStringSchema,
  /** Article with the longer explanation. */
  article: knowledgeSlugSchema.optional(),
});
export type SiteFaq = z.infer<typeof siteFaqSchema>;

const aliasSchema = z.string().trim().min(2).max(60);

export const glossaryTermSchema = z.object({
  /** Stable key used by `<Term id="…">`. */
  id: knowledgeSlugSchema,
  /** Label shown in text and in the popover heading. */
  term: z.object({ tr: z.string().trim().min(1).max(60), en: z.string().trim().min(1).max(60) }),
  /** One sentence, ≤ 25 words (brief §7.2). */
  definition: oneSentence(GLOSSARY_MAX_WORDS),
  /** "Devamı →" target: a knowledge topic slug. */
  questionSlug: knowledgeSlugSchema,
  /** Extra spellings matched when auto-linking blog text (the term itself always matches). */
  // Bounded (linker work grows with patterns × text) and never blank (a " " alias would link spaces).
  aliases: z
    .object({ tr: z.array(aliasSchema).max(10), en: z.array(aliasSchema).max(10) })
    .default({ tr: [], en: [] }),
});
export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
export type GlossaryTermInput = z.input<typeof glossaryTermSchema>;

/** `## Heading {#anchor}`: level, text and optional anchor. */
export interface MarkdownHeading {
  readonly level: 2 | 3;
  readonly text: string;
  readonly id?: string;
}

/**
 * Reads one trimmed Markdown line as a heading (shared with the web renderer). Two anchored
 * patterns instead of one with a lazy middle, so a long line cannot cause backtracking.
 */
export function parseHeading(line: string): MarkdownHeading | null {
  const heading = /^(#{2,3})\s+(\S.*)$/.exec(line);
  if (!heading) return null;
  const level = heading[1] === '##' ? 2 : 3;
  const text = heading[2]!;
  const anchor = /\s\{#([a-z0-9]+(?:-[a-z0-9]+)*)\}$/.exec(text);
  return anchor ? { level, text: text.slice(0, anchor.index).trimEnd(), id: anchor[1]! } : { level, text };
}

/** Anchors defined in an article body, in order (duplicates kept, so checks can report them). */
export function articleAnchors(body: string): string[] {
  return body.split('\n').flatMap((line) => parseHeading(line.trim())?.id ?? []);
}

export interface KnowledgeGraph {
  readonly topics: readonly Pick<KnowledgeTopic, 'slug' | 'article' | 'faq'>[];
  readonly faqs: readonly Pick<SiteFaq, 'slug' | 'article'>[];
  readonly terms: readonly Pick<GlossaryTerm, 'id' | 'questionSlug'>[];
  /** One entry per article and locale. */
  readonly articles: readonly { readonly slug: string; readonly locale: string; readonly body: string }[];
}

/**
 * Cross-reference check for the whole knowledge base: unique slugs and anchors, and every
 * topic, FAQ and term target resolves in every locale. Returns readable issues (empty =
 * valid); the static repository fails the build on any issue.
 */
export function knowledgeIntegrityIssues({ topics, faqs, terms, articles }: KnowledgeGraph): string[] {
  const issues: string[] = [];
  const unique = (kind: string, slugs: readonly string[]) => {
    const seen = new Set<string>();
    for (const slug of slugs) {
      if (seen.has(slug)) issues.push(`duplicate ${kind} "${slug}"`);
      seen.add(slug);
    }
    return seen;
  };
  const topicSlugs = unique('topic', topics.map((topic) => topic.slug));
  const faqSlugs = unique('faq', faqs.map((faq) => faq.slug));
  unique('glossary term', terms.map((term) => term.id));
  const articleSlugs = new Set(articles.map((article) => article.slug));
  for (const article of articles) unique(`anchor in ${article.locale}/${article.slug}`, articleAnchors(article.body));

  for (const topic of topics) {
    if (topic.faq !== undefined && !faqSlugs.has(topic.faq)) issues.push(`topic "${topic.slug}" targets unknown faq "${topic.faq}"`);
    if (topic.article === undefined) continue;
    if (!articleSlugs.has(topic.article)) issues.push(`topic "${topic.slug}" targets unknown article "${topic.article}"`);
    for (const article of articles) {
      if (article.slug === topic.article && !articleAnchors(article.body).includes(topic.slug)) {
        issues.push(`article ${article.locale}/${article.slug} has no section "#${topic.slug}"`);
      }
    }
  }
  for (const faq of faqs) {
    if (faq.article !== undefined && !articleSlugs.has(faq.article)) issues.push(`faq "${faq.slug}" links to unknown article "${faq.article}"`);
  }
  for (const term of terms) {
    if (!topicSlugs.has(term.questionSlug)) issues.push(`term "${term.id}" targets unknown topic "${term.questionSlug}"`);
  }
  return issues;
}
