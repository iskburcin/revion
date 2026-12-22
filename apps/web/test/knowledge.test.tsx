import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { articleAnchors, countSentences, countWords, GLOSSARY_MAX_WORDS, LOCALES, localize } from '@zarf/schemas';
import { glossaryTerms, siteFaqs } from '@zarf/content';
import messages from '../messages/tr.json';
import enMessages from '../messages/en.json';
import { ARTICLE_FIGURES } from '@/components/knowledge/article-figure';
import { LegacyAnchors } from '@/components/knowledge/legacy-anchors';
import { TermPopover } from '@/components/knowledge/term-popover';
import { ContentValidationError, getContent } from '@/lib/content/static-repository';
import { articleHrefResolver } from '@/lib/knowledge/article-links';
import { createGlossaryLinker } from '@/lib/knowledge/glossary-linker';
import { getKnowledge, StaticKnowledgeRepository, defaultKnowledgeSources } from '@/lib/knowledge/repository';
import { glossaryLinking, knowledgeHref, resolveTerm } from '@/lib/knowledge/terms';
import { Markdown, parseBlocks } from '@/lib/markdown';
import { articlePath, asset, isOnFaqPage } from '@/lib/paths';

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => router,
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const wrap = (ui: ReactNode) =>
  render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

const knowledge = getKnowledge();
const content = getContent();

afterEach(() => router.replace.mockReset());
afterEach(() => window.history.replaceState(null, '', window.location.pathname));

/** Brief §6.7: the ten curated articles, in the brief's subject order. */
const ARTICLE_SLUGS = [
  'hidrofor-pompa-dairesi-titresim-gurultu',
  'makine-kaidesi-yayli-izolator-secimi',
  'boru-tesisatinda-titresim-ve-ses',
  'ust-kattan-gelen-darbe-sesi',
  'kutle-yay-kutle-sistemi',
  'akustik-sunger-ses-yalitimi-farki',
  'yuzer-doseme-nasil-calisir',
  'ses-koprusu-dolayli-ses-iletimi',
  'db-dba-dbc-farklari',
  'akredite-akustik-olcum-sureci',
];

describe('articles (ZARF brief §6.7, ADR-0026)', () => {
  it('are the ten curated articles, the same in both languages', () => {
    for (const locale of LOCALES) expect(content.listPosts(locale).map((p) => p.slug)).toEqual(ARTICLE_SLUGS);
  });

  it('have a unique title, meta title and meta description per language', () => {
    for (const locale of LOCALES) {
      const posts = content.listPosts(locale);
      for (const pick of [(p: (typeof posts)[number]) => p.title, (p: (typeof posts)[number]) => p.seo.title, (p: (typeof posts)[number]) => p.seo.description]) {
        const values = posts.map(pick);
        expect(values.every(Boolean)).toBe(true);
        expect(new Set(values).size).toBe(posts.length);
      }
    }
  });

  it('start with an H2, give every H2 the same anchor in both languages and never use an H1', () => {
    for (const slug of ARTICLE_SLUGS) {
      const anchors = LOCALES.map((locale) => {
        const { body } = content.getPost(locale, slug)!;
        const headings = parseBlocks(body).filter((b) => b.type === 'h2' || b.type === 'h3');
        expect(body, slug).not.toMatch(/^# /m);
        expect(headings[0]?.type, slug).toBe('h2');
        expect(headings.filter((h) => h.type === 'h2' && !('id' in h)), `${locale}/${slug}`).toEqual([]);
        expect(headings.filter((h) => h.type === 'h2').length, slug).toBeGreaterThanOrEqual(3);
        return articleAnchors(body);
      });
      expect(anchors[0], slug).toEqual(anchors[1]);
    }
  });

  it('keeps every drawing attached to a real article', () => {
    for (const slug of Object.keys(ARTICLE_FIGURES)) expect(ARTICLE_SLUGS).toContain(slug);
  });

  it('link to the main service page, and every internal link resolves', () => {
    const pages = new Set([...content.listDoors().map((d) => `/${d.slug}/`), ...ARTICLE_SLUGS.map(articlePath), '/sss/', '/on-analiz/', '/bilgi-merkezi/']);
    for (const locale of LOCALES) {
      for (const post of content.listPosts(locale)) {
        const links = [...post.body.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]!);
        for (const href of links) {
          const [path, hash] = href.split('#');
          expect(pages.has(path!), `${locale}/${post.slug} → ${href}`).toBe(true);
          const target = content.getPost(locale, path!.split('/')[2] ?? '');
          if (hash) expect(articleAnchors(target?.body ?? ''), href).toContain(hash);
        }
        expect(links, `${locale}/${post.slug}`).toContain(`/${content.getDoor(post.doors[0]!).slug}/`);
      }
    }
  });
});

