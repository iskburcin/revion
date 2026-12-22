'use client';

import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { Link, usePathname } from '@/i18n/navigation';
import { ROUTES } from '@/lib/site-links';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from './locale-switcher';
import { ThemeToggle } from './theme-toggle';

/**
 * Top menu for the ZARF IA (brand doc §5, ADR-0022): "Hizmetler" (the three service
 * doors, a dropdown rendered separately), then these links. "Yapı tipine göre" left the
 * main menu; those pages stay reachable from the footer and the door pages.
 */
export const PRIMARY_NAV = [
  { href: ROUTES.howWeWork, key: 'howWeWork' },
  { href: ROUTES.knowledge, key: 'knowledge' },
  { href: ROUTES.contact, key: 'contact' },
] as const;

export interface HeaderService {
  readonly id: string;
  readonly slug: string;
  readonly label: string;
  /** Sub-items (door scope), shown in the desktop dropdown. */
  readonly scope?: readonly string[];
}

/** Sub-items per service in the dropdown; the door page lists the rest. */
const DROPDOWN_SCOPE_ITEMS = 4;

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
 * Sticky site header: "Hizmetler" dropdown (three doors, Mekanik ve Endüstriyel first
 * and widest) + the menu and the pre-assessment button from `lg`; a full-height
 * drawer below `lg`.
 */
export function Header({ services = [] }: { services?: HeaderService[] }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => !href.includes('#') && (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const serviceActive = services.some((s) => pathname.startsWith(`/${s.slug}`));

  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const closeServices = useCallback(() => {
    setServicesOpen(false);
    // Escape / outside click: give focus back to the toggle unless it already moved elsewhere.
    if (menuRef.current?.contains(document.activeElement)) servicesButtonRef.current?.focus();
  }, []);
  const closeDrawer = useCallback(() => setOpen(false), []);
  useDismiss(servicesOpen, closeServices, menuRef);
  useDismiss(open, closeDrawer, drawerRef);

  // A navigation closes both menus (state adjusted during render, no effect needed).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
    setServicesOpen(false);
  }

  const close = () => {
    setOpen(false);
    setServicesOpen(false);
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
              {services.length > 0 && (
                <li
                  ref={menuRef}
                  className="relative"
                  // Tabbing out of the dropdown closes it.
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setServicesOpen(false);
                  }}
                >
                  <button
                    ref={servicesButtonRef}
                    type="button"
                    aria-expanded={servicesOpen}
                    aria-controls="services-menu"
                    onClick={() => setServicesOpen((v) => !v)}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-sm whitespace-nowrap transition xl:px-4',
                      serviceActive || servicesOpen ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                    )}
                  >
                    {t('services')}
                    <ChevronDown className={cn('h-4 w-4 transition', servicesOpen && 'rotate-180')} aria-hidden="true" />
                  </button>
                  {servicesOpen && (
                    <div
                      id="services-menu"
                      className="absolute top-full left-0 mt-3 w-[min(48rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-2 shadow-card"
                    >
                      <ul className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] divide-x divide-border">
                        {services.map((s, i) => (
                          <li key={s.id} className="min-w-0 p-2">
                            <Link
                              href={`/${s.slug}`}
                              onClick={close}
                              aria-current={pathname.startsWith(`/${s.slug}`) ? 'page' : undefined}
                              className={cn(
                                'group flex min-h-11 items-start gap-2 rounded-xl p-2 transition hover:bg-surface-2',
                                i === 0 && 'border-t-2 border-accent',
                              )}
                            >
                              <span aria-hidden="true" className="pt-0.5 text-xs font-semibold text-accent tabular-nums">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                              <span className="min-w-0 flex-1 text-sm font-semibold text-ink">{s.label}</span>
                              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                            </Link>
                            {s.scope && s.scope.length > 0 && (
                              <ul className="mt-1 space-y-1 px-2 pb-1 text-xs text-muted">
                                {s.scope.slice(0, DROPDOWN_SCOPE_ITEMS).map((item) => (
                                  <li key={item} className="break-words">
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={ROUTES.systems}
                        onClick={close}
                        aria-current={isActive(ROUTES.systems) ? 'page' : undefined}
                        className="mt-1 flex min-h-11 items-center gap-3 border-t border-border px-4 py-2 text-sm hover:text-accent"
                      >
                        <span className="font-semibold">{t('systems')}</span>
                        <span className="min-w-0 flex-1 text-xs text-muted">{t('systemsHint')}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      </Link>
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

              {services.length > 0 && (
                <>
                  <p className="mt-6 px-3 text-xs font-semibold tracking-wide text-muted uppercase">{t('services')}</p>
                  <ul className="mt-1">
                    {services.map((s, i) => (
                      <li key={s.id}>
                        <Link
                          href={`/${s.slug}`}
                          onClick={close}
                          aria-current={pathname.startsWith(`/${s.slug}`) ? 'page' : undefined}
                          className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 hover:bg-surface-2"
                        >
                          <span aria-hidden="true" className="w-5 shrink-0 text-sm font-semibold text-accent tabular-nums">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className={cn('text-base break-words', i === 0 && 'font-semibold')}>{s.label}</span>
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link
                        href={ROUTES.systems}
                        onClick={close}
                        aria-current={isActive(ROUTES.systems) ? 'page' : undefined}
                        className="flex min-h-12 items-center rounded-xl py-2 pr-3 pl-11 text-base hover:bg-surface-2"
                      >
                        {t('systems')}
                      </Link>
                    </li>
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
