import { BUILDING_TYPES, LOCALES, localize, type BuildingType, type Locale, type LocalizedString } from '@zarf/schemas';
import { ArrowLeft, ArrowRight, Check, Clock, Info } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PostCard } from '@/components/blog/post-card';
import { BuildingTypeMatrix } from '@/components/building-types/building-type-matrix';
import { PromiseBox, SolutionLayers } from '@/components/door/door-blocks';
import { LegacyDoorRedirect, legacyRedirectMetadata } from '@/components/door/legacy-door-redirect';
import { DoorDiagramFigure } from '@/components/door/door-diagram';
import {
  BuildingSelector,
  DoorFormLink,
  ScenarioCards,
  VariantText,
} from '@/components/door/door-interactive';
import { TermLink } from '@/components/door/term-link';
import { FaqList } from '@/components/faq/faq-list';
import { MobileActionBar } from '@/components/layout/mobile-action-bar';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Card, Container, Section } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { doorTheme } from '@/lib/door-theme';

type Params = Promise<{ locale: Locale; door: string }>;

export function generateStaticParams() {
  const content = getContent();
  // Current doors plus a redirect page for each retired door slug (ADR-0021).
  const slugs = [...content.listDoors().map((door) => door.slug), ...content.listLegacyDoorSlugs()];
  return LOCALES.flatMap((locale) => slugs.map((door) => ({ locale, door })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, door: slug } = await params;
  const door = getContent().getDoorBySlug(slug);
  if (!door) {
    const target = getContent().getDoorRedirect(slug);
    return target ? legacyRedirectMetadata(locale, target) : {};
  }
  return pageMetadata({
    locale,
    path: `/${door.slug}`,
    title: localize(door.label, locale),
    description: localize(door.teaser, locale),
  });
}

/**
 * Door page: one 7-block template for the three service doors (ADR-0017, ADR-0021;
 * per-door layouts come in Z4).
 * Everything audience-specific comes from content; scenario and building type live in
 * the URL (`?senaryo=`, `?yapi=`) and are handled by small client islands.
 */
export default async function DoorPage({ params }: { params: Params }) {
  const { locale, door: slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const door = content.getDoorBySlug(slug);
  if (!door) {
    const target = content.getDoorRedirect(slug);
    if (target) return <LegacyDoorRedirect locale={locale} door={target} />;
    notFound();
  }
  const t = await getTranslations('door');
  const guides = content.listPosts(locale, { door: door.id }).slice(0, 3);
  const otherDoors = content.listDoors().filter((d) => d.id !== door.id);
  const vocabulary = content.getBuildingTypeVocabulary();
  const l = (value: LocalizedString) => localize(value, locale);

  const scenarioIds = door.problems.map((p) => p.id);
  const buildingLabels = Object.fromEntries(BUILDING_TYPES.map((id) => [id, l(vocabulary.labels[id])])) as Record<BuildingType, string>;
  const variantTexts = (pick: 'cause' | 'approach') =>
    Object.fromEntries(
      Object.entries(door.variants).flatMap(([id, variant]) => (variant?.[pick] ? [[id, l(variant[pick])]] : [])),
    ) as Partial<Record<BuildingType, string>>;
  const formLink = (className: string, label: string) => (
    <DoorFormLink slug={door.slug} scenarioIds={scenarioIds} className={className}>
      {label}
      <ArrowRight className="h-5 w-5" aria-hidden="true" />
    </DoorFormLink>
  );

  return (
    <div {...doorTheme(door.id)} className="pb-24 md:pb-0">
      {/* Block 1: problem headline, with the "other doors" strip on top (brief §5 block 7). */}
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_24rem_at_15%_0%,color-mix(in_srgb,var(--door)_16%,transparent),transparent)]" />
        <Container className="relative py-10 sm:py-16">
          <Link href="/" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('backToLobby')}
          </Link>
          {/* Phones: one row that scrolls inside itself, so the problem headline stays near the top. */}
          <nav
            aria-label={t('otherDoors')}
            className="-mx-4 mb-8 flex snap-x gap-2 overflow-x-auto px-4 pb-1 text-sm [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {otherDoors.map((other) => (
              <Link
                key={other.id}
                href={`/${other.slug}`}
                className="inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-full border border-border bg-surface/80 px-3 whitespace-nowrap hover:border-accent"
              >
                <Icon name={other.icon} className="h-4 w-4 text-accent" />
                {/* Label only: each audience must not meet another door's technical copy (ADR-0006). */}
                {l(other.label)}
              </Link>
            ))}
          </nav>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wide text-(--door) uppercase">
            <Icon name={door.icon} className="h-5 w-5" />
            {l(door.label)}
          </p>
          <h1 className="max-w-4xl font-display text-4xl leading-[1.1] break-words sm:text-5xl">{l(door.hero.title)}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{l(door.hero.subtitle)}</p>
          <div id="door-hero-cta" className="mt-8">
            {formLink(buttonClasses('door', 'lg'), t('ctaButton'))}
          </div>
        </Container>
      </section>

      {/* Block 2: scenario cards. */}
      <Section id="senaryo" title={t('scenariosTitle')}>
        <ScenarioCards scenarios={door.problems.map((p) => ({ id: p.id, icon: p.icon, title: l(p.title), summary: l(p.summary) }))} />
      </Section>

      {/* Block 3: "Yapınız hangisi?" */}
      <Section id="yapi" title={t('buildingTitle')} className="bg-surface-2/60">
        <p className="mb-5 max-w-2xl text-muted">{t('buildingIntro')}</p>
        <BuildingSelector
          options={BUILDING_TYPES.map((id) => ({ id, label: buildingLabels[id] }))}
          unknownHint={l(vocabulary.unknownHint)}
          scenarioIds={scenarioIds}
        />
      </Section>

      {/* Block 4: cause + example drawing with "?" links. */}
      <Section id="neden" title={t('causeTitle')}>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            <VariantText
              general={l(door.cause.text)}
              byType={variantTexts('cause')}
              labels={buildingLabels}
              scenarioIds={scenarioIds}
              className="max-w-2xl"
            />
            {door.cause.terms.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold">{t('understandWhy')}</p>
                <div className="flex flex-wrap gap-2">
                  {door.cause.terms.map((term) => (
                    <TermLink key={term.slug} slug={term.slug} label={l(term.label)} />
                  ))}
                </div>
              </div>
            )}
          </div>
          <DoorDiagramFigure
            diagram={door.cause.diagram}
            parts={door.cause.parts}
            locale={locale}
            caption={t('diagramCaption')}
            title={t('diagramTitle', { door: l(door.label) })}
          />
        </div>
      </Section>

      {/* Block 5: what we do + solution layers. */}
      <Section id="katmanlar" title={t('approachTitle')} className="bg-surface-2/60">
        <VariantText
          general={l(door.approach)}
          byType={variantTexts('approach')}
          labels={buildingLabels}
          scenarioIds={scenarioIds}
          className="mb-8 max-w-3xl"
        />
        <SolutionLayers items={door.solutions} locale={locale} detailLabel={t('layerDetail')} />
        {door.note && (
          <p className="mt-6 flex max-w-3xl gap-3 rounded-2xl border border-border bg-surface p-5">
            <Info className="mt-1 h-5 w-5 shrink-0 text-(--door)" aria-hidden="true" />
            <span>{l(door.note)}</span>
          </p>
        )}
        {door.buildingMatrix && <BuildingTypeMatrix locale={locale} headingLevel="h3" className="mt-12" />}
      </Section>

      {/* Hidden until client question S23 is answered (content flag `showPackages`). */}
      {door.showPackages && door.packages.length > 0 && (
        <Section id="packages" title={t('packagesTitle')}>
          <ul className="grid gap-5 md:grid-cols-2">
            {door.packages.map((pkg) => (
              <li key={pkg.id}>
                <Card className={cn('relative h-full', pkg.highlighted && 'border-(--door) ring-1 ring-(--door)')}>
                  {pkg.highlighted && (
                    <span className="absolute -top-3 right-6 rounded-full bg-(--door) px-3 py-1 text-xs font-semibold text-white dark:text-bg">
                      {t('recommended')}
                    </span>
                  )}
                  <h3 className="font-display text-2xl">{l(pkg.name)}</h3>
                  <p className="mt-2 text-muted">{l(pkg.summary)}</p>
                  <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                    <Clock className="h-4 w-4 text-(--door)" aria-hidden="true" />
                    {t('days', { min: pkg.durationDays.min, max: pkg.durationDays.max })}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm">
                    {pkg.features.map((feature) => (
                      <li key={feature.tr} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-(--door)" aria-hidden="true" />
                        {l(feature)}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-xs text-muted">{t('priceOnRequest')}</p>
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Block 6: process + promise box. */}
      <Section id="surec" title={t('processTitle')}>
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {door.process.map((item, index) => (
            <li key={item.title.tr} className="rounded-2xl border border-border bg-surface p-6">
              <span className="font-display text-3xl text-(--door)">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-semibold break-words">{l(item.title)}</h3>
              <p className="mt-1 text-sm text-muted">{l(item.body)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <PromiseBox
            promise={door.promise}
            locale={locale}
            labels={{ title: t('promiseTitle'), will: t('promiseWill'), wont: t('promiseWont') }}
          />
        </div>
      </Section>

      {/* Block 7: form CTA (scenario + building type travel along), door FAQ, guides. */}
      <Container className="py-10 sm:py-16">
        <div className="rounded-3xl bg-ink px-6 py-12 text-center text-bg sm:px-16">
          <h2 className="font-display text-3xl leading-tight break-words">{t('ctaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-80">{t('ctaBody')}</p>
          {formLink(buttonClasses('door', 'lg', 'mt-8'), t('ctaButton'))}
        </div>
      </Container>

      {door.faqs.length > 0 && (
        <Section id="sss">
          <FaqList items={door.faqs} locale={locale} title={t('faqTitle')} id={`faq-${door.id}`} moreLabel={t('faqMore')} />
        </Section>
      )}

      {guides.length > 0 && (
        <Section id="guides" title={t('guidesTitle')} className="bg-surface-2/60">
          <ul className="grid gap-5 md:grid-cols-3">
            {guides.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* The one sticky bar on phones; its main button carries the visitor's selection (brief §5, §12a). */}
      <MobileActionBar
        whatsapp={content.getSiteConfig().contact.whatsapp}
        primary={
          <DoorFormLink slug={door.slug} scenarioIds={scenarioIds} className={buttonClasses('door', 'md', 'min-w-0 flex-1 px-4')}>
            <span className="truncate">{t('stickyButton')}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </DoorFormLink>
        }
      />
    </div>
  );
}