describe('topics (old question anchors, ADR-0015 → ADR-0026)', () => {
  it('keeps all 35 public anchors and sends each to an article section or an FAQ entry', () => {
    const topics = knowledge.listTopics();
    expect(topics).toHaveLength(35);
    for (const topic of topics) {
      const href = knowledgeHref(topic.slug);
      if (topic.faq) expect(href).toBe(`/sss/#${topic.faq}`);
      else expect(href).toBe(`/bilgi-merkezi/${topic.article}/#${topic.slug}`);
    }
  });

  it('resolves FAQ slugs and falls back to the index for anything unknown', () => {
    expect(knowledgeHref('tek-duvar-yeterli-mi')).toBe('/sss/#tek-duvar-yeterli-mi');
    expect(isOnFaqPage('fiyat-nasil-belirlenir')).toBe(true);
    expect(isOnFaqPage('kenar-bandi')).toBe(false);
    for (const slug of ['x', 'toString', '__proto__', '//evil.example', 'javascript:alert(1)']) expect(knowledgeHref(slug)).toBe('/bilgi-merkezi/');
  });
});

describe('FAQ (ZARF brief §6.8)', () => {
  it('has the 12 questions in three filled groups, with unique anchors', () => {
    expect(knowledge.listFaqs()).toHaveLength(12);
    expect(knowledge.listFaqGroups().map((g) => g.items.length)).toEqual([5, 3, 4]);
    expect(knowledge.listFaqGroups().flatMap((g) => g.items)).toEqual(knowledge.listFaqs());
  });

  it('gives conditional answers: no figures, no promise', () => {
    for (const faq of siteFaqs) {
      expect(faq.answer.tr, faq.slug).not.toMatch(/\d|garanti ed|kesinlikle/i);
      expect(faq.answer.en, faq.slug).not.toMatch(/\d|guarantee|definitely/i);
    }
  });
});

