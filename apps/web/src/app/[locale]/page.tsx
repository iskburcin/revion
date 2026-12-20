import { buildingTypeLabels, buildingTypeUnknownHint, noiseTypeLabels } from '@zarf/content';
import { BUILDING_TYPES, NOISE_TYPES, localize, type BuildingType, type Locale, type NoiseType } from '@zarf/schemas';
import { ArrowRight, BookOpen, Check, ClipboardCheck, Hammer, Layers, MapPin, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqList } from '@/components/faq/faq-list';
import { DecibelBox } from '@/components/lobby/decibel-box';
import { SolutionFinder } from '@/components/lobby/solution-finder';
import { SoundPaths } from '@/components/lobby/sound-paths';
import { JsonLd } from '@/components/seo/json-ld';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { localBusinessJsonLd } from '@/lib/seo';
import { knowledgeHref, ROUTES, whatsappHref, type KnowledgeKey } from '@/lib/site-links';
import { doorTheme } from '@/lib/door-theme';

const PROCESS = [
  { key: 'survey', icon: ClipboardCheck },
  { key: 'design', icon: Layers },
  { key: 'install', icon: Hammer },
  { key: 'verify', icon: ShieldCheck },
] as const;

/** Brief v3 §4.9: four knowledge-centre questions on the lobby. */
const KNOWLEDGE_CARDS: readonly KnowledgeKey[] = ['massSpringMass', 'floatingFloor', 'airborneVsImpact', 'lightSteel'];

function labelMap<K extends string>(keys: readonly K[], labels: Record<K, { tr: string; en: string }>, locale: Locale) {
  return Object.fromEntries(keys.map((k) => [k, localize(labels[k], locale)])) as Record<K, string>;
}

const sectionTitle = 'font-display text-3xl leading-tight break-words sm:text-4xl';

/**
 * The Lobby (brief v3 §4): hero + signature sound-path image, five doors,
 * "find the right solution", how we work, decibel box, team strip, knowledge
 * centre picks, service areas and FAQ. One main action everywhere: the free
 * pre-analysis.
 */
