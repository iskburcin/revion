'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import type { TermData } from '@/lib/knowledge/terms';
import { cn } from '@/lib/utils';

const VIEWPORT_MARGIN = 8;
/** Height kept free at the bottom for the fixed WhatsApp / CTA buttons (matches scroll-mb-24). */
const FLOATING_BUTTONS = 96;

/**
 * "?" button next to a term (brief v3 §7.2): opens a one-sentence explanation with
 * "Devamı →" to the Bilgi Merkezi answer. Disclosure pattern: the button toggles
 * `aria-expanded`; the panel follows it in the DOM, so Tab reaches "Devamı". Esc or
 * Tab/click outside closes it, Esc returns focus to the button. Visual dot is small, the
 * hit area is 44×44 px (negative margins keep the line height). Only <span>s, so it is
 * valid inside paragraphs. All text is rendered by React (escaped).
 */
export function TermPopover({ term, children, className }: { term: TermData; children?: ReactNode; className?: string }) {
  const t = useTranslations('knowledge.term');
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Keep the panel inside the viewport (320 px phones): measure, then shift horizontally.
  // Direct DOM write (layout sync with an external system), no extra render.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    // `left`, not a transform: transformed boxes still count as page overflow in Chrome.
    panel.style.left = '0px';
    const rect = panel.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    let shift = 0;
    if (rect.right > width - VIEWPORT_MARGIN) shift = width - VIEWPORT_MARGIN - rect.right;
    if (rect.left + shift < VIEWPORT_MARGIN) shift = VIEWPORT_MARGIN - rect.left;
    if (shift) panel.style.left = `${Math.round(shift)}px`;
    // Below the fold (term near the bottom of a phone screen): bring it up, clear of the
    // fixed WhatsApp / CTA buttons (scroll-mb on the panel). No-op when already visible.
    if (panel.getBoundingClientRect().bottom > window.innerHeight - FLOATING_BUTTONS) {
      panel.scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  // Click/tap outside closes (touch included via pointer events).
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, close]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      close(true);
    }
  };

  return (
    <span className={cn('inline', className)}>
      {children ?? term.label}
      <span
        ref={rootRef}
        className="relative inline-block align-baseline"
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          if (open && !rootRef.current?.contains(event.relatedTarget as Node | null)) close(false);
        }}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t('open', { term: term.label })}
          data-term={term.id}
          onClick={() => setOpen((v) => !v)}
          className="group -my-3 -mr-2.5 -ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full align-middle focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-accent/60 bg-surface text-xs leading-none font-semibold text-accent transition group-hover:bg-accent group-hover:text-accent-ink group-focus-visible:ring-2 group-focus-visible:ring-accent group-aria-expanded:bg-accent group-aria-expanded:text-accent-ink"
          >
            ?
          </span>
        </button>
        <span
          ref={panelRef}
          id={panelId}
          hidden={!open}
          className="absolute top-full left-0 z-50 mt-1 block scroll-mb-24 w-[min(18rem,calc(100vw-1rem))] rounded-2xl border border-border bg-surface p-4 text-left text-sm leading-relaxed font-normal text-ink normal-case shadow-card"
        >
          <span className="block font-semibold break-words">{term.label}</span>
          <span className="mt-1 block break-words text-muted">{term.definition}</span>
          <Link
            href={term.href}
            className="mt-2 inline-flex min-h-11 items-center font-medium text-accent underline-offset-4 hover:underline"
            onClick={() => close(false)}
          >
            {t('more')}
          </Link>
        </span>
      </span>
    </span>
  );
}
