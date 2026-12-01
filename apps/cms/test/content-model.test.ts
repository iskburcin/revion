import { describe, expect, it } from 'vitest';
import { planBlogCategories, slugify } from '../src/lib/category-backfill';
import { containsContactData, findContactData, scopesCompatible } from '../src/lib/content-lint';
import { projectPublishIssues } from '../src/collections/Projects';
import { rowPointsAt } from '../src/hooks/reference-guard';

describe('category backfill', () => {
  it('slugifies Turkish text', () => {
    expect(slugify('Ses Yalıtımı & Akustik')).toBe('ses-yalitimi-akustik');
    expect(slugify('İŞ GÜVENLİĞİ')).toBe('is-guvenligi');
    expect(slugify('???')).toBe('kategori');
  });

  it('groups (tr, en) pairs, falls back to tr for missing en and keeps slugs unique', () => {
    const plan = planBlogCategories([
      { postId: 1, tr: 'Ses Yalıtımı', en: 'Soundproofing' },
      { postId: 2, tr: 'ses yalıtımı', en: 'soundproofing' },
      { postId: 3, tr: 'Titreşim', en: null },
      { postId: 4, tr: 'Ses Yalıtımı', en: 'Acoustics' },
      { postId: 5, tr: null, en: null },
    ]);
    expect(plan).toHaveLength(3);
    expect(plan[0]).toMatchObject({
      postIds: [1, 2],
      slug: { tr: 'ses-yalitimi', en: 'soundproofing' },
    });
    expect(plan[1]).toMatchObject({ name: { tr: 'Titreşim', en: 'Titreşim' }, postIds: [3] });
    expect(plan[2]!.slug.tr).toBe('ses-yalitimi-2');
  });
});

describe('content lint', () => {
  it('detects phones and e-mails', () => {
    expect(containsContactData('Bizi 0532 123 45 67 ile arayın')).toBe(true);
    expect(containsContactData('mail: a@b.co')).toBe(true);
    expect(containsContactData('2024 yılında 45 dB azaltım')).toBe(false);
    expect(findContactData({ Başlık: 'ok', Özet: 'a@b.co' })).toEqual(['Özet']);
  });

  it('checks category scope compatibility', () => {
    expect(scopesCompatible('both', 'blog')).toBe(true);
    expect(scopesCompatible('blog', 'blog')).toBe(true);
    expect(scopesCompatible('blog', 'project')).toBe(false);
  });
});

describe('project publish rules', () => {
  const ok = {
    cover: 1,
    publishedAt: '2026-12-01',
    template: 'story',
    consent: { basis: 'no-personal-data' },
    title: 'Otel mekanik oda',
    summary: 's',
  };

  it('passes a complete project', () => expect(projectPublishIssues(ok)).toEqual([]));

  it('requires cover, consent and template minimums; blocks contact data', () => {
    const issues = projectPublishIssues({
      template: 'gallery-first',
      gallery: [{ caption: 'Ara: 0212 555 44 33' }],
      consent: { basis: 'written-consent' },
    });
    expect(issues.join(' ')).toMatch(/Kapak/);
    expect(issues.join(' ')).toMatch(/en az 3/);
    expect(issues.join(' ')).toMatch(/belge referansı/);
    expect(issues.join(' ')).toMatch(/Galeri 1 açıklaması/);
    expect(projectPublishIssues({ ...ok, template: 'before-after' }).join(' ')).toMatch(
      /görsel çifti/,
    );
    expect(projectPublishIssues({ ...ok, consent: {} }).join(' ')).toMatch(/KVKK/);
  });
});

describe('reference rows', () => {
  it('matches polymorphic and populated shapes', () => {
    expect(rowPointsAt({ item: { relationTo: 'projects', value: 5 } }, 'projects', '5')).toBe(true);
    expect(rowPointsAt({ item: { relationTo: 'blog-posts', value: 5 } }, 'projects', 5)).toBe(
      false,
    );
    expect(
      rowPointsAt({ item: { relationTo: 'projects', value: { id: 7 } as never } }, 'projects', 7),
    ).toBe(true);
    expect(rowPointsAt({ item: null }, 'projects', 7)).toBe(false);
  });
});
