import { localize, type Locale } from '@revion/schemas';
import type { TermMatcher } from './glossary-linker';
import { getKnowledge, type KnowledgeRepository } from './repository';

/** Locale-independent path of a question anchor; pass it to the i18n `Link`. */
export function knowledgeHref(slug: string): string {
  return `/bilgi-merkezi/#${slug}`;
}

/** Plain, serialisable data the client `<TermPopover>` needs (resolved on the server). */
export interface TermData {
  readonly id: string;
  readonly label: string;
  readonly definition: string;
  /** `knowledgeHref(questionSlug)` */
  readonly href: string;
}

/** Resolves a glossary term for `locale`; an unknown id fails the build (typo guard). */
export function resolveTerm(id: string, locale: Locale, repo: KnowledgeRepository = getKnowledge()): TermData {
  const term = repo.getTerm(id);
  if (!term) throw new Error(`Unknown glossary term "${id}"`);
  return {
    id: term.id,
    label: localize(term.term, locale),
    definition: localize(term.definition, locale),
    href: knowledgeHref(term.questionSlug),
  };
}

/** Everything the Markdown renderer needs to auto-link glossary terms in one locale. */
export interface GlossaryLinking {
  readonly matchers: readonly TermMatcher[];
  readonly terms: Readonly<Record<string, TermData>>;
}

export function glossaryLinking(locale: Locale, repo: KnowledgeRepository = getKnowledge()): GlossaryLinking {
  const list = repo.listTerms();
  return {
    matchers: list.map((term) => ({
      id: term.id,
      // "ses emilimi (yutum)" → match "ses emilimi"; labels with a parenthesis rely on aliases.
      patterns: [localize(term.term, locale).split('(')[0]!.trimEnd(), ...term.aliases[locale]],
    })),
    terms: Object.fromEntries(list.map((term) => [term.id, resolveTerm(term.id, locale, repo)])),
  };
}
