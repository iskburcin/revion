import { localize, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Terms } from '@/components/door/door-blocks';
import { SystemFigure } from '@/components/systems/system-figure';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { MoreLink } from '@/components/ui/more-link';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';
import { ROUTES } from '@/lib/site-links';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'systems' });
  return pageMetadata({ locale, path: ROUTES.systems, title: t('metaTitle'), description: t('metaDescription') });
}

/** The eight section drawings of brand doc §5.4 with short explanations (ADR-0025). */
export default async function TechnicalSystemsPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('systems');
  const drawings = await getTranslations('drawings');
  const door = await getTranslations('door');
  const content = getContent();
  const systems = content.listTechnicalSystems();
  const doors = content.listDoors();

  return (
    <>
      <section className="border-b border-border">
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <h1 className="font-display text-4xl leading-tight break-words sm:text-5xl xl:text-6xl">{t('title')}</h1>
            <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{t('intro')}</p>
            <p className="mt-4 max-w-2xl text-base text-muted sm:text-sm">{t('legend')}</p>
          </div>
          <nav aria-label={t('indexLabel')} className="min-w-0 lg:col-span-5">
            <ol className="border-t border-border">
              {systems.map((system, i) => (
                <li key={system.id} className="border-b border-border">
                  <a href={`#${system.slug}`} className="flex min-h-11 items-center gap-4 py-2 text-base font-medium hover:text-accent">
                    <span aria-hidden="true" className="w-6 shrink-0 text-sm font-semibold text-accent tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 break-words">{localize(system.title, locale)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Container>
      </section>

      <Container>
        {systems.map((system, i) => (
          <article
            key={system.id}
            id={system.slug}
            aria-labelledby={`${system.slug}-title`}
            data-system={system.id}
            className="scroll-mt-20 border-b border-border py-12 last:border-b-0 sm:py-16"
          >
            <h2 id={`${system.slug}-title`} className="flex items-baseline gap-4 font-display text-2xl leading-tight sm:text-4xl">
              <span aria-hidden="true" className="shrink-0 text-base font-semibold text-accent tabular-nums sm:text-lg">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 break-words">{localize(system.title, locale)}</span>
            </h2>
            <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
              <SystemFigure drawing={system.drawing} locale={locale} caption={drawings('caption')} className="lg:col-span-7" />
              <div className="min-w-0 lg:col-span-5">
                <dl className="space-y-5 text-base">
                  <div>
                    <dt className="text-sm font-semibold text-accent">{t('purpose')}</dt>
                    <dd className="mt-1 sm:text-lg">{localize(system.purpose, locale)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-accent">{t('principle')}</dt>
                    <dd className="mt-1">{localize(system.principle, locale)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-accent">{t('watchOuts')}</dt>
                    <dd className="mt-1">
                      <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
                        {system.watchOuts.map((item) => (
                          <li key={item.tr}>{localize(item, locale)}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div className="border-l-2 border-border-strong pl-4">
                    <dt className="text-sm font-semibold">{t('limit')}</dt>
                    <dd className="mt-1 text-muted">{localize(system.limit, locale)}</dd>
                  </div>
                </dl>
                <Terms terms={system.terms} locale={locale} className="mt-5" />
                <div className="mt-5 border-t border-border pt-3">
                  <h3 className="text-sm font-semibold">{t('usedIn')}</h3>
                  <ul>
                    {doors
                      .filter((d) => system.doors.includes(d.id))
                      .map((d) => (
                        <li key={d.id}>
                          <MoreLink href={`/${d.slug}`}>{localize(d.label, locale)}</MoreLink>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        ))}
      </Container>

      <section aria-labelledby="closing-title" className="bg-surface-2/60 py-14 sm:py-20">
        <Container>
          <h2 id="closing-title" className="font-display text-3xl leading-tight break-words sm:text-4xl">
            {t('closingTitle')}
          </h2>
          <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{t('closingBody')}</p>
          <div className="mt-6 flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-center">
            <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'lg', 'h-auto min-h-13 py-3 text-center')}>
              {door('ctaButton')}
            </Link>
            <MoreLink href={ROUTES.howWeWork}>{t('processLink')}</MoreLink>
          </div>
        </Container>
      </section>
    </>
  );
}
