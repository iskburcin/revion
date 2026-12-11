'use client';

import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/layout';
import { Link, usePathname } from '@/i18n/navigation';
import { ROUTES } from '@/lib/site-links';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from './locale-switcher';
import { ThemeToggle } from './theme-toggle';

/** Top menu after brief v3 §4.1 (Çözümler is the dropdown, rendered separately). */
export const PRIMARY_NAV = [
  { href: ROUTES.buildingTypes, key: 'buildingTypes' },
  { href: ROUTES.howWeWork, key: 'howWeWork' },
  { href: ROUTES.knowledge, key: 'knowledge' },
  { href: ROUTES.contact, key: 'contact' },
] as const;

export interface HeaderSolution {
  readonly id: string;
  readonly slug: string;
  readonly icon: string;
  readonly label: string;
  readonly teaser: string;
}

/** Closes a popup on Escape and on a click outside `ref`. */
function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open, close, ref]);
}

/**
 * Sticky site header: "Çözümler" dropdown + the brief v3 §4.1 menu and the
 * "Ücretsiz ön analiz" button from `lg`; a full-height drawer below `lg`.
 */
export function Header({ solutions = [] }: { solutions?: HeaderSolution[] }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => !href.includes('#') && (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const solutionActive = solutions.some((s) => pathname.startsWith(`/${s.slug}`));

  useDismiss(solutionsOpen, () => setSolutionsOpen(false), menuRef);
  useDismiss(open, () => setOpen(false), drawerRef);

  // A navigation closes both menus (state adjusted during render, no effect needed).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
    setSolutionsOpen(false);
  }

  const close = () => {
    setOpen(false);
    setSolutionsOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
        {t('skip')}
      </a>
      <div ref={drawerRef}>
        <Container className="flex h-16 items-center justify-between gap-2 xl:gap-3">
          <Link href="/" className="inline-flex min-h-11 shrink-0 items-center" aria-label={t('homeLabel')}>
            <Logo />
          </Link>

          <nav aria-label={t('primary')} className="hidden lg:block">
            <ul className="flex items-center">
              {solutions.length > 0 && (
                <li ref={menuRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={solutionsOpen}
                    aria-controls="solutions-menu"
                    onClick={() => setSolutionsOpen((v) => !v)}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-sm whitespace-nowrap transition xl:px-4',
                      solutionActive || solutionsOpen ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                    )}
                  >
                    {t('solutions')}
                    <ChevronDown className={cn('h-4 w-4 transition', solutionsOpen && 'rotate-180')} aria-hidden="true" />
                  </button>
                  {solutionsOpen && (
                    <div
                      id="solutions-menu"
                      className="absolute top-full left-0 mt-3 w-[min(46rem,calc(100vw-2rem))] rounded-3xl border border-border bg-surface p-3 shadow-card"
                    >
                      <ul className="grid gap-1 sm:grid-cols-2">
                        {solutions.map((s) => (
                          <li key={s.id}>
                            <Link href={`/${s.slug}`} onClick={close} className="flex h-full gap-3 rounded-2xl p-3 transition hover:bg-surface-2">
                              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-accent">
                                <Icon name={s.icon} className="h-5 w-5" />
                              </span>
                              <span>
                                <span className="block text-sm font-semibold text-ink">{s.label}</span>
                                <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{s.teaser}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              )}
              {PRIMARY_NAV.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 items-center rounded-full px-2.5 text-sm whitespace-nowrap transition xl:px-4',
                      isActive(item.href) ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                    )}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-1 xl:gap-1.5">
            <LocaleSwitcher className="hidden sm:flex" />
            <ThemeToggle />
            <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'md', 'hidden px-4 whitespace-nowrap lg:inline-flex xl:px-5')}>
              {t('cta')}
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t('close') : t('menu')}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </Container>

        {open && (
          <nav
            id="mobile-nav"
            aria-label={t('primary')}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-border bg-bg lg:hidden"
          >
            <Container className="pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
              <Link href={ROUTES.preAnalysis} onClick={close} className={buttonClasses('primary', 'lg', 'w-full')}>
                {t('cta')}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>

              {solutions.length > 0 && (
                <>
                  <p className="mt-6 px-3 text-xs font-semibold tracking-wide text-muted uppercase">{t('solutions')}</p>
                  <ul className="mt-1 grid sm:grid-cols-2">
                    {solutions.map((s) => (
                      <li key={s.id}>
                        <Link
                          href={`/${s.slug}`}
                          onClick={close}
                          aria-current={pathname.startsWith(`/${s.slug}`) ? 'page' : undefined}
                          className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 hover:bg-surface-2"
                        >
                          <Icon name={s.icon} className="h-5 w-5 shrink-0 text-accent" />
                          <span className="text-base break-words">{s.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <ul className="mt-4 flex flex-col border-t border-border pt-4">
                {PRIMARY_NAV.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className="flex min-h-12 items-center rounded-xl px-3 text-base hover:bg-surface-2"
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
              <LocaleSwitcher className="mt-4 w-max sm:hidden" />
            </Container>
          </nav>
        )}
      </div>
    </header>
  );
}
