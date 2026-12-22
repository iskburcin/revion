import { describe, expect, it } from 'vitest';
import {
  articleAnchors,
  countSentences,
  countWords,
  glossaryTermSchema,
  knowledgeIntegrityIssues,
  knowledgeTopicSchema,
  parseHeading,
  siteFaqSchema,
  type KnowledgeGraph,
} from '../src';

const topic = {
  slug: 'kutle-yay-kutle',
  question: { tr: 'Kütle-yay-kütle nedir?', en: 'What is mass-spring-mass?' },
  article: 'kutle-yay-kutle-sistemi',
};

const term = {
  id: 'takoz',
  term: { tr: 'takoz', en: 'mount' },
  definition: { tr: 'Takoz elastik bir elemandır.', en: 'A mount is an elastic element.' },
  questionSlug: 'takoz-nasil-calisir',
};

const UNSAFE_SLUGS = ['Kütle Yay', 'x" onmouseover', 'javascript:alert(1)', '../x', '#x'];

describe('text helpers', () => {
  it('counts words and sentences (Turkish capitals, quotes, "1. sınıf" is not a break)', () => {
    expect(countWords('  bir  iki üç ')).toBe(3);
    expect(countSentences('Hayır. Ses yalıtımı farklıdır.')).toBe(2);
    expect(countSentences('Örnek bir cümle. İkinci cümle. “Üçüncü” cümle.')).toBe(3);
    expect(countSentences('Ölçümleri 1. sınıf cihazlarla yapıyoruz.')).toBe(1);
  });

  it('parses a very long heading line quickly (regression: quadratic backtracking)', () => {
    const started = performance.now();
    expect(parseHeading(`## a${' '.repeat(100_000)}x`)?.id).toBeUndefined();
    expect(performance.now() - started).toBeLessThan(500);
  });

  it('reads heading anchors from an article body and ignores anything that is not one', () => {
    expect(articleAnchors('## Bir {#bir}\n\nmetin {#metin}\n\n### İki {#iki-uc}\n## Üç\n## X {#Bad"}')).toEqual(['bir', 'iki-uc']);
  });
});

describe('knowledgeTopicSchema', () => {
  it('needs exactly one target', () => {
    expect(knowledgeTopicSchema.safeParse(topic).success).toBe(true);
    expect(knowledgeTopicSchema.safeParse({ ...topic, faq: 'x' }).success).toBe(false);
    expect(knowledgeTopicSchema.safeParse({ slug: topic.slug, question: topic.question }).success).toBe(false);
  });

  it('rejects headings that are not questions and unsafe slugs', () => {
    expect(knowledgeTopicSchema.safeParse({ ...topic, question: { tr: 'Kütle', en: 'Mass?' } }).success).toBe(false);
    for (const slug of UNSAFE_SLUGS) {
      expect(knowledgeTopicSchema.safeParse({ ...topic, slug }).success, slug).toBe(false);
      expect(knowledgeTopicSchema.safeParse({ ...topic, article: slug }).success, slug).toBe(false);
    }
  });
});

describe('siteFaqSchema', () => {
  it('validates slug, group and question form', () => {
    const faq = { slug: 'a', group: 'process', question: topic.question, answer: { tr: 'Bağlıdır.', en: 'It depends.' } };
    expect(siteFaqSchema.safeParse(faq).success).toBe(true);
    expect(siteFaqSchema.safeParse({ ...faq, group: 'other' }).success).toBe(false);
    expect(siteFaqSchema.safeParse({ ...faq, slug: 'javascript:x' }).success).toBe(false);
  });
});

describe('glossaryTermSchema', () => {
  it('accepts one sentence up to 25 words and defaults aliases', () => {
    expect(glossaryTermSchema.parse(term).aliases).toEqual({ tr: [], en: [] });
  });

  it('rejects more than 25 words, two sentences, a missing full stop or an unsafe target', () => {
    const long = Array.from({ length: 26 }, () => 'kelime').join(' ') + '.';
    expect(glossaryTermSchema.safeParse({ ...term, definition: { tr: long, en: 'Ok.' } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, definition: { tr: 'Bir. İki.', en: 'Ok.' } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, definition: { tr: 'Nokta yok', en: 'Ok.' } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, questionSlug: 'javascript:x' }).success).toBe(false);
  });

  it('bounds labels and aliases and rejects blank aliases', () => {
    expect(glossaryTermSchema.safeParse({ ...term, aliases: { tr: [' '], en: [] } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, aliases: { tr: Array(11).fill('ab'), en: [] } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, term: { tr: 'x'.repeat(61), en: 'x' } }).success).toBe(false);
  });
});

describe('knowledgeIntegrityIssues', () => {
  const graph: KnowledgeGraph = {
    topics: [
      { slug: 'a', article: 'yazi' },
      { slug: 'b', faq: 'soru' },
    ],
    faqs: [{ slug: 'soru', article: 'yazi' }],
    terms: [{ id: 't', questionSlug: 'a' }],
    articles: [
      { slug: 'yazi', locale: 'tr', body: '## A {#a}' },
      { slug: 'yazi', locale: 'en', body: '## A {#a}' },
    ],
  };

  it('is empty for a consistent base', () => {
    expect(knowledgeIntegrityIssues(graph)).toEqual([]);
  });

  it('reports duplicates and every kind of dangling target, per locale', () => {
    const issues = knowledgeIntegrityIssues({
      topics: [...graph.topics, { slug: 'a', article: 'nope' }, { slug: 'c', faq: 'nope' }],
      faqs: [...graph.faqs, { slug: 'soru', article: 'nope' }],
      terms: [...graph.terms, { id: 't', questionSlug: 'nope' }],
      articles: [graph.articles[0]!, { slug: 'yazi', locale: 'en', body: '## A\n## B {#x}\n## C {#x}' }],
    });
    expect(issues).toEqual(
      expect.arrayContaining([
        'duplicate topic "a"',
        'duplicate faq "soru"',
        'duplicate glossary term "t"',
        'duplicate anchor in en/yazi "x"',
        'topic "a" targets unknown article "nope"',
        'topic "c" targets unknown faq "nope"',
        'article en/yazi has no section "#a"',
        'faq "soru" links to unknown article "nope"',
        'term "t" targets unknown topic "nope"',
      ]),
    );
  });
});
