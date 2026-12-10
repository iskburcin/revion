'use client';

import { ChevronDown, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/layout';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from './locale-switcher';
import { ThemeToggle } from './theme-toggle';

const NAV = [
  { href: '/', key: 'home' },
  { href: '/blog', key: 'blog' },
  { href: '/iletisim', key: 'contact' },
] as const;

export interface HeaderSolution {
  readonly id: string;
  readonly slug: string;
  readonly icon: string;
  readonly label: string;
  readonly teaser: string;
}

/** Sticky header with a "Solutions" mega menu (desktop) and a drill-down list (mobile). */
export function Header({ solutions = [] }: { solutions?: HeaderSolution[] }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const solutionActive = solutions.some((s) => pathname.startsWith(`/${s.slug}`));

  useEffect(() => {
    if (!solutionsOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSolutionsOpen(false);
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setSolutionsOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [solutionsOpen]);

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={isActive(href) ? 'page' : undefined}
      className={cn('rounded-full px-4 py-2 text-sm transition', isActive(href) ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink')}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
        {t('skip')}
      </a>
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0" aria-label="Revion">
          <Logo />
        </Link>

        <nav aria-label={t('primary')} className="hidden md:block">
          <ul className="flex items-center gap-1">
            <li>{navLink('/', t('home'))}</li>
            {solutions.length > 0 && (
              <li ref={menuRef} className="relative">
                <button
                  type="button"
                  aria-expanded={solutionsOpen}
                  aria-controls="solutions-menu"
                  onClick={() => setSolutionsOpen((v) => !v)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm transition',
                    solutionActive || solutionsOpen ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  {t('solutions')}
                  <ChevronDown className={cn('h-4 w-4 transition', solutionsOpen && 'rotate-180')} aria-hidden="true" />
                </button>
                {solutionsOpen && (
                  <div
                    id="solutions-menu"
                    className="absolute top-full left-1/2 mt-3 w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 rounded-3xl border border-border bg-surface p-3 shadow-card"
                  >
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {solutions.map((s) => (
                        <li key={s.id}>
                          <Link
                            href={`/${s.slug}`}
                            onClick={() => setSolutionsOpen(false)}
                            className="flex h-full gap-3 rounded-2xl p-3 transition hover:bg-surface-2"
                          >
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
            {NAV.filter((n) => n.href !== '/').map((item) => (
              <li key={item.key}>{navLink(item.href, t(item.key))}</li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <LocaleSwitcher />
          <ThemeToggle />
          <Link href="/on-analiz" className={buttonClasses('primary', 'sm', 'hidden lg:inline-flex')}>
            {t('cta')}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2 md:hidden"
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
        <nav id="mobile-nav" aria-label={t('primary')} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border md:hidden">
          <Container className="py-3">
            <ul className="flex flex-col">
              {NAV.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className="block rounded-lg px-3 py-3 text-base hover:bg-surface-2"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
            {solutions.length > 0 && (
              <>
                <p className="mt-2 px-3 text-xs font-semibold tracking-wide text-muted uppercase">{t('solutions')}</p>
                <ul className="mt-1 flex flex-col">
                  {solutions.map((s) => (
                    <li key={s.id}>
                      <Link
                        href={`/${s.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 hover:bg-surface-2"
                      >
                        <Icon name={s.icon} className="h-5 w-5 shrink-0 text-accent" />
                        <span className="text-base">{s.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Container>
        </nav>
      )}
    </header>
  );
}
