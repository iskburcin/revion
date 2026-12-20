'use client';

import type { KnowledgeCategory } from '@zarf/schemas';
import { ArrowRight, ChevronDown, Link2, Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { buildSearchIndex, searchKnowledge } from '@/lib/knowledge/search';
import { createAppLogger } from '@/lib/logger';
import { cn } from '@/lib/utils';

const log = createAppLogger('knowledge/center');

/** One question, already localised and formatted on the server (no hydration drift). */
export interface KnowledgeItemView {
  readonly slug: string;
  readonly category: KnowledgeCategory;
  readonly question: string;
  readonly shortAnswer: string;
  readonly details?: string;
  readonly updatedAt: string;
  readonly updatedLabel: string;
  readonly related: readonly { slug: string; question: string }[];
}

export interface KnowledgeCategoryView {
  readonly id: KnowledgeCategory;
  readonly label: string;
}

function subscribeHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function readHash(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return '';
  }
}

/**
 * Bilgi Merkezi (brief v3 §7.1): static-index search, category filters, accordion with
 * question-sentence headings and permanent `#slug` anchors that open their item.
 * WAI-ARIA accordion: <h3><button aria-expanded> + labelled region (hidden when closed;
 * the text stays in the static HTML for search engines and FAQPage parity).
 */
export function KnowledgeCenter({ items, categories }: { items: readonly KnowledgeItemView[]; categories: readonly KnowledgeCategoryView[] }) {
  const t = useTranslations('knowledge');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<KnowledgeCategory | null>(null);
  /** Explicit open/closed choices; anything not listed follows the URL hash. */
  const [overrides, setOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  // Server snapshot is '' (static HTML renders all closed); the client then opens the hash item.
  const hash = useSyncExternalStore(subscribeHash, readHash, () => '');

  const index = useMemo(
    () => buildSearchIndex(items.map((i) => ({ slug: i.slug, question: i.question, answer: `${i.shortAnswer} ${i.details ?? ''}` }))),
    [items],
  );
  const bySlug = useMemo(() => new Map(items.map((i) => [i.slug, i])), [items]);
  const ranked = useMemo(() => searchKnowledge(index, query), [index, query]);
  const visible = useMemo(() => {
    const pool = ranked ? ranked.map((slug) => bySlug.get(slug)!) : items;
    return pool.filter((i) => !category || i.category === category);
  }, [ranked, bySlug, items, category]);

  const isOpen = (slug: string) => overrides.get(slug) ?? slug === hash;

  // A new anchor (related link, permalink, back/forward): show it even if filters hid it, keep it open.
  useEffect(() => {
    const onHashChange = () => {
      const slug = readHash();
      if (!bySlug.has(slug)) return;
      setQuery('');
      setCategory(null);
      setOverrides((prev) => new Map(prev).set(slug, true));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [bySlug]);

  // Once the anchored item is rendered open: bring it into view and focus its heading button.
  useEffect(() => {
    if (!bySlug.has(hash)) return;
    document.getElementById(`${hash}-q`)?.focus({ preventScroll: true });
    document.getElementById(hash)?.scrollIntoView({ block: 'start' });
    log.debug('anchor opened', { slug: hash });
  }, [hash, bySlug]);

  const toggle = (slug: string) => setOverrides((prev) => new Map(prev).set(slug, !isOpen(slug)));

  const renderItem = (item: KnowledgeItemView) => {
    const expanded = isOpen(item.slug);
    return (
      <li key={item.slug}>
        <article id={item.slug} className="scroll-mt-24 rounded-2xl border border-border bg-surface">
          <h3 className="font-medium">
            <button
              id={`${item.slug}-q`}
              type="button"
              aria-expanded={expanded}
              aria-controls={`${item.slug}-a`}
              onClick={() => toggle(item.slug)}
              className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left sm:px-6"
            >
              <span className="break-words">{item.question}</span>
              <ChevronDown className={cn('h-5 w-5 shrink-0 text-accent transition', expanded && 'rotate-180')} aria-hidden="true" />
            </button>
          </h3>
          <div id={`${item.slug}-a`} role="region" aria-labelledby={`${item.slug}-q`} hidden={!expanded} className="px-5 pb-6 sm:px-6">
            <p className="rounded-xl bg-surface-2 p-4">
              <span className="mb-1 block text-xs font-semibold tracking-wide text-accent uppercase">{t('shortAnswer')}</span>
              <span className="break-words">{item.shortAnswer}</span>
            </p>
            {item.details && <p className="mt-4 break-words text-muted">{item.details}</p>}
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span>
                {t('updatedShort')} <time dateTime={item.updatedAt}>{item.updatedLabel}</time>
              </span>
              <a href={`#${item.slug}`} className="inline-flex min-h-11 items-center gap-1 hover:text-ink">
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('permalink')}
              </a>
            </p>
            <h4 className="mt-2 text-sm font-semibold">{t('related')}</h4>
            <ul className="mt-1">
              {item.related.map((r) => (
                <li key={r.slug}>
                  <a href={`#${r.slug}`} className="inline-flex min-h-11 items-center gap-2 py-1 break-words text-accent underline-offset-4 hover:underline">
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {r.question}
                  </a>
                </li>
              ))}
            </ul>
            <Link href="/on-analiz" className={buttonClasses('primary', 'md', 'mt-4 h-auto min-h-11 w-full py-2 text-center sm:w-auto')}>
              {t('cta')}
            </Link>
          </div>
        </article>
      </li>
    );
  };

  const listFor = (list: readonly KnowledgeItemView[]) => <ul className="grid gap-3">{list.map(renderItem)}</ul>;

  return (
    <div>
      <div className="grid gap-4 rounded-3xl border border-border bg-surface p-4 sm:p-6">
        <div>
          <label htmlFor="knowledge-search" className="mb-2 block text-sm font-medium">
            {t('searchLabel')}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="knowledge-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              autoComplete="off"
              maxLength={100}
              className="h-12 w-full rounded-full border border-border-strong bg-bg pr-12 pl-12 text-base outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t('clear')}
                className="absolute top-1/2 right-1 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <div role="group" aria-label={t('filtersLabel')} className="flex flex-wrap gap-2">
          {[{ id: null, label: t('all') } as const, ...categories].map((c) => (
            <button
              key={c.id ?? 'all'}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={cn(
                'min-h-11 rounded-full border px-4 text-sm font-medium transition',
                category === c.id ? 'border-accent bg-accent text-accent-ink' : 'border-border bg-bg hover:border-accent',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-sm text-muted">
          {t('results', { count: visible.length })}
        </p>
      </div>

      <div className="mt-8">
        {visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-6 text-center">
            <p>{t('noResults')}</p>
            <Link href="/on-analiz" className={buttonClasses('primary', 'md', 'mt-4 h-auto min-h-11 py-2')}>
              {t('cta')}
            </Link>
          </div>
        ) : ranked ? (
          <section aria-labelledby="knowledge-results">
            <h2 id="knowledge-results" className="sr-only">
              {t('resultsTitle')}
            </h2>
            {listFor(visible)}
          </section>
        ) : (
          categories
            .filter((c) => visible.some((i) => i.category === c.id))
            .map((c) => (
              <section key={c.id} aria-labelledby={`cat-${c.id}`} className="mb-10">
                <h2 id={`cat-${c.id}`} className="mb-4 font-display text-2xl sm:text-3xl">
                  {c.label}
                </h2>
                {listFor(visible.filter((i) => i.category === c.id))}
              </section>
            ))
        )}
      </div>
    </div>
  );
}
