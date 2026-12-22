import { buildingTypeLabels } from '@zarf/content';
import { localize, type Locale } from '@zarf/schemas';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Ruler } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BreadcrumbData } from '@/components/seo/breadcrumbs';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Container, Section } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { BUILDING_TYPES_PATH, buildingTypePath, buildingTypeStaticParams, preAnalysisHref } from '@/lib/building-types';
import { getContent } from '@/lib/content/static-repository';
import { asset } from '@/lib/paths';
import { pageMetadata } from '@/lib/seo';
import { doorTheme } from '@/lib/door-theme';

type Params = Promise<{ locale: Locale; slug: string }>;

export function generateStaticParams() {
  return buildingTypeStaticParams(getContent());
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = getContent().getBuildingTypeBySlug(slug);
  if (!page) return {};
  return pageMetadata({
    locale,
    path: buildingTypePath(page),
    title: localize(page.seo.title, locale),
    description: localize(page.seo.description, locale),
  });
}

/**
 * One building type (brief v3 §6): where the problem appears → solution direction →
 * watch-outs → when measurement is needed → pre-analysis form with `?yapi=<key>`.
 */
export default async function BuildingTypePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const page = content.getBuildingTypeBySlug(slug);
  if (!page) notFound();
  const t = await getTranslations('buildingTypes');
  const l = (value: Parameters<typeof localize>[0]) => localize(value, locale);
  const label = l(buildingTypeLabels[page.id]);
  const doors = page.relatedDoors.map((id) => content.getDoor(id));
  const others = content.listBuildingTypes().filter((other) => other.id !== page.id);
  const cta = preAnalysisHref(page.id);

  return (
    <div data-building-type={page.id}>
      <BreadcrumbData
        locale={locale}
        trail={[
          { name: t('index.title'), path: `${BUILDING_TYPES_PATH}/` },
          { name: label, path: `${buildingTypePath(page)}/` },
        ]}
      />
      <section className="border-b border-border">
        <Container className="py-12 sm:py-20">
          <Link href={BUILDING_TYPES_PATH} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('backToIndex')}
          </Link>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wide text-accent uppercase">
            <Icon name={page.icon} className="h-5 w-5" />
            <span className="break-words">{label}</span>
          </p>
          <h1 className="max-w-3xl font-display text-3xl leading-tight break-words sm:text-5xl">{l(page.title)}</h1>
          {page.examples && <p className="mt-4 text-muted sm:text-lg">{l(page.examples)}</p>}
          <Link href={cta} className={buttonClasses('primary', 'lg', 'mt-8 w-full sm:w-auto')} data-testid="building-type-cta">
            {t('ctaButton')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <article aria-labelledby="problem-title" className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
            <h2 id="problem-title" className="font-display text-2xl leading-tight sm:text-3xl">{t('problemTitle')}</h2>
            <p className="mt-4 break-words">{l(page.problem)}</p>
          </article>

          <article aria-labelledby="solution-title" className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
            <h2 id="solution-title" className="font-display text-2xl leading-tight sm:text-3xl">{t('solutionTitle')}</h2>
            <ul className="mt-4 space-y-2">
              {page.solutionDirection.map((item) => (
                <li key={item.tr} className="flex gap-2 break-words">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {l(item)}
                </li>
              ))}
            </ul>
          </article>

          {page.watchOuts.length > 0 && (
            <article aria-labelledby="watch-title" className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
              <h2 id="watch-title" className="font-display text-2xl leading-tight sm:text-3xl">{t('watchOutsTitle')}</h2>
              <ul className="mt-4 space-y-3">
                {page.watchOuts.map((item) => (
                  <li key={item.tr} className="flex gap-2 break-words">
                    <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    {l(item)}
                  </li>
                ))}
              </ul>
            </article>
          )}

          <article aria-labelledby="measure-title" className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
            <h2 id="measure-title" className="flex items-start gap-2 font-display text-2xl leading-tight sm:text-3xl">
              <Ruler className="mt-1 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
              {t('measurementTitle')}
            </h2>
            <p className="mt-4 break-words">{t('measurementBody')}</p>
            {page.measurementNote && <p className="mt-3 break-words">{l(page.measurementNote)}</p>}
          </article>
        </div>

        {page.diagram && (
          <figure className="mt-8 rounded-2xl border border-border bg-surface p-4">
            {/* Plain <img>: the static export has no image optimiser; asset() adds the base path. */}
            <img
              src={page.diagram.src.startsWith('/') ? asset(page.diagram.src) : page.diagram.src}
              alt={l(page.diagram.alt)}
              width={page.diagram.width}
              height={page.diagram.height}
              className="h-auto max-w-full"
            />
            <figcaption className="mt-2 text-xs font-medium tracking-wide text-muted uppercase">{t('exampleDiagram')}</figcaption>
          </figure>
        )}

        <div className="mt-8 max-w-3xl space-y-2 text-sm text-muted">
          <p>{t('approach')}</p>
          <p>{t('disclaimer')}</p>
        </div>
      </Section>

      <Section id="doors" title={t('doorsTitle')} className="bg-surface-2/60">
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {doors.map((door) => (
            <li key={door.id} {...doorTheme(door.id)}>
              <Link
                href={`/${door.slug}`}
                className="group flex h-full min-h-16 items-center gap-4 rounded-2xl border border-border bg-surface p-5 transition hover:border-(--door)"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-(--door)">
                  <Icon name={door.icon} className="h-5 w-5" />
                </span>
                <span className="flex-1 font-semibold break-words">{l(door.label)}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="others" title={t('othersTitle')}>
        <ul className="flex flex-wrap gap-3">
          {others.map((other) => (
            <li key={other.id}>
              <Link
                href={buildingTypePath(other)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium hover:border-accent"
              >
                <Icon name={other.icon} className="h-4 w-4 text-accent" />
                {l(buildingTypeLabels[other.id])}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Container className="pb-16">
        <div className="rounded-3xl bg-ink px-6 py-10 text-center text-bg sm:px-16 sm:py-12">
          <h2 className="font-display text-2xl break-words sm:text-3xl">{t('ctaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-80">{t('ctaBody')}</p>
          <Link href={cta} className={buttonClasses('primary', 'lg', 'mt-8 w-full sm:w-auto')}>
            {t('ctaButton')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
