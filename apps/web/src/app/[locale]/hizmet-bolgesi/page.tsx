import { localize, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HomeSection, SectionHeading } from '@/components/home/section-heading';
import { AssessmentCta } from '@/components/knowledge/assessment-cta';
import { BreadcrumbData } from '@/components/seo/breadcrumbs';
import { Container } from '@/components/ui/layout';
import { MoreLink } from '@/components/ui/more-link';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';
import { ROUTES } from '@/lib/site-links';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'serviceArea' });
  return pageMetadata({ locale, path: ROUTES.serviceAreas, title: t('metaTitle'), description: t('metaDescription') });
}

/** Service area (brand doc §1, §7; ADR-0027): the real scope at each distance on one page. */
export default async function ServiceAreaPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('serviceArea');
  const footer = await getTranslations('footer');
  const content = getContent();
  const area = content.getServiceArea();

  return (
    <>
      <BreadcrumbData locale={locale} trail={[{ name: footer('serviceAreas'), path: `${ROUTES.serviceAreas}/` }]} />
      <section className="border-b border-border">
        <Container className="py-12 sm:py-16">
          <h1 className="max-w-5xl font-display text-[2rem] leading-[1.1] break-words sm:text-5xl xl:text-6xl">{t('title')}</h1>
          <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{t('intro')}</p>
        </Container>
      </section>

      <HomeSection id="kapsam" labelledBy="scope-title">
        <Container>
          <SectionHeading id="scope-title" index={1} kicker={t('scopeKicker')} title={t('scopeTitle')} />
          <ul className="mt-10 border-t border-border">
            {area.levels.map((level) => (
              <li key={level.id} data-level={level.id} className="grid gap-3 border-b border-border py-6 lg:grid-cols-12 lg:gap-10">
                <div className="min-w-0 lg:col-span-5">
                  <h3 className="font-display text-2xl leading-tight break-words">{localize(level.title, locale)}</h3>
                  <p className="mt-1 text-sm font-semibold text-accent">{localize(level.scope, locale)}</p>
                </div>
                <p className="min-w-0 text-base lg:col-span-7">{localize(level.body, locale)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-base text-muted">
            <span className="font-semibold text-ink">{t('provinces')}:</span> {area.provinces.join(', ')}.
          </p>
        </Container>
      </HomeSection>

      <HomeSection id="kesif" labelledBy="work-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="work-title" index={2} kicker={t('workKicker')} title={t('workTitle')} />
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {(['remote', 'onSite'] as const).map((key) => (
              <div key={key} className="min-w-0">
                <h3 className="text-xl font-semibold break-words">{t(key)}</h3>
                <ul className="mt-3 divide-y divide-border border-y border-border-strong">
                  {area[key].map((item) => (
                    <li key={item.tr} className="py-3 text-base">
                      {localize(item, locale)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-base text-muted">{t('measurement')}</p>
          <MoreLink href={ROUTES.howWeWork} className="mt-2">
            {t('processLink')}
          </MoreLink>
        </Container>
      </HomeSection>

      <HomeSection id="hazirlik" labelledBy="prepare-title">
        <Container>
          <SectionHeading id="prepare-title" index={3} kicker={t('prepareKicker')} title={t('prepareTitle')} intro={t('prepareIntro')} />
          <dl className="mt-10 grid gap-x-10 border-t border-border sm:grid-cols-2">
            {area.prepare.map((item) => (
              <div key={item.title.tr} className="border-b border-border py-4">
                <dt className="text-lg font-semibold break-words">{localize(item.title, locale)}</dt>
                <dd className="mt-1 text-base text-muted">{localize(item.body, locale)}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-14 font-display text-2xl leading-tight break-words sm:text-3xl">{t('servicesTitle')}</h2>
          <ul className="mt-4">
            {content.listDoors().map((door) => (
              <li key={door.id}>
                <MoreLink href={`/${door.slug}`}>{localize(door.label, locale)}</MoreLink>
              </li>
            ))}
          </ul>
          <AssessmentCta />
        </Container>
      </HomeSection>
    </>
  );
}
