import type { Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { absoluteUrl, asset } from '@/lib/paths';

/**
 * "301-like" page for a retired URL on static hosting (same pattern as the retired door
 * slugs, ADR-0021): meta refresh (React hoists it into <head>; no inline script, CSP
 * friendly), canonical to the new page, noindex, and a visible link.
 * `path` is locale-relative with a trailing slash; it comes from content, never from the URL.
 */
export interface RedirectTarget {
  readonly locale: Locale;
  readonly path: string;
  /** Title of the new page. */
  readonly label: string;
}

export function staticRedirectMetadata({ locale, path, label }: RedirectTarget): Metadata {
  const url = absoluteUrl(`/${locale}${path}`);
  return {
    title: label,
    robots: { index: false, follow: true },
    alternates: { canonical: url },
    // Old shared links preview the new page, not the home page.
    openGraph: { title: label, url, siteName: 'ZARF Akustik', images: [{ url: absoluteUrl('/og-image.png'), width: 1200, height: 630 }] },
  };
}

export async function StaticRedirect({ locale, path, label }: RedirectTarget) {
  const t = await getTranslations({ locale, namespace: 'knowledge.moved' });
  return (
    <Container className="py-16">
      <meta httpEquiv="refresh" content={`0; url=${asset(`/${locale}${path}`)}`} />
      <h1 className="font-display text-3xl break-words">{t('title')}</h1>
      <p className="mt-4 max-w-2xl text-muted">{t('body')}</p>
      <Link href={path} className="mt-6 inline-flex min-h-11 items-center font-semibold break-words text-accent underline">
        {label}
      </Link>
    </Container>
  );
}
