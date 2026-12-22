import type { Locale } from '@zarf/schemas';
import { getTranslations } from 'next-intl/server';
import { breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from './json-ld';

/**
 * Breadcrumb data for a page below the home page (ADR-0027). The visible counterpart is the
 * page's own back link; `trail` holds the steps after "home", the page itself last.
 */
export async function BreadcrumbData({ locale, trail }: { locale: Locale; trail: readonly { name: string; path: string }[] }) {
  const nav = await getTranslations({ locale, namespace: 'nav' });
  return <JsonLd data={breadcrumbJsonLd(locale, [{ name: nav('home'), path: '/' }, ...trail])} />;
}
