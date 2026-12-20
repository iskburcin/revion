import { LOCALES, localize, type Locale } from '@zarf/schemas';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LegacyDoorRedirect, legacyRedirectMetadata } from '@/components/door/legacy-door-redirect';
import { PreAnalysisFunnel } from '@/components/forms/pre-analysis-funnel';
import { PreAnalysisSection } from '@/components/forms/pre-analysis-section';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';
import { doorTheme } from '@/lib/door-theme';

type Params = Promise<{ locale: Locale; door: string }>;

export function generateStaticParams() {
  const content = getContent();
  const slugs = [...content.listDoors().map((door) => door.slug), ...content.listLegacyDoorSlugs()];
  return LOCALES.flatMap((locale) => slugs.map((door) => ({ locale, door })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, door: slug } = await params;
  const door = getContent().getDoorBySlug(slug);
  const t = await getTranslations({ locale, namespace: 'form' });
  if (!door) {
    const target = getContent().getDoorRedirect(slug);
    return target ? legacyRedirectMetadata(locale, target, '/kesif') : {};
  }
  return {
    ...pageMetadata({ locale, path: `/${door.slug}/kesif`, title: `${t('title')} · ${localize(door.label, locale)}`, description: localize(door.teaser, locale) }),
    robots: { index: false },
  };
}

export default async function LeadFormPage({ params }: { params: Params }) {
  const { locale, door: slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const door = content.getDoorBySlug(slug);
  if (!door) {
    const target = content.getDoorRedirect(slug);
    if (target) return <LegacyDoorRedirect locale={locale} door={target} subPath="/kesif" />;
    notFound();
  }
  const t = await getTranslations('form');

  return (
    <div {...doorTheme(door.id)}>
      <Container className="max-w-3xl py-10 sm:py-14">
        <Link href={`/${door.slug}`} className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {localize(door.label, locale)}
        </Link>
        <h1 className="mb-8 font-display text-3xl sm:text-4xl">{t('title')}</h1>
        {/* Same shared form as /on-analiz; the door is fixed, ?senaryo=&yapi=&ses= pre-fill step 1 (ADR-0018). */}
        <PreAnalysisSection locale={locale} fixedDoor={door.id} />
        <PreAnalysisFunnel />
      </Container>
    </div>
  );
}
