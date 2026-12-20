import { localize, type Door, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { absoluteUrl, asset } from '@/lib/paths';

/**
 * Redirect page for a retired door URL (ADR-0021). Static hosting has no server
 * redirects, so this is a "301-like" page: meta refresh (React hoists it into <head>;
 * no inline script, CSP friendly), canonical to the new door, noindex, and a visible link.
 * Query strings (`?senaryo=`) are not carried over: the new door page starts clean.
 */

/** Path of the new page, locale-relative (`/yapi-akustigi` or `/yapi-akustigi/kesif`). */
export function legacyTargetPath(door: Pick<Door, 'slug'>, subPath = ''): string {
  return `/${door.slug}${subPath}`;
}

export function legacyRedirectMetadata(locale: Locale, door: Door, subPath = ''): Metadata {
  return {
    title: localize(door.label, locale),
    robots: { index: false, follow: true },
    alternates: { canonical: absoluteUrl(`/${locale}${legacyTargetPath(door, subPath)}/`) },
  };
}

export async function LegacyDoorRedirect({ locale, door, subPath = '' }: { locale: Locale; door: Door; subPath?: string }) {
  const t = await getTranslations({ locale, namespace: 'door' });
  const path = legacyTargetPath(door, subPath);
  const target = asset(`/${locale}${path}/`);
  return (
    <Container className="py-16">
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <h1 className="font-display text-3xl break-words">{t('movedTitle')}</h1>
      <p className="mt-4 max-w-2xl text-muted">{t('movedBody', { door: localize(door.label, locale) })}</p>
      <Link href={`${path}/`} className="mt-6 inline-flex min-h-11 items-center font-semibold text-accent underline">
        {localize(door.label, locale)}
      </Link>
    </Container>
  );
}
