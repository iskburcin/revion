import type { Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PreAnalysisFunnel } from '@/components/forms/pre-analysis-funnel';
import { PreAnalysisSection } from '@/components/forms/pre-analysis-section';
import { Container } from '@/components/ui/layout';
import { pageMetadata } from '@/lib/seo';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'preAnalysis' });
  return pageMetadata({ locale, path: '/on-analiz', title: t('title'), description: t('metaDescription') });
}

/**
 * Entry point of every "Ön değerlendirme" button (brief v3 §4.1, §8, 13-A/D). The shared
 * 3-step form; the door ("mekân tipi") is picked first unless `?kapi=` names it, and
 * `?senaryo=&yapi=&ses=` pre-fill step 1 (ADR-0018).
 */
export default async function PreAnalysisPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('preAnalysis');

  return (
    <Container className="max-w-3xl py-10 sm:py-14">
      <h1 className="font-display text-3xl leading-tight break-words sm:text-5xl">{t('title')}</h1>
      <p className="mt-3 text-muted sm:text-lg">{t('subtitle')}</p>
      <p className="mt-2 mb-10 text-sm text-muted">{t('note')}</p>
      <PreAnalysisSection locale={locale} />
      <PreAnalysisFunnel />
    </Container>
  );
}
