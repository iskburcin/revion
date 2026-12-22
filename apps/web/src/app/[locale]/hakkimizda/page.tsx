import type { Locale } from '@zarf/schemas';
import { setRequestLocale } from 'next-intl/server';
import { CompanyRegister } from '@/components/legal/company-register';
import { LegalRoute } from '@/components/legal/legal-route';
import { getContent } from '@/lib/content/static-repository';
import { legalPageMetadata } from '@/lib/legal-pages';

type Params = Promise<{ locale: Locale }>;
const SLUG = 'hakkimizda';

export async function generateMetadata({ params }: { params: Params }) {
  return legalPageMetadata(SLUG, (await params).locale);
}

/** Hakkımızda & Firma Künyesi (Z7, ADR-0024): about text from the data, register from the site identity. */
export default async function AboutPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <LegalRoute slug={SLUG} locale={locale}>
      <CompanyRegister site={getContent().getSiteConfig()} locale={locale} />
    </LegalRoute>
  );
}
