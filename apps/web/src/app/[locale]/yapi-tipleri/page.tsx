import { buildingTypeLabels, buildingTypeUnknownHint } from '@revion/content';
import { localize, type Locale } from '@revion/schemas';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BuildingTypeMatrix } from '@/components/building-types/building-type-matrix';
import { Icon } from '@/components/ui/icon';
import { Container, Section } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { BUILDING_TYPES_PATH, buildingTypePath, preAnalysisHref } from '@/lib/building-types';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'buildingTypes.index' });
  return pageMetadata({ locale, path: BUILDING_TYPES_PATH, title: t('title'), description: t('seoDescription') });
}

/** Brief v3 §6: six building-type cards plus the "Bilmiyorum" hint, then the §5.3 matrix. */
export default async function BuildingTypesIndexPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('buildingTypes');
  const pages = getContent().listBuildingTypes();
  const l = (value: Parameters<typeof localize>[0]) => localize(value, locale);

  return (
    <>
      <section className="border-b border-border">
        <Container className="py-12 sm:py-20">
          <h1 className="max-w-3xl font-display text-3xl leading-tight break-words sm:text-5xl">{t('index.title')}</h1>
          <p className="mt-4 max-w-2xl text-muted sm:text-lg">{t('index.subtitle')}</p>
        </Container>
      </section>

      <Section id="types" title={t('index.listTitle')}>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pages.map((page) => (
            <li key={page.id} data-building-type={page.id}>
              <Link
                href={buildingTypePath(page)}
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition hover:border-accent focus-visible:border-accent sm:p-6"
              >
                <span className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-accent">
                    <Icon name={page.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-semibold break-words">{l(buildingTypeLabels[page.id])}</span>
                </span>
                <span className="mt-3 flex-1 text-sm break-words text-muted">{l(page.summary.problem)}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
                  {t('index.cardCta')}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
          <li data-building-type="unknown">
            <div className="flex h-full flex-col rounded-2xl border border-dashed border-border bg-surface-2/60 p-5 sm:p-6">
              <span className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-muted">
                  <Icon name="circle-help" className="h-6 w-6" />
                </span>
                <span className="font-semibold">{t('index.unknownTitle')}</span>
              </span>
              <p className="mt-3 flex-1 text-sm break-words text-muted">{l(buildingTypeUnknownHint)}</p>
              <Link href={preAnalysisHref('unknown')} className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent">
                {t('index.unknownCta')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </li>
        </ul>
      </Section>

      <section className="bg-surface-2/60 py-14 sm:py-20">
        <Container>
          <BuildingTypeMatrix locale={locale} />
        </Container>
      </section>
    </>
  );
}
