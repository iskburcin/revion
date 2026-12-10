import type { Locale } from '@revion/schemas';

/**
 * Finds the FIRST occurrence of each glossary term in a document's text (brief §7.2: "Blog
 * yazılarında ilgili terimler ilk geçtiği yerde ? butonuyla bağlanır"). Pure string logic:
 * it returns plain segments, the renderer turns term segments into `<Term>` elements, so no
 * markup is ever built from text (no XSS surface).
 *
 * Matching: case-insensitive, must start at a word boundary. Turkish allows any suffix
 * ("takozun", "yüzer döşemeyi"); English allows only a plural "s"/"es".
 */

export interface TermMatcher {
  readonly id: string;
  /** Spellings to look for (term label + aliases). */
  readonly patterns: readonly string[];
}

export type TextSegment = { readonly text: string; readonly termId?: undefined } | { readonly text: string; readonly termId: string };

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const LETTER = /\p{L}/u;
const EN_SUFFIXES = new Set(['', 's', 'es']);

/** Lowercases one UTF-16 unit at a time so indices stay aligned with the original text. */
function lowerAligned(text: string, locale: Locale): string {
  let out = '';
  for (const unit of text.split('')) {
    const lower = unit.toLocaleLowerCase(locale);
    out += lower.length === 1 ? lower : unit;
  }
  return out;
}

interface Hit {
  readonly id: string;
  readonly start: number;
  readonly end: number;
}

function wordEnd(text: string, from: number): number {
  let end = from;
  while (end < text.length && LETTER.test(text[end]!)) end += 1;
  return end;
}

function findFirst(text: string, lower: string, pattern: string, from: number, locale: Locale): { start: number; end: number } | null {
  const needle = lowerAligned(pattern, locale);
  let idx = lower.indexOf(needle, from);
  while (idx !== -1) {
    const before = idx === 0 ? '' : text[idx - 1]!;
    if (!before || !LETTER_OR_DIGIT.test(before)) {
      const matchEnd = idx + needle.length;
      const end = wordEnd(text, matchEnd);
      if (locale === 'tr' || EN_SUFFIXES.has(lower.slice(matchEnd, end))) return { start: idx, end };
    }
    idx = lower.indexOf(needle, idx + 1);
  }
  return null;
}

/**
 * Creates a linker for one document. Call it on each text run in reading order; a term is
 * linked once per linker, at its first occurrence.
 */
export function createGlossaryLinker(terms: readonly TermMatcher[], locale: Locale) {
  const used = new Set<string>();
  const matchers = terms.map((t) => ({ id: t.id, patterns: [...t.patterns].filter(Boolean).sort((a, b) => b.length - a.length) }));

  return function link(text: string): TextSegment[] {
    const lower = lowerAligned(text, locale);
    const segments: TextSegment[] = [];
    let cursor = 0;
    for (;;) {
      let best: Hit | null = null;
      for (const matcher of matchers) {
        if (used.has(matcher.id)) continue;
        for (const pattern of matcher.patterns) {
          const hit = findFirst(text, lower, pattern, cursor, locale);
          if (hit && (!best || hit.start < best.start || (hit.start === best.start && hit.end > best.end))) {
            best = { id: matcher.id, ...hit };
          }
        }
      }
      if (!best) break;
      if (best.start > cursor) segments.push({ text: text.slice(cursor, best.start) });
      segments.push({ text: text.slice(best.start, best.end), termId: best.id });
      used.add(best.id);
      cursor = best.end;
    }
    if (cursor < text.length) segments.push({ text: text.slice(cursor) });
    return segments;
  };
}
