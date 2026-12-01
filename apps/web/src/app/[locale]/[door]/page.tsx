import { LOCALES, localize, type Locale } from '@revion/schemas';
import { ArrowLeft, ArrowRight, Check, Clock } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PostCard } from '@/components/blog/post-card';
import { FaqList } from '@/components/faq/faq-list';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Card, Container, Section } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';

type Params = Promise<{ locale: Locale; door: string }>;

export function generateStaticParams() {
  const doors = getContent().listDoors();
  return LOCALES.flatMap((locale) => doors.map((door) => ({ locale, door: door.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, door: slug } = await params;
  const door = getContent().getDoorBySlug(slug);
  if (!door) return {};
  return pageMetadata({
    locale,
    path: `/${door.slug}`,
    title: localize(door.label, locale),
    description: localize(door.teaser, locale),
  });
}

/** One template, three voices: everything audience-specific comes from content. */
export default async function DoorPage({ params }: { params: Params }) {
  const { locale, door: slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const door = content.getDoorBySlug(slug);
  if (!door) notFound();
  const t = await getTranslations('door');
  const guides = content.listPosts(locale, { door: door.id }).slice(0, 3);
  const otherDoors = content.listDoors().filter((d) => d.id !== door.id);
  const l = (value: Parameters<typeof localize>[0]) => localize(value, locale);

  return (
    <div data-door={door.id}>
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_24rem_at_15%_0%,color-mix(in_srgb,var(--door)_16%,transparent),transparent)]" />
        <Container className="relative py-16 sm:py-24">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('backToLobby')}
          </Link>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wide text-(--door) uppercase">
            <Icon name={door.icon} className="h-5 w-5" />
            {l(door.label)}
          </p>
          <h1 className="max-w-3xl font-display text-4xl leading-[1.1] sm:text-5xl">{l(door.hero.title)}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{l(door.hero.subtitle)}</p>
          <Link href={`/${door.slug}/kesif`} className={buttonClasses('door', 'lg', 'mt-8')}>
            {t('ctaButton')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <Section id="problems" title={t('problemsTitle')}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {door.problems.map((item) => (
            <li key={item.id}>
              <Card className="h-full">
                <Icon name={item.icon} className="mb-4 h-7 w-7 text-(--door)" />
                <h3 className="font-semibold">{l(item.title)}</h3>
                <p className="mt-2 text-sm text-muted">{l(item.summary)}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="solutions" title={t('solutionsTitle')} className="bg-surface-2/60">
        <ul className="grid gap-4 md:grid-cols-2">
          {door.solutions.map((item) => (
            <li key={item.id} className="flex gap-4 rounded-2xl border border-border bg-surface p-6">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-(--door)">
                <Icon name={item.icon} className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-semibold">{l(item.title)}</h3>
                <p className="mt-1 text-sm text-muted">{l(item.summary)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {door.packages.length > 0 && (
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

      <Section id="process" title={t('processTitle')}>
        <ol className="grid gap-4 md:grid-cols-4">
          {door.process.map((step, index) => (
            <li key={step.title.tr} className="rounded-2xl border border-border bg-surface p-6">
              <span className="font-display text-3xl text-(--door)">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-semibold">{l(step.title)}</h3>
              <p className="mt-1 text-sm text-muted">{l(step.body)}</p>
            </li>
          ))}
        </ol>
      </Section>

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

      {door.faqs.length > 0 && (
        <Section id="faq">
          <FaqList items={door.faqs} locale={locale} title={t('faqTitle')} id={`faq-${door.id}`} />
        </Section>
      )}

      <Section id="other" title={t('otherSolutions')} className="bg-surface-2/60">
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {otherDoors.map((other) => (
            <li key={other.id}>
              <Link
                href={`/${other.slug}`}
                className="group flex h-full gap-4 rounded-2xl border border-border bg-surface p-5 transition hover:border-accent"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-accent">
                  <Icon name={other.icon} className="h-5 w-5" />
                </span>
                {/* Label only: each audience must not meet another door's technical copy (ADR-0006). */}
                <span className="self-center font-semibold break-words">{l(other.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Container className="py-16">
        <div className="rounded-3xl bg-ink px-8 py-12 text-center text-bg sm:px-16">
          <h2 className="font-display text-3xl">{t('ctaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-80">{t('ctaBody')}</p>
          <Link href={`/${door.slug}/kesif`} className={buttonClasses('door', 'lg', 'mt-8')}>
            {t('ctaButton')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
