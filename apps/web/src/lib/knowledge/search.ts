/**
 * Client-side Bilgi Merkezi search over a static index (no network, brief §7.1).
 * Accent- and case-insensitive for Turkish ("kopru" finds "köprü", "IŞIK" finds "ışık"),
 * every query word must match (AND), question matches rank above answer matches.
 */

const FOLD: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

/** Lowercases (Turkish rules), folds Turkish letters to ASCII and drops other diacritics. */
export function normalizeForSearch(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => FOLD[c] ?? c)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’'`]/g, '');
}

export interface SearchEntry {
  readonly slug: string;
  readonly question: string;
  readonly answer: string;
}

/** Same shape, text already normalised. */
export type SearchIndexEntry = SearchEntry;

/** Builds the normalised index once (at render), so typing only scans strings. */
export function buildSearchIndex(entries: readonly SearchEntry[]): SearchIndexEntry[] {
  return entries.map((e) => ({ slug: e.slug, question: normalizeForSearch(e.question), answer: normalizeForSearch(e.answer) }));
}

/** Returns matching slugs, best first; an empty query returns `null` (= no filtering). */
export function searchKnowledge(index: readonly SearchIndexEntry[], query: string): string[] | null {
  const words = normalizeForSearch(query).split(/[^\p{L}\p{N},]+/u).filter(Boolean);
  if (words.length === 0) return null;
  return index
    .map((entry, order) => {
      let score = 0;
      for (const word of words) {
        if (entry.question.includes(word)) score += 3;
        else if (entry.answer.includes(word)) score += 1;
        else return null;
      }
      return { slug: entry.slug, score, order };
    })
    .filter((hit): hit is { slug: string; score: number; order: number } => hit !== null)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((hit) => hit.slug);
}
