'use client';

import { LOCALES, type Locale } from '@revion/schemas';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** Switches language while staying on the same page (slugs are shared across locales). */
export function LocaleSwitcher() {
  const t = useTranslations('locale');
  const current = useLocale() as Locale;
  const pathname = usePathname();

  return (
    <nav aria-label={t('switch')} className="flex items-center rounded-full border border-border p-0.5 text-xs font-semibold">
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          hrefLang={locale}
          aria-current={locale === current ? 'true' : undefined}
          aria-label={t(locale)}
          className={cn(
            'rounded-full px-2.5 py-1.5 uppercase transition',
            locale === current ? 'bg-ink text-bg' : 'text-muted hover:text-ink',
          )}
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
