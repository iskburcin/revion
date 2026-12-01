import { localize, type Locale } from '@revion/schemas';
import { ArrowRight, ClipboardCheck, Phone, Ruler, ShieldCheck, Sparkles } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqList } from '@/components/faq/faq-list';
import { BuildingMap } from '@/components/lobby/building-map';
import { DbExplainer } from '@/components/lobby/db-explainer';
import { SolutionFinder } from '@/components/lobby/solution-finder';
import { JsonLd } from '@/components/seo/json-ld';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { localBusinessJsonLd } from '@/lib/seo';

/**
 * The Lobby: brand line + building cross-section, the four doors, a solution
 * finder, how we work, a dB explainer and general FAQ. Full-width layout on
 * large screens (no wasted side space), single column on phones.
 */
export default async function LobbyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('lobby');
  const tFaq = await getTranslations('faq');
  const content = getContent();
  const site = content.getSiteConfig();
  const doors = content.listDoors();

  const features = [
    { key: 'survey', icon: ClipboardCheck },
    { key: 'engineering', icon: Ruler },
    { key: 'clean', icon: Sparkles },
    { key: 'verify', icon: ShieldCheck },
  ] as const;

  return (
    <>
      <JsonLd data={localBusinessJsonLd(site, locale)} />

      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_34rem_at_30%_-10%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent)]" />
        <Container className="relative grid items-center gap-10 pt-12 pb-10 sm:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="text-center lg:text-left">
            <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">{t('eyebrow')}</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.08] break-words sm:text-6xl xl:text-7xl">
              {localize(site.slogan, locale)}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-muted sm:text-lg lg:mx-0">{localize(site.heroSubtitle, locale)}</p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/#kapilar" className={buttonClasses('primary', 'lg', 'w-full sm:w-auto')}>
                {t('ctaPrimary')}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className={buttonClasses('secondary', 'lg', 'w-full sm:w-auto')}>
                <Phone className="h-5 w-5" aria-hidden="true" />
                {t('ctaSecondary')}
              </a>
            </div>
            <p className="mt-4 text-xs text-muted">{t('ctaNote')}</p>
          </div>
          <BuildingMap doors={doors} locale={locale} />
        </Container>
      </section>

      <section id="kapilar" aria-labelledby="doors-title" className="scroll-mt-20">
        <Container className="pb-12">
          <h2 id="doors-title" className="mb-6 text-center text-sm font-semibold tracking-wide text-muted uppercase lg:text-left">
            {t('choose')}
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {doors.map((door) => (
              <li key={door.id} data-door={door.id}>
                <Link
                  href={`/${door.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-card transition hover:-translate-y-1 hover:border-(--door)"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-(--door)" />
                  <span className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2 text-(--door)">
                    <Icon name={door.icon} className="h-7 w-7" />
                  </span>
                  <span className="font-display text-xl leading-snug break-words sm:text-2xl">{localize(door.label, locale)}</span>
                  <span className="mt-3 flex-1 text-muted">{localize(door.teaser, locale)}</span>
                  <span className="mt-6 inline-flex items-center gap-2 font-medium text-(--door)">
                    {t('enter')}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="finder-title" className="pb-14">
        <Container>
          <h2 id="finder-title" className="font-display text-3xl leading-tight sm:text-4xl">{t('finder.title')}</h2>
          <p className="mt-2 mb-6 text-muted">{t('finder.subtitle')}</p>
          <SolutionFinder doors={doors.map((d) => ({ id: d.id, slug: d.slug, label: localize(d.label, locale) }))} />
        </Container>
      </section>

      <section aria-labelledby="features-title" className="bg-surface-2/60 py-14">
        <Container>
          <h2 id="features-title" className="mb-8 font-display text-3xl leading-tight sm:text-4xl">{t('features.title')}</h2>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {features.map(({ key, icon: FeatureIcon }) => (
              <li key={key} className="rounded-3xl border border-border bg-surface p-6">
                <FeatureIcon className="h-7 w-7 text-accent" aria-hidden="true" />
                <h3 className="mt-4 font-semibold">{t(`features.${key}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`features.${key}.body`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-14">
        <Container className="grid gap-12 xl:grid-cols-2 xl:items-start">
          <DbExplainer />
          <FaqList items={site.faqs} locale={locale} title={tFaq('title')} id="lobby-faq" />
        </Container>
      </section>

      <Container className="pb-4">
        <p className="mx-auto max-w-3xl text-center text-xs leading-relaxed text-muted">{localize(site.disclaimer, locale)}</p>
      </Container>
    </>
  );
}
