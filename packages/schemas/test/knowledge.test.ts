import { describe, expect, it } from 'vitest';
import {
  countSentences,
  countWords,
  fullAnswer,
  glossaryTermSchema,
  knowledgeIntegrityIssues,
  knowledgeQuestionSchema,
} from '../src';

const question = {
  slug: 'kutle-yay-kutle',
  category: 'basics',
  question: { tr: 'Kütle-yay-kütle nedir?', en: 'What is mass-spring-mass?' },
  shortAnswer: { tr: 'Bir sistemdir.', en: 'It is a system.' },
  details: { tr: 'Devamı burada.', en: 'More here.' },
  related: ['ses-koprusu', 'kutle-yasasi'],
  updatedAt: '2026-12-10',
};

const term = {
  id: 'takoz',
  term: { tr: 'takoz', en: 'mount' },
  definition: { tr: 'Takoz elastik bir elemandır.', en: 'A mount is an elastic element.' },
  questionSlug: 'takoz-nasil-calisir',
};

describe('text helpers', () => {
  it('counts words and sentences (Turkish capitals, quotes, "1. sınıf" is not a break)', () => {
    expect(countWords('  bir  iki üç ')).toBe(3);
    expect(countSentences('Hayır. Ses yalıtımı farklıdır.')).toBe(2);
    expect(countSentences('Örnek bir cümle. İkinci cümle. “Üçüncü” cümle.')).toBe(3);
    expect(countSentences('Ölçümleri 1. sınıf cihazlarla yapıyoruz.')).toBe(1);
  });
});

describe('knowledgeQuestionSchema', () => {
  it('accepts a valid question and defaults nothing silently', () => {
    expect(knowledgeQuestionSchema.parse(question).slug).toBe('kutle-yay-kutle');
  });

  it('rejects headings that are not questions, long short answers and bad slugs', () => {
    expect(knowledgeQuestionSchema.safeParse({ ...question, question: { tr: 'Kütle', en: 'Mass?' } }).success).toBe(false);
    expect(
      knowledgeQuestionSchema.safeParse({ ...question, shortAnswer: { tr: 'Bir. İki. Üç.', en: 'One.' } }).success,
    ).toBe(false);
    for (const slug of ['Kütle Yay', 'x" onmouseover', 'javascript:alert(1)', '../x', '#x']) {
      expect(knowledgeQuestionSchema.safeParse({ ...question, slug }).success, slug).toBe(false);
    }
    expect(glossaryTermSchema.safeParse({ ...term, questionSlug: 'javascript:x' }).success).toBe(false);
    expect(knowledgeQuestionSchema.safeParse({ ...question, related: ['a'] }).success).toBe(false);
    expect(knowledgeQuestionSchema.safeParse({ ...question, category: 'other' }).success).toBe(false);
  });

  it('joins short answer and details into the full answer', () => {
    expect(fullAnswer(question).tr).toBe('Bir sistemdir. Devamı burada.');
    expect(fullAnswer({ shortAnswer: question.shortAnswer }).en).toBe('It is a system.');
  });
});

describe('glossaryTermSchema', () => {
  it('accepts one sentence up to 25 words and defaults aliases', () => {
    expect(glossaryTermSchema.parse(term).aliases).toEqual({ tr: [], en: [] });
  });

  it('rejects more than 25 words, two sentences or a missing full stop', () => {
    const long = Array.from({ length: 26 }, () => 'kelime').join(' ') + '.';
    expect(glossaryTermSchema.safeParse({ ...term, definition: { tr: long, en: 'Ok.' } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, definition: { tr: 'Bir. İki.', en: 'Ok.' } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, definition: { tr: 'Nokta yok', en: 'Ok.' } }).success).toBe(false);
  });

  it('bounds labels and aliases and rejects blank aliases', () => {
    expect(glossaryTermSchema.safeParse({ ...term, aliases: { tr: [' '], en: [] } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, aliases: { tr: Array(11).fill('ab'), en: [] } }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...term, term: { tr: 'x'.repeat(61), en: 'x' } }).success).toBe(false);
  });
});

describe('knowledgeIntegrityIssues', () => {
  const a = { slug: 'a', related: ['b', 'c'] };
  const b = { slug: 'b', related: ['a', 'c'] };
  const c = { slug: 'c', related: ['a', 'b'] };

  it('is empty for a consistent base', () => {
    expect(knowledgeIntegrityIssues([a, b, c], [{ id: 't', questionSlug: 'a' }])).toEqual([]);
  });

  it('reports duplicates, self/unknown/repeated related slugs and dangling terms', () => {
    const issues = knowledgeIntegrityIssues(
      [a, { slug: 'a', related: ['a', 'x'] }, { slug: 'd', related: ['b', 'b'] }],
      [
        { id: 't', questionSlug: 'nope' },
        { id: 't', questionSlug: 'a' },
      ],
    );
    expect(issues).toEqual(
      expect.arrayContaining([
        'duplicate question slug "a"',
        '"a" relates to itself',
        '"a" relates to unknown "x"',
        '"a" relates to unknown "c"',
        '"d" lists a related question twice',
        'term "t" targets unknown "nope"',
        'duplicate glossary term "t"',
      ]),
    );
  });
});
