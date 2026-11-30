import { localize, type Locale } from '@revion/schemas';
import { ArrowRight, CircleHelp, ClipboardCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { JsonLd } from '@/components/seo/json-ld';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { localBusinessJsonLd } from '@/lib/seo';

/** The Lobby: logo, slogan and three doors — nothing else competes for attention. */
export default async function LobbyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('lobby');
  const content = getContent();
  const site = content.getSiteConfig();
  const doors = content.listDoors();

  const trust = [
    { icon: ClipboardCheck, label: t('trust.survey') },
    { icon: Sparkles, label: t('trust.clean') },
    { icon: ShieldCheck, label: t('trust.engineering') },
  ];

  return (
    <>
      <JsonLd data={localBusinessJsonLd(site, locale)} />
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent)]" />
        <Container className="relative pt-16 pb-10 text-center sm:pt-24">
          <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">{t('eyebrow')}</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl leading-[1.1] sm:text-6xl">
            {localize(site.slogan, locale)}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted sm:text-lg">{localize(site.heroSubtitle, locale)}</p>
        </Container>
      </section>

      <section id="kapilar" aria-labelledby="doors-title" className="scroll-mt-20">
        <Container className="pb-8">
          <h2 id="doors-title" className="mb-6 text-center text-sm font-semibold tracking-wide text-muted uppercase">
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

          <div className="mt-6 flex justify-center">
            <Link
              href="/blog/darbe-sesi-ve-hava-dogusu-ses-farki"
              className="inline-flex items-center gap-3 rounded-full border border-dashed border-border px-5 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
            >
              <CircleHelp className="h-5 w-5 text-accent" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-ink">{t('unsure')}</strong> — {t('unsureHint')}
              </span>
            </Link>
          </div>
        </Container>
      </section>

      <Container className="pt-10">
        <ul className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-sm text-muted">
          {trust.map(({ icon: TrustIcon, label }) => (
            <li key={label} className="flex items-center gap-2">
              <TrustIcon className="h-5 w-5 text-accent" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-10 max-w-3xl text-center text-xs leading-relaxed text-muted">
          {localize(site.disclaimer, locale)}
        </p>
      </Container>
    </>
  );
}
