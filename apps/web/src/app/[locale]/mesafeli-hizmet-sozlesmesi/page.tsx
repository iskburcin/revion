import type { Locale } from '@zarf/schemas';
import { setRequestLocale } from 'next-intl/server';
import { LegalRoute } from '@/components/legal/legal-route';
import { legalPageMetadata } from '@/lib/legal-pages';

type Params = Promise<{ locale: Locale }>;
const SLUG = 'mesafeli-hizmet-sozlesmesi';

export async function generateMetadata({ params }: { params: Params }) {
  return legalPageMetadata(SLUG, (await params).locale);
}

/** Mesafeli Hizmet Sözleşmesi (Z7, ADR-0024): text from packages/content legal pages, draft until lawyer approval. */
export default async function LegalPageRoute({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalRoute slug={SLUG} locale={locale} />;
}