describe('glossary', () => {
  it('defines every §7.2 "?" term in one sentence of ≤ 25 words, pointing at a real answer', () => {
    const ids = knowledge.listTerms().map((t) => t.id);
    for (const id of ['desibel', 'kutle-yay-kutle', 'yuzer-doseme', 'yuzer-sap', 'ses-koprusu', 'darbe-sesi', 'havadan-gelen-ses', 'yapisal-titresim', 'takoz', 'dogal-frekans', 'yanki-suresi', 'ses-emilimi', 'rw', 'dntw', 'lntw', 'akredite-olcum']) {
      expect(ids).toContain(id);
    }
    for (const term of knowledge.listTerms()) {
      for (const locale of ['tr', 'en'] as const) {
        expect(countWords(term.definition[locale]), `${term.id}/${locale}`).toBeLessThanOrEqual(GLOSSARY_MAX_WORDS);
        expect(countSentences(term.definition[locale])).toBe(1);
      }
      expect(knowledgeHref(term.questionSlug), term.id).toMatch(/\/#[a-z0-9-]+$/);
    }
  });

  it('makes no zero-noise promise and no "engineer" claim (brief §1)', () => {
    const all = JSON.stringify([content.listPosts('tr'), content.listPosts('en'), siteFaqs, glossaryTerms]);
    expect(all).not.toMatch(/mühendis|engineer|garantili|%100/i);
  });

  it('has translated UI strings in both locales', () => {
    expect(Object.keys(enMessages.faqPage).sort()).toEqual(Object.keys(messages.faqPage).sort());
    expect(Object.keys(enMessages.knowledge).sort()).toEqual(Object.keys(messages.knowledge).sort());
  });
});

describe('StaticKnowledgeRepository validation', () => {
  it('fails the build on a missing section, a dangling target or an over-long definition', () => {
    const build = (sources: Partial<typeof defaultKnowledgeSources>) => () => new StaticKnowledgeRepository({ ...defaultKnowledgeSources, ...sources });
    expect(build({ articles: defaultKnowledgeSources.articles.map((a) => ({ ...a, body: a.body.replace(' {#kenar-bandi}', '') })) })).toThrow(/no section "#kenar-bandi"/);
    expect(build({ faqs: defaultKnowledgeSources.faqs.slice(1) })).toThrow(/unknown faq/);
    const [term, ...terms] = defaultKnowledgeSources.terms as Record<string, unknown>[];
    expect(build({ terms: [{ ...term, questionSlug: 'nope' }, ...terms] })).toThrow(ContentValidationError);
    const long = { tr: `${'çok '.repeat(30)}uzun.`, en: 'Short.' };
    expect(build({ terms: [{ ...term, definition: long }, ...terms] })).toThrow(ContentValidationError);
  });
});

describe('glossary linker', () => {
  const { matchers } = glossaryLinking('tr');

  it('links only the first occurrence of each term, with Turkish suffixes', () => {
    const link = createGlossaryLinker(matchers, 'tr');
    const first = link('Takozun doğal frekansı önemlidir. Takoz yine geçer.');
    expect(first.filter((s) => s.termId).map((s) => [s.text, s.termId])).toEqual([
      ['Takozun', 'takoz'],
      ['doğal frekansı', 'dogal-frekans'],
    ]);
    expect(first.map((s) => s.text).join('')).toBe('Takozun doğal frekansı önemlidir. Takoz yine geçer.');
    expect(link('Takoz ve doğal frekans tekrar.').every((s) => !s.termId)).toBe(true);
  });

  it('respects word starts and prefers the longest match', () => {
    const link = createGlossaryLinker(matchers, 'tr');
    expect(link('Ultradesibel yok.').some((s) => s.termId)).toBe(false);
    expect(link('havadan gelen ses yayılır').find((s) => s.termId)).toEqual({ text: 'havadan gelen ses', termId: 'havadan-gelen-ses' });
  });

  it('allows only plural suffixes in English', () => {
    const link = createGlossaryLinker(glossaryLinking('en').matchers, 'en');
    expect(link('Floating floors help.').find((s) => s.termId)?.text).toBe('Floating floors');
    expect(createGlossaryLinker(glossaryLinking('en').matchers, 'en')('decibelometer').some((s) => s.termId)).toBe(false);
  });
});

describe('terms', () => {
  it('resolves term data with the answer anchor and rejects unknown ids', () => {
    expect(resolveTerm('takoz', 'tr')).toEqual({
      id: 'takoz',
      label: 'takoz',
      definition: localize(knowledge.getTerm('takoz')!.definition, 'tr'),
      href: knowledgeHref('takoz-nasil-calisir'),
    });
    expect(() => resolveTerm('nope', 'tr')).toThrow(/Unknown glossary term/);
  });
});

describe('<TermPopover>', () => {
  const term = resolveTerm('kutle-yay-kutle', 'tr');

  it('opens on click, links to the answer, closes with Esc and returns focus', async () => {
    const user = userEvent.setup();
    wrap(<p>Bir <TermPopover term={term} /> sistemi.</p>);
    const button = screen.getByRole('button', { name: '“kütle-yay-kütle” nedir?' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(term.definition)).toBeVisible();
    const more = screen.getByRole('link', { name: 'Devamı →' });
    expect(more).toHaveAttribute('href', '/bilgi-merkezi/kutle-yay-kutle-sistemi/#kutle-yay-kutle');
    await user.tab();
    expect(more).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  it('works from the keyboard and closes on an outside tap or when focus leaves', async () => {
    const user = userEvent.setup();
    wrap(
      <div>
        <TermPopover term={term}>özel metin</TermPopover>
        <button type="button">dış</button>
      </div>,
    );
    expect(screen.getByText('özel metin')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: /nedir/ });
    button.focus();
    await user.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerDown(document.body);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(' ');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await user.tab(); // → Devamı
    await user.tab(); // → outside
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('<Markdown glossary>', () => {
  it('adds a "?" to the first body occurrence only, never in headings', () => {
    const { container } = wrap(
      <Markdown source={'## Yüzer döşeme\n\nYüzer döşeme iyidir. Yüzer döşeme tekrar.\n\n- takoz listesi'} glossary={glossaryLinking('tr')} locale="tr" />,
    );
    const buttons = container.querySelectorAll('button[data-term]');
    expect([...buttons].map((b) => b.getAttribute('data-term'))).toEqual(['yuzer-doseme', 'takoz']);
    expect(container.querySelector('h2 button')).toBeNull();
  });

  it('stays XSS-safe: term text and surrounding HTML are rendered as text', () => {
    const { container } = wrap(<Markdown source={'<img src=x onerror=alert(1)> takoz <script>x</script>'} glossary={glossaryLinking('tr')} locale="tr" />);
    expect(container.querySelector('img, script')).toBeNull();
    expect(container.querySelector('button[data-term="takoz"]')).not.toBeNull();
  });
});

describe('<LegacyAnchors>', () => {
  const targets = { 'ses-koprusu': knowledgeHref('ses-koprusu') };

  it('opens the new section for an old #anchor, on load and on hashchange', () => {
    window.history.replaceState(null, '', '#ses-koprusu');
    render(<LegacyAnchors targets={targets} />);
    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/#ses-koprusu');
    act(() => void window.dispatchEvent(new HashChangeEvent('hashchange')));
    expect(router.replace).toHaveBeenCalledTimes(2);
  });

  it('ignores unknown, inherited and hostile hashes', () => {
    for (const hash of ['', '#nope', '#toString', '#__proto__', '#//evil.example', '#javascript:alert(1)']) {
      window.history.replaceState(null, '', hash || window.location.pathname);
      render(<LegacyAnchors targets={targets} />).unmount();
    }
    expect(router.replace).not.toHaveBeenCalled();
  });
});

describe('articleHrefResolver', () => {
  const resolve = articleHrefResolver('en');

  it('adds base path and language to site paths only', () => {
    expect(resolve('/yapi-akustigi/')).toBe(asset('/en/yapi-akustigi/'));
    expect(resolve('/bilgi-merkezi/x/#y')).toBe(asset('/en/bilgi-merkezi/x/#y'));
    for (const href of ['https://example.com/', '//evil.example/', '/\\evil', '/../x', '/a?b', '#x', 'javascript:alert(1)']) expect(resolve(href)).toBe(href);
  });
});
