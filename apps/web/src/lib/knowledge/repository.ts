import {
  glossaryTermSchema,
  KNOWLEDGE_CATEGORIES,
  knowledgeIntegrityIssues,
  knowledgeQuestionSchema,
  localizedStringSchema,
  type GlossaryTerm,
  type KnowledgeCategory,
  type KnowledgeQuestion,
  type LocalizedString,
} from '@revion/schemas';
import { glossaryTerms, knowledgeCategoryLabels, knowledgeQuestions } from '@revion/content';
import { ContentValidationError } from '../content/static-repository';
import { createAppLogger } from '../logger';

const log = createAppLogger('knowledge/static');

/**
 * KnowledgeRepository port (Bilgi Merkezi + "?" glossary, ADR-0015). Kept apart from the
 * general ContentRepository (interface segregation): phase 2 swaps in a CMS-backed adapter
 * (collections `knowledge-questions`, `glossary-terms`) without touching page code.
 */
export interface KnowledgeRepository {
  /** Questions in brief order. */
  listQuestions(): KnowledgeQuestion[];
  getQuestion(slug: string): KnowledgeQuestion | undefined;
  /** Categories in filter order, with labels. */
  listCategories(): { id: KnowledgeCategory; label: LocalizedString }[];
  listTerms(): GlossaryTerm[];
  getTerm(id: string): GlossaryTerm | undefined;
  /** Newest `updatedAt` of all questions (page-level "Son güncelleme"). */
  lastUpdated(): string;
}

export interface KnowledgeSources {
  readonly questions: readonly unknown[];
  readonly terms: readonly unknown[];
  readonly categoryLabels: Readonly<Record<string, unknown>>;
}

export const defaultKnowledgeSources: KnowledgeSources = {
  questions: knowledgeQuestions,
  terms: glossaryTerms,
  categoryLabels: knowledgeCategoryLabels,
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
  private readonly questions: KnowledgeQuestion[];
  private readonly terms: GlossaryTerm[];
  private readonly categories: { id: KnowledgeCategory; label: LocalizedString }[];

  constructor(sources: KnowledgeSources = defaultKnowledgeSources) {
    this.questions = sources.questions.map((q, i) => parse<KnowledgeQuestion>(knowledgeQuestionSchema, q, `knowledge.questions[${i}]`));
    this.terms = sources.terms.map((term, i) => parse<GlossaryTerm>(glossaryTermSchema, term, `knowledge.terms[${i}]`));
    this.categories = KNOWLEDGE_CATEGORIES.map((id) => ({
      id,
      label: parse<LocalizedString>(localizedStringSchema, sources.categoryLabels[id], `knowledge.categories.${id}`),
    }));
    const issues = knowledgeIntegrityIssues(this.questions, this.terms);
    if (issues.length > 0) {
      log.error('knowledge integrity failed', { issues: issues.length });
      throw new ContentValidationError('knowledge', issues.join('; '));
    }
    log.debug('knowledge loaded', { questions: this.questions.length, terms: this.terms.length });
  }

  listQuestions() {
    return this.questions;
  }

  getQuestion(slug: string) {
    return this.questions.find((q) => q.slug === slug);
  }

  listCategories() {
    return this.categories;
  }

  listTerms() {
    return this.terms;
  }

  getTerm(id: string) {
    return this.terms.find((term) => term.id === id);
  }

  lastUpdated() {
    return this.questions.reduce((max, q) => (q.updatedAt > max ? q.updatedAt : max), '');
  }
}

let instance: KnowledgeRepository | undefined;

/** Composition root for knowledge content (swap the adapter here in phase 2). */
export function getKnowledge(): KnowledgeRepository {
  instance ??= new StaticKnowledgeRepository();
  return instance;
}
