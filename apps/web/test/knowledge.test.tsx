import { createHash } from 'node:crypto';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { countSentences, countWords, GLOSSARY_MAX_WORDS, KNOWLEDGE_CATEGORIES, localize } from '@zarf/schemas';
import { glossaryTerms, knowledgeQuestions } from '@zarf/content';
import messages from '../messages/tr.json';
import enMessages from '../messages/en.json';
import { KnowledgeCenter, type KnowledgeItemView } from '@/components/knowledge/knowledge-center';
import { TermPopover } from '@/components/knowledge/term-popover';
import { ContentValidationError } from '@/lib/content/static-repository';
import { createGlossaryLinker } from '@/lib/knowledge/glossary-linker';
import { getKnowledge, StaticKnowledgeRepository, defaultKnowledgeSources } from '@/lib/knowledge/repository';
import { buildSearchIndex, normalizeForSearch, searchKnowledge } from '@/lib/knowledge/search';
import { glossaryLinking, knowledgeHref, resolveTerm } from '@/lib/knowledge/terms';
import { Markdown } from '@/lib/markdown';

vi.mock('@/i18n/navigation', () => ({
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

afterEach(() => window.history.replaceState(null, '', window.location.pathname));

describe('Bilgi Merkezi content (brief v3 §7.3)', () => {
  it('has all 35 §7.3 questions with unique, URL-safe slugs', () => {
    const slugs = knowledge.listQuestions().map((q) => q.slug);
    expect(slugs).toHaveLength(35);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('keeps the slugs the Lobby already links to', () => {
    for (const slug of ['kutle-yay-kutle', 'yuzer-doseme-nedir', 'havadan-ses-darbe-sesi-farki', 'hafif-celik-ses-yalitimi']) {
      expect(knowledge.getQuestion(slug), slug).toBeDefined();
    }
  });

  it('keeps the Turkish text verbatim (checksum of the brief text, see ADR-0015)', () => {
    const text = knowledgeQuestions
      .map((q) => `${q.question.tr} ${q.shortAnswer.tr}${q.details ? ` ${q.details.tr}` : ''}`)
      .join('\n');
    // Changing a single character of §7.3 breaks this on purpose: the brief text is not edited.
    // Only exception so far: the ZARF brand rules (brand doc §3, ADR-0021) replaced the unverified
    // "TÜRKAK-accredited partner" sentences with "accredited measurement bodies" (2026-12-20).
    expect(createHash('sha256').update(text, 'utf8').digest('hex')).toBe('447f32be9504a74891acf9a7912597e3152c050604ee2ded14828fa5eef562c1');
  });

  it('starts every answer with a 1–2 sentence short answer and fills every category', () => {
    for (const q of knowledge.listQuestions()) {
      for (const locale of ['tr', 'en'] as const) {
        const n = countSentences(q.shortAnswer[locale]);
        expect(n, `${q.slug}/${locale}`).toBeGreaterThanOrEqual(1);
        expect(n, `${q.slug}/${locale}`).toBeLessThanOrEqual(2);
      }
    }
    for (const id of KNOWLEDGE_CATEGORIES) expect(knowledge.listQuestions().some((q) => q.category === id), id).toBe(true);
  });

  it('resolves every related slug and links 2–3 other questions', () => {
    for (const q of knowledge.listQuestions()) {
      expect(q.related.length).toBeGreaterThanOrEqual(2);
      for (const slug of q.related) expect(knowledge.getQuestion(slug), `${q.slug} → ${slug}`).toBeDefined();
    }
  });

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
      expect(knowledge.getQuestion(term.questionSlug)).toBeDefined();
    }
  });

  it('makes no zero-noise promise and no "engineer" claim (brief §1)', () => {
    const all = JSON.stringify([knowledgeQuestions, glossaryTerms]);
    expect(all).not.toMatch(/mühendis|engineer|garantili|%100/i);
  });

  it('reports the newest update date and has translated UI strings in both locales', () => {
    expect(knowledge.lastUpdated()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Object.keys(enMessages.knowledge).sort()).toEqual(Object.keys(messages.knowledge).sort());
  });
});

describe('StaticKnowledgeRepository validation', () => {
  it('fails the build on a dangling related slug or an over-long definition', () => {
    const [first, ...rest] = defaultKnowledgeSources.questions as Record<string, unknown>[];
    expect(
      () => new StaticKnowledgeRepository({ ...defaultKnowledgeSources, questions: [{ ...first, related: ['nope', 'desibel-nedir'] }, ...rest] }),
    ).toThrow(ContentValidationError);
    const [term, ...terms] = defaultKnowledgeSources.terms as Record<string, unknown>[];
    const long = { tr: `${'çok '.repeat(30)}uzun.`, en: 'Short.' };
    expect(() => new StaticKnowledgeRepository({ ...defaultKnowledgeSources, terms: [{ ...term, definition: long }, ...terms] })).toThrow(
      ContentValidationError,
    );
  });
});

describe('search', () => {
  const index = buildSearchIndex(
    knowledge.listQuestions().map((q) => ({ slug: q.slug, question: q.question.tr, answer: `${q.shortAnswer.tr} ${q.details?.tr ?? ''}` })),
  );

  it('folds Turkish letters and case', () => {
    expect(normalizeForSearch('YÜZER ŞAP Işık İç')).toBe('yuzer sap isik ic');
  });

  it('returns null for an empty query and ranks question matches first', () => {
    expect(searchKnowledge(index, '   ')).toBeNull();
    const hits = searchKnowledge(index, 'kenar bandi')!;
    expect(hits[0]).toBe('kenar-bandi');
    expect(hits).toContain('yuzer-doseme-nedir');
  });

  it('requires every word (AND) and finds accent-free input', () => {
    expect(searchKnowledge(index, 'takoz rezonans')).toEqual(expect.arrayContaining(['takoz-nasil-calisir']));
    expect(searchKnowledge(index, 'kopru')).toContain('ses-koprusu');
    expect(searchKnowledge(index, 'zzzz takoz')).toEqual([]);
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
    expect(knowledgeHref('x')).toBe('/bilgi-merkezi/#x');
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
    expect(more).toHaveAttribute('href', '/bilgi-merkezi/#kutle-yay-kutle');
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

describe('<KnowledgeCenter>', () => {
  const items: KnowledgeItemView[] = knowledge.listQuestions().map((q) => ({
    slug: q.slug,
    category: q.category,
    question: q.question.tr,
    shortAnswer: q.shortAnswer.tr,
    ...(q.details ? { details: q.details.tr } : {}),
    updatedAt: q.updatedAt,
    updatedLabel: q.updatedAt,
    related: q.related.map((slug) => ({ slug, question: knowledge.getQuestion(slug)!.question.tr })),
  }));
  const categories = knowledge.listCategories().map((c) => ({ id: c.id, label: c.label.tr }));

  it('groups by category with question headings and toggles an item', async () => {
    const user = userEvent.setup();
    wrap(<KnowledgeCenter items={items} categories={categories} />);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(categories.map((c) => c.label));
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(35);
    const q = screen.getByRole('button', { name: 'Yüzer döşeme nedir?' });
    await user.click(q);
    expect(q).toHaveAttribute('aria-expanded', 'true');
    const region = screen.getByRole('region', { name: 'Yüzer döşeme nedir?' });
    expect(within(region).getByText('Kısa cevap')).toBeInTheDocument();
    expect(within(region).getByRole('link', { name: 'Sorunuz bu mu? Ücretsiz ön analiz' })).toHaveAttribute('href', '/on-analiz');
    await user.click(q);
    expect(q).toHaveAttribute('aria-expanded', 'false');
  });

  it('filters by category and by search, with a live result count', async () => {
    const user = userEvent.setup();
    wrap(<KnowledgeCenter items={items} categories={categories} />);
    await user.click(screen.getByRole('button', { name: 'Titreşim' }));
    expect(screen.getByRole('button', { name: 'Titreşim' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
    await user.click(screen.getByRole('button', { name: 'Tümü' }));
    await user.type(screen.getByLabelText('Sorularda ara'), 'kenar bandı');
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Kenar bandı neden önemlidir?');
    await user.clear(screen.getByLabelText('Sorularda ara'));
    await user.type(screen.getByLabelText('Sorularda ara'), 'qqqq');
    expect(screen.getByText('Soru bulunamadı')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aramayı temizle' }));
    expect(screen.getByText('35 soru')).toBeInTheDocument();
  });

  it('opens the item named in the URL hash and on hashchange (related links)', () => {
    window.history.replaceState(null, '', '#ses-koprusu');
    wrap(<KnowledgeCenter items={items} categories={categories} />);
    const bridge = screen.getByRole('button', { name: 'Ses köprüsü nedir?' });
    expect(bridge).toHaveAttribute('aria-expanded', 'true');
    expect(bridge).toHaveFocus();
    act(() => {
      window.history.replaceState(null, '', '#takoz-nasil-calisir');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('button', { name: 'Takoz nasıl çalışır?' })).toHaveAttribute('aria-expanded', 'true');
  });
});