export default async function LobbyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('lobby');
  const tFaq = await getTranslations('faq');
  const wa = await getTranslations('whatsapp');
  const content = getContent();
  const site = content.getSiteConfig();
  const doors = content.listDoors();

  return (
    <>
      <JsonLd data={localBusinessJsonLd(site, locale)} />

      {/* §4.2 hero + §4.3/4.3a signature image */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_34rem_at_30%_-10%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent)]" />
        <Container className="relative grid items-center gap-10 pt-10 pb-12 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div className="text-center lg:text-left">
            <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">{t('eyebrow')}</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.08] break-words sm:text-5xl xl:text-6xl">{t('hero.title')}</h1>
            {/* TODO(client S35): the old slogan stays as the second line (suggested default). */}
            <p className="mt-4 font-display text-xl text-muted italic sm:text-2xl">{localize(site.slogan, locale)}</p>
            <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg lg:mx-0">{localize(site.heroSubtitle, locale)}</p>
            {/* TODO(client S12–S13): trust strip claims need the client's confirmation before launch. */}
            <ul aria-label={t('hero.trustLabel')} className="mx-auto mt-5 flex w-fit max-w-2xl flex-col items-start gap-x-5 gap-y-1.5 text-left text-sm text-muted sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center lg:mx-0 lg:justify-start">
              {(['device', 'lab', 'location'] as const).map((key) => (
                <li key={key} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {t(`hero.trust.${key}`)}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'lg', 'w-full whitespace-nowrap sm:w-auto')}>
                {t('ctaPrimary')}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a href={whatsappHref(site.contact.whatsapp, wa('message'))} target="_blank" rel="noopener noreferrer" className={buttonClasses('secondary', 'lg', 'w-full whitespace-nowrap sm:w-auto')}>
                <MessageCircle className="h-5 w-5 text-accent" aria-hidden="true" />
                {t('ctaSecondary')}
              </a>
            </div>
            <p className="mt-4 text-sm text-muted">{t('ctaNote')}</p>
          </div>
          <SoundPaths doors={doors} locale={locale} />
        </Container>
      </section>

      {/* §4.4 doors */}
      <section id="kapilar" aria-labelledby="doors-title" className="scroll-mt-20 py-12">
        <Container>
          <h2 id="doors-title" className={sectionTitle}>{t('choose')}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {doors.map((door) => (
              <li key={door.id} {...doorTheme(door.id)}>
                <Link
                  href={`/${door.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-card transition hover:-translate-y-1 hover:border-(--door) motion-reduce:hover:translate-y-0"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-(--door)" />
                  <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-(--door)">
                    <Icon name={door.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-display text-xl leading-snug break-words">{localize(door.label, locale)}</span>
                  <span className="mt-2 flex-1 text-base text-muted">{t(`doors.${door.id}`)}</span>
                  <span className="mt-5 inline-flex items-center gap-2 font-medium text-(--door)">
                    {t('enter')}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* §4.5 find the right solution */}
      <section id="dogru-cozum" aria-labelledby="finder-title" className="scroll-mt-20 pb-14">
        <Container>
          <h2 id="finder-title" className={sectionTitle}>{t('finder.title')}</h2>
          <p className="mt-2 mb-6 text-muted">{t('finder.subtitle')}</p>
          <SolutionFinder
            doors={doors.map((d) => ({ id: d.id, slug: d.slug, label: localize(d.label, locale) }))}
            labels={{
              noise: labelMap<NoiseType>(NOISE_TYPES, noiseTypeLabels, locale),
              building: labelMap<BuildingType>(BUILDING_TYPES, buildingTypeLabels, locale),
              buildingUnknownHint: localize(buildingTypeUnknownHint, locale),
            }}
          />
        </Container>
      </section>

      {/* §4.6 how we work */}
      <section id="nasil-calisiriz" aria-labelledby="process-title" className="scroll-mt-20 bg-surface-2/60 py-14">
        <Container>
          <h2 id="process-title" className={sectionTitle}>{t('process.title')}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {PROCESS.map(({ key, icon: StepIcon }, i) => (
              <li key={key} className="rounded-3xl border border-border bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink">{i + 1}</span>
                  <StepIcon className="h-6 w-6 text-accent" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{t(`process.${key}.title`)}</h3>
                <p className="mt-2 text-base text-muted">{t(`process.${key}.body`)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* §4.7 decibel box + §4.8 team strip */}
      <section className="py-14">
        <Container className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
          <DecibelBox locale={locale} />
          {/* TODO(client S14, S16): team sentence (brief §1) awaits confirmation of the working model. */}
          <section aria-labelledby="team-title" className="flex flex-col rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
            <Users className="h-8 w-8 text-accent" aria-hidden="true" />
            <h2 id="team-title" className="mt-4 font-display text-2xl leading-snug sm:text-3xl">{t('team.title')}</h2>
            <p className="mt-3 text-base sm:text-lg">{t('team.body')}</p>
            {ROUTES.about && (
              <Link href={ROUTES.about} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 font-medium text-accent hover:underline">
                {t('team.about')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </section>
        </Container>
      </section>

      {/* §4.9 knowledge centre picks */}
      <section aria-labelledby="knowledge-title" className="pb-14">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="knowledge-title" className={sectionTitle}>{t('knowledge.title')}</h2>
            <Link href={`${ROUTES.knowledge}/`} className="inline-flex min-h-11 items-center gap-2 font-medium text-accent hover:underline">
              {t('knowledge.all')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {KNOWLEDGE_CARDS.map((key) => (
              <li key={key}>
                <Link href={knowledgeHref(key)} className="group flex h-full flex-col rounded-3xl border border-border bg-surface p-6 transition hover:border-accent">
                  <BookOpen className="h-6 w-6 text-accent" aria-hidden="true" />
                  <span className="mt-4 flex-1 text-lg font-semibold break-words">{t(`knowledge.cards.${key}`)}</span>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent">
                    {t('knowledge.read')}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* §4.10 service areas — TODO(client S21–S22): provinces and the out-of-region cost rule */}
      <section id="hizmet-bolgeleri" aria-labelledby="areas-title" className="scroll-mt-20 bg-surface-2/60 py-14">
        <Container className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <div>
            <MapPin className="h-8 w-8 text-accent" aria-hidden="true" />
            <h2 id="areas-title" className={`mt-4 ${sectionTitle}`}>{t('areas.title')}</h2>
            <p className="mt-4 max-w-2xl text-base sm:text-lg">{t('areas.body')}</p>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
            <h3 className="text-lg font-semibold">{t('areas.outsideTitle')}</h3>
            <p className="mt-2 text-base text-muted">{t('areas.outsideBody')}</p>
            <Link href={ROUTES.preAnalysis} className={buttonClasses('secondary', 'md', 'mt-5 w-full sm:w-auto')}>
              {t('areas.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>

      {/* §4.11 FAQ */}
      <section className="py-14">
        <Container className="max-w-5xl">
          <FaqList items={site.faqs} locale={locale} title={tFaq('title')} id="lobby-faq" />
          <Link href={`${ROUTES.knowledge}/`} className="mt-6 inline-flex min-h-11 items-center gap-2 font-medium text-accent hover:underline">
            {t('faqAll')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Container>
      </section>
    </>
  );
}
