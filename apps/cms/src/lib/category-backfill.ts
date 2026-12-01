/**
 * Pure planning step for the blog-category backfill (08-cms-content-model.md §8.4):
 * distinct (tr, en) free-text pairs become one `categories` row each.
 */
const TR_MAP: Record<string, string> = {
  ç: 'c',
  ğ: 'g',
  ı: 'i',
  İ: 'i',
  ö: 'o',
  ş: 's',
  ü: 'u',
  â: 'a',
  î: 'i',
  û: 'u',
};

export function slugify(value: string): string {
  return (
    value
      .replace(/[çğıİöşüâîû]/gi, (c) => TR_MAP[c] ?? TR_MAP[c.toLowerCase()] ?? c)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'kategori'
  );
}

export interface PostCategoryRow {
  readonly postId: number;
  readonly tr: string | null;
  readonly en: string | null;
}

export interface PlannedCategory {
  readonly name: { tr: string; en: string };
  readonly slug: { tr: string; en: string };
  readonly postIds: number[];
}

export function planBlogCategories(rows: readonly PostCategoryRow[]): PlannedCategory[] {
  const byPair = new Map<string, PlannedCategory>();
  const usedSlugs = { tr: new Set<string>(), en: new Set<string>() };
  const unique = (locale: 'tr' | 'en', base: string) => {
    let slug = base;
    for (let n = 2; usedSlugs[locale].has(slug); n += 1) slug = `${base}-${n}`;
    usedSlugs[locale].add(slug);
    return slug;
  };
  for (const row of rows) {
    const tr = row.tr?.trim() || row.en?.trim();
    if (!tr) continue;
    const en = row.en?.trim() || tr;
    const key = `${tr.toLocaleLowerCase('tr')}\u0000${en.toLowerCase()}`;
    let entry = byPair.get(key);
    if (!entry) {
      entry = {
        name: { tr, en },
        slug: { tr: unique('tr', slugify(tr)), en: unique('en', slugify(en)) },
        postIds: [],
      };
      byPair.set(key, entry);
    }
    if (!entry.postIds.includes(row.postId)) entry.postIds.push(row.postId);
  }
  return [...byPair.values()];
}
