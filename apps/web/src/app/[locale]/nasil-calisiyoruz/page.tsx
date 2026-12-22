import { localize, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProcessDiagram } from '@/components/home/process-diagram';
import { HomeSection, SectionHeading } from '@/components/home/section-heading';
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
  const t = await getTranslations({ locale, namespace: 'processPage' });
  return pageMetadata({ locale, path: ROUTES.howWeWork, title: t('metaTitle'), description: t('metaDescription') });
}

/** The 7-step process (brief §6.3) and the measurement and performance approach (brief §7), ADR-0025. */
export default async function HowWeWorkPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('processPage');
  const home = await getTranslations('home.process');
  const door = await getTranslations('door');
  const process = getContent().getWorkProcess();
  const { steps, phases, measurement } = process;

  return (
    <>
      <section className="border-b border-border">
        <Container className="py-12 sm:py-16">
          <h1 className="font-display text-4xl leading-tight break-words sm:text-5xl xl:text-6xl">{home('title')}</h1>
          <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{home('intro')}</p>
          <div className="mt-12">
            <ProcessDiagram process={process} locale={locale} titleAs="p" />
          </div>
        </Container>
      </section>

      <HomeSection id="adimlar" labelledBy="steps-title">
        <Container>
          <SectionHeading id="steps-title" index={1} kicker={t('stepsKicker')} title={t('stepsTitle')} />
          <ol className="mt-10 border-t border-border">
            {steps.map((step, i) => (
              <li key={step.id} data-step={step.id} className="grid gap-3 border-b border-border py-6 lg:grid-cols-12 lg:gap-10">
                <div className="min-w-0 lg:col-span-4">
                  <p className="text-sm font-semibold text-accent">
                    <span aria-hidden="true" className="tabular-nums">
                      {i + 1} ·{' '}
                    </span>
                    {localize(phases[step.phase], locale)}
                  </p>
                  <h3 className="mt-1 font-display text-2xl leading-tight break-words">{localize(step.title, locale)}</h3>
                  {step.conditional && <p className="mt-2 inline-block border border-dashed border-border-strong px-2 py-0.5 text-sm">{t('conditional')}</p>}
                </div>
                <p className="min-w-0 text-base lg:col-span-5">{localize(step.detail, locale)}</p>
                <dl className="min-w-0 border-l-2 border-accent pl-4 lg:col-span-3">
                  <dt className="text-sm font-semibold">{t('output')}</dt>
                  <dd className="mt-1 text-base text-muted">{localize(step.output, locale)}</dd>
                </dl>
              </li>
            ))}
          </ol>
        </Container>
      </HomeSection>

      <HomeSection id="olcum" labelledBy="measure-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="measure-title" index={2} kicker={t('measureKicker')} title={t('measureTitle')} />
          <p data-testid="not-accredited" className="mt-8 max-w-4xl border-l-4 border-accent pl-5 text-lg font-medium sm:text-xl">
            {localize(measurement.statement, locale)}
          </p>
          <div className="mt-10 grid gap-10 border-t border-border-strong pt-6 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border-strong">
            {measurement.types.map((type) => (
              <article key={type.kind} aria-labelledby={`measure-${type.kind}`} className="min-w-0 md:px-8 md:first:pl-0 md:last:pr-0">
                <h3 id={`measure-${type.kind}`} className="font-display text-2xl leading-tight break-words">
                  {localize(type.title, locale)}
                </h3>
                <dl className="mt-4 space-y-4 text-base">
                  {(['who', 'use', 'limit'] as const).map((key) => (
                    <div key={key}>
                      <dt className="text-sm font-semibold">{t(key)}</dt>
                      <dd className="mt-0.5 text-muted">{localize(type[key], locale)}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>

          <h3 className="mt-16 font-display text-2xl leading-tight break-words sm:text-3xl">{t('principlesTitle')}</h3>
          <dl className="mt-6 grid gap-x-10 border-t border-border sm:grid-cols-2">
            {measurement.principles.map((item) => (
              <div key={item.title.tr} className="border-b border-border py-4">
                <dt className="text-lg font-semibold break-words">{localize(item.title, locale)}</dt>
                <dd className="mt-1 text-base text-muted">{localize(item.body, locale)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-16 grid gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-5">
              <h3 className="font-display text-2xl leading-tight break-words sm:text-3xl">{t('contractTitle')}</h3>
              <p className="mt-3 text-base text-muted">{t('contractBody')}</p>
            </div>
            <ul className="min-w-0 divide-y divide-border border-y border-border lg:col-span-7">
              {measurement.contract.map((item) => (
                <li key={item.tr} className="py-3 text-base">
                  {localize(item, locale)}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </HomeSection>

      <section aria-labelledby="closing-title" className="py-14 sm:py-20">
        <Container>
          <h2 id="closing-title" className="font-display text-3xl leading-tight break-words sm:text-4xl">
            {t('closingTitle')}
          </h2>
          <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{t('closingBody')}</p>
          <div className="mt-6 flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-center">
            <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'lg', 'h-auto min-h-13 py-3 text-center')}>
              {door('ctaButton')}
            </Link>
            <MoreLink href={ROUTES.systems}>{t('systemsLink')}</MoreLink>
          </div>
        </Container>
      </section>
    </>
  );
}
