import { localize, type Locale } from '@zarf/schemas';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqList } from '@/components/faq/faq-list';
import { CaseScenarios } from '@/components/home/case-scenarios';
import { HeroFacts } from '@/components/home/hero-facts';
import { ProcessDiagram } from '@/components/home/process-diagram';
import { SECTION_LEGEND, SectionDrawing } from '@/components/home/section-drawing';
import { HomeSection, SectionHeading } from '@/components/home/section-heading';
import { ServiceAreas } from '@/components/home/service-areas';
import { TechnicalComparison } from '@/components/home/technical-comparison';
import { JsonLd } from '@/components/seo/json-ld';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { MoreLink } from '@/components/ui/more-link';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { localBusinessJsonLd } from '@/lib/seo';
import { ROUTES, whatsappHref } from '@/lib/site-links';

/** FAQ teaser: the first questions of the site FAQ; the rest live on `/sss/`. */
const FAQ_TEASER_COUNT = 4;

/** Large buttons that may wrap to two lines on 320 px phones instead of overflowing. */
const WRAPPING = 'h-auto min-h-13 py-3 text-center';
const HERO_BUTTON = `${WRAPPING} w-full sm:w-auto`;
const CLOSING_BUTTON = `${WRAPPING} w-full`;

/**
 * Home page (ZARF brief §6.1–§6.5, §8–§9; brand doc §5; ADR-0022): hero with the
 * three service areas, the services, the 7-step process diagram, illustrative
 * application scenarios, the technical comparison, an FAQ teaser and a closing CTA.
 * One main action everywhere: the preliminary assessment, with WhatsApp beside it.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const wa = await getTranslations('whatsapp');
  const nav = await getTranslations('nav');
  const content = getContent();
  const site = content.getSiteConfig();
  const doors = content.listDoors();
  const partner = content.getContentFlags().accreditedPartner;
  const waHref = whatsappHref(site.contact.whatsapp, wa('message'));

  return (
    <>
      <JsonLd data={localBusinessJsonLd(site, content.getServiceArea(), locale)} />

      {/* Hero (brief §6.1): message, two actions, the three service areas on the first screen */}
      <section aria-labelledby="hero-title" className="border-b border-border">
        {/* DOM/phone order: text, service areas, drawing (areas near the first screen); from lg: text | drawing, then the areas row. */}
        <Container className="grid gap-10 pt-8 pb-10 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-0">
          <div className="min-w-0 lg:order-1 lg:col-span-7">
            <p className="text-sm font-semibold tracking-[0.14em] text-accent uppercase">{localize(site.activityShort, locale)}</p>
            <h1 id="hero-title" className="mt-4 font-display text-[2rem] leading-[1.1] break-words sm:text-5xl xl:text-6xl">
              {t('hero.title')}
            </h1>
            <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{localize(site.heroSubtitle, locale)}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'lg', HERO_BUTTON)}>
                {t('hero.ctaPrimary')}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className={buttonClasses('secondary', 'lg', HERO_BUTTON)}>
                <MessageCircle className="h-5 w-5 text-accent" aria-hidden="true" />
                {t('hero.ctaSecondary')}
                <span className="sr-only"> {nav('newTab')}</span>
              </a>
            </div>
            <p className="mt-4 max-w-2xl text-sm text-muted">{t('hero.note')}</p>
            <HeroFacts site={site} partner={partner} locale={locale} />
          </div>

          {/* Brief §6.1: the three service areas, briefly, on the first screen */}
          <nav aria-label={t('hero.areasLabel')} className="min-w-0 border-t-2 border-ink lg:order-3 lg:col-span-12">
            <ul className="grid sm:grid-cols-3">
              {doors.map((door, i) => (
                <li key={door.id} className="border-b border-border last:border-b-0 sm:border-b-0 sm:border-l sm:first:border-l-0 sm:[&:first-child>a]:pl-0">
                  <Link
                    href={`/${door.slug}/`}
                    className="group flex min-h-14 items-center gap-3 py-3 hover:text-accent sm:h-full sm:px-5 lg:py-6"
                  >
                    <span aria-hidden="true" className="text-sm font-semibold text-accent tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={i === 0 ? 'flex-1 font-semibold break-words' : 'flex-1 break-words'}>{localize(door.label, locale)}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent transition group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <figure className="mx-auto w-full max-w-md min-w-0 lg:order-2 lg:col-span-5 lg:max-w-none lg:self-center">
            <SectionDrawing label={t('drawing.label')} />
            <figcaption className="mt-4 border-t border-border pt-3 text-sm">
              <ol className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {SECTION_LEGEND.map((key, i) => (
                  <li key={key} className="flex gap-2">
                    <span aria-hidden="true" className="font-semibold text-accent tabular-nums">
                      {i + 1}
                    </span>
                    {t(`drawing.legend.${key}`)}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-muted">{t('drawing.caption')}</p>
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* Brief §6.2: three service doors, Mekanik ve Endüstriyel first and most prominent */}
      <HomeSection id="hizmetler" labelledBy="services-title">
        <Container>
          <SectionHeading id="services-title" index={1} kicker={t('services.kicker')} title={t('services.title')} intro={t('services.intro')} />
          <ServiceAreas doors={doors} locale={locale} />
        </Container>
      </HomeSection>

      {/* Brief §6.3: the 7-step process as a diagram */}
      <HomeSection id="nasil-calisiyoruz" labelledBy="process-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="process-title" index={2} kicker={t('process.kicker')} title={t('process.title')} intro={t('process.intro')} />
          <div className="mt-12">
            <ProcessDiagram process={content.getWorkProcess()} locale={locale} />
          </div>
          <aside aria-labelledby="principle-title" className="mt-10 grid gap-2 border-t border-border-strong pt-5 lg:grid-cols-12 lg:gap-10">
            <h3 id="principle-title" className="text-base font-semibold lg:col-span-3">
              {t('process.principleTitle')}
            </h3>
            <p className="max-w-3xl text-base text-muted lg:col-span-9">{t('process.principle')}</p>
          </aside>
          <MoreLink href={ROUTES.howWeWork} className="mt-6">
            {t('process.more')}
          </MoreLink>
        </Container>
      </HomeSection>

      {/* Brand doc §5.6, plan Ç6: illustrative scenarios, never presented as client references */}
      <HomeSection id="ornek-senaryolar" labelledBy="cases-title">
        <Container>
          <SectionHeading id="cases-title" index={3} kicker={t('cases.kicker')} title={t('cases.title')} intro={t('cases.intro')} />
          <CaseScenarios cases={content.listCaseScenarios()} doors={doors} locale={locale} />
        </Container>
      </HomeSection>

      {/* Brief §6.5: common practice vs system design, right use and limits */}
      <HomeSection id="teknik-karsilastirma" labelledBy="compare-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="compare-title" index={4} kicker={t('compare.kicker')} title={t('compare.title')} intro={t('compare.intro')} />
          <TechnicalComparison />
          <MoreLink href={ROUTES.systems} className="mt-6">
            {t('compare.more')}
          </MoreLink>
        </Container>
      </HomeSection>

      {/* FAQ teaser + closing CTA */}
      <div id="sss" className="scroll-mt-20 py-14 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <FaqList items={site.faqs.slice(0, FAQ_TEASER_COUNT)} locale={locale} title={t('faq.title')} id="home-faq" />
            <Link href={`${ROUTES.faq}/`} className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-accent hover:underline">
              {t('faq.all')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <section aria-labelledby="closing-title" className="min-w-0 border-t-4 border-accent pt-6 lg:col-span-5">
            <h2 id="closing-title" className="font-display text-3xl leading-tight break-words sm:text-4xl">
              {t('closing.title')}
            </h2>
            <p className="mt-4 text-base text-muted sm:text-lg">{t('closing.body')}</p>
            <div className="mt-6 flex flex-col gap-3">
              <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'lg', CLOSING_BUTTON)}>
                {t('hero.ctaPrimary')}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className={buttonClasses('secondary', 'lg', CLOSING_BUTTON)}>
                <MessageCircle className="h-5 w-5 text-accent" aria-hidden="true" />
                {t('hero.ctaSecondary')}
                <span className="sr-only"> {nav('newTab')}</span>
              </a>
            </div>
            <div id="hizmet-bolgeleri" className="mt-8 scroll-mt-24 border-t border-border pt-5">
              <h3 className="text-base font-semibold">{t('closing.areasTitle')}</h3>
              <p className="mt-2 text-base text-muted">{t('closing.areasBody')}</p>
              <MoreLink href={ROUTES.serviceAreas} className="mt-2">
                {t('closing.areasMore')}
              </MoreLink>
            </div>
          </section>
        </Container>
      </div>
    </>
  );
}
