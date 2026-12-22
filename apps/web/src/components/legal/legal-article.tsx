import { isLegalPageFinal, localize, type ContentFlagReader, type LegalPage, type Locale, type SiteConfig } from '@zarf/schemas';
import { FileWarning } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Container } from '@/components/ui/layout';
import { legalBodyContext, legalHrefResolver, resolveLegalBody } from '@/lib/legal-body';
import { Markdown } from '@/lib/markdown';

/**
 * One corporate/legal page (Z7, ADR-0024): its own H1 (the page title from the data), a
 * discreet draft notice until lawyer approval, version / effective date, the resolved body,
 * and optional page-specific blocks (company register, contact rows, local-data controls).
 */
export async function LegalArticle({
  page,
  site,
  flags,
  locale,
  before,
  children,
  wide = false,
}: {
  page: LegalPage;
  site: SiteConfig;
  flags: ContentFlagReader;
  locale: Locale;
  /** Rendered between the header and the body (e.g. contact rows). */
  before?: ReactNode;
  /** Rendered after the body (e.g. company register, local-data controls). */
  children?: ReactNode;
  /** Wider column for pages with a grid (contact). */
  wide?: boolean;
}) {
  const t = await getTranslations({ locale, namespace: 'legal' });
  const final = isLegalPageFinal(page);
  const body = resolveLegalBody(localize(page.body, locale), legalBodyContext(site, flags, locale));

  return (
    <Container className="py-14 sm:py-20">
      <article className={wide ? 'max-w-6xl' : 'max-w-3xl'} data-legal-slug={page.slug} data-review-status={page.reviewStatus}>
        <header className="mb-8">
          <h1 className="font-display text-4xl break-words sm:text-5xl">{localize(page.title, locale)}</h1>
          <p className="mt-3 text-sm text-muted">
            {t('version', { version: page.version })}
            {' · '}
            {page.effectiveDate ? t('effective', { date: page.effectiveDate }) : t('effectivePending')}
          </p>
          {!final && (
            <p role="note" data-testid="legal-draft-notice" className="mt-4 flex gap-2 rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>
                <strong className="font-semibold">{t('draftNotice')}</strong> {t('draftNoticeBody')}
              </span>
            </p>
          )}
        </header>
        {before}
        <div className={wide ? 'max-w-3xl' : undefined}>
          <Markdown source={body} locale={locale} resolveHref={legalHrefResolver(locale)} />
        </div>
        {children}
      </article>
    </Container>
  );
}
