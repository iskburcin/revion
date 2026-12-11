'use client';

import type { Locale } from '@revion/schemas';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { visibleLocales } from '@/lib/site-flags';
import { cn } from '@/lib/utils';

/**
 * Switches language while staying on the same page (slugs are shared across locales).
 * Renders nothing while only one locale is offered (EN hidden, brief v3 §12a).
 */
export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations('locale');
  const current = useLocale() as Locale;
  const pathname = usePathname();
  const locales = visibleLocales(current);
  if (locales.length < 2) return null;

  return (
    <nav aria-label={t('switch')} className={cn('flex items-center rounded-full border border-border p-0.5 text-xs font-semibold', className)}>
      {locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          hrefLang={locale}
          aria-current={locale === current ? 'true' : undefined}
          aria-label={t(locale)}
          className={cn(
            'inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-2.5 uppercase transition',
            locale === current ? 'bg-ink text-bg' : 'text-muted hover:text-ink',
          )}
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
