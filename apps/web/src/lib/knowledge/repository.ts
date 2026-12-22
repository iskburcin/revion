import {
  FAQ_GROUPS,
  glossaryTermSchema,
  knowledgeIntegrityIssues,
  knowledgeTopicSchema,
  localizedStringSchema,
  siteFaqSchema,
  type FaqGroup,
  type GlossaryTerm,
  type KnowledgeGraph,
  type KnowledgeTopic,
  type LocalizedString,
  type SiteFaq,
} from '@zarf/schemas';
import { faqGroupLabels, glossaryTerms, knowledgeTopics, postsEn, postsTr, siteFaqs } from '@zarf/content';
import { ContentValidationError } from '../content/static-repository';
import { createAppLogger } from '../logger';

const log = createAppLogger('knowledge/static');

export interface FaqGroupView {
  readonly id: FaqGroup;
  readonly label: LocalizedString;
  readonly items: readonly SiteFaq[];
}

/**
 * KnowledgeRepository port: topics, FAQ and the "?" glossary (ADR-0015, ADR-0026). Articles
 * come from the ContentRepository (`listPosts`). Kept apart from it (interface segregation),
 * so phase 2 can swap in a CMS-backed adapter without touching page code.
 */
export interface KnowledgeRepository {
  /** Every question with a permanent anchor and the place that answers it. */
  listTopics(): KnowledgeTopic[];
  getQuestion(slug: string): KnowledgeTopic | undefined;
  /** FAQ entries in page order. */
  listFaqs(): SiteFaq[];
  listFaqGroups(): FaqGroupView[];
  listTerms(): GlossaryTerm[];
  getTerm(id: string): GlossaryTerm | undefined;
}

export interface KnowledgeSources {
  readonly topics: readonly unknown[];
  readonly faqs: readonly unknown[];
  readonly faqGroupLabels: Readonly<Record<string, unknown>>;
  readonly terms: readonly unknown[];
  /** Article bodies per locale, for the anchor check. */
  readonly articles: KnowledgeGraph['articles'];
}

export const defaultKnowledgeSources: KnowledgeSources = {
  topics: knowledgeTopics,
  faqs: siteFaqs,
  faqGroupLabels,
  terms: glossaryTerms,
  articles: [...postsTr.map((p) => ({ ...p, locale: 'tr' })), ...postsEn.map((p) => ({ ...p, locale: 'en' }))],
};

function parse<T>(schema: { safeParse(v: unknown): { success: boolean; data?: T; error?: { message: string } } }, value: unknown, source: string): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    log.error('knowledge validation failed', { source });
    throw new ContentValidationError(source, result.error?.message ?? 'unknown');
  }
  return result.data as T;
}

export class StaticKnowledgeRepository implements KnowledgeRepository {
  private readonly topics: KnowledgeTopic[];
  private readonly faqs: SiteFaq[];
  private readonly faqGroups: FaqGroupView[];
  private readonly terms: GlossaryTerm[];

  constructor(sources: KnowledgeSources = defaultKnowledgeSources) {
    this.topics = sources.topics.map((topic, i) => parse<KnowledgeTopic>(knowledgeTopicSchema, topic, `knowledge.topics[${i}]`));
    this.faqs = sources.faqs.map((faq, i) => parse<SiteFaq>(siteFaqSchema, faq, `knowledge.faqs[${i}]`));
    this.terms = sources.terms.map((term, i) => parse<GlossaryTerm>(glossaryTermSchema, term, `knowledge.terms[${i}]`));
    this.faqGroups = FAQ_GROUPS.map((id) => ({
      id,
      label: parse<LocalizedString>(localizedStringSchema, sources.faqGroupLabels[id], `knowledge.faqGroups.${id}`),
      items: this.faqs.filter((faq) => faq.group === id),
    }));
    const issues = knowledgeIntegrityIssues({ topics: this.topics, faqs: this.faqs, terms: this.terms, articles: sources.articles });
    if (issues.length > 0) {
      log.error('knowledge integrity failed', { issues: issues.length });
      throw new ContentValidationError('knowledge', issues.join('; '));
    }
    log.debug('knowledge loaded', { topics: this.topics.length, faqs: this.faqs.length, terms: this.terms.length });
  }

  listTopics() {
    return this.topics;
  }

  getQuestion(slug: string) {
    return this.topics.find((topic) => topic.slug === slug);
  }

  listFaqs() {
    return this.faqs;
  }

  listFaqGroups() {
    return this.faqGroups;
  }

  listTerms() {
    return this.terms;
  }

  getTerm(id: string) {
    return this.terms.find((term) => term.id === id);
  }
}

let instance: KnowledgeRepository | undefined;

/** Composition root for knowledge content (swap the adapter here in phase 2). */
export function getKnowledge(): KnowledgeRepository {
  instance ??= new StaticKnowledgeRepository();
  return instance;
}
