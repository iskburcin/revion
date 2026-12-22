import type { Locale } from '@zarf/schemas';
import { setRequestLocale } from 'next-intl/server';
import { LegalRoute } from '@/components/legal/legal-route';
import { LocalDataControls } from '@/components/privacy/local-data-controls';
import { legalPageMetadata } from '@/lib/legal-pages';

type Params = Promise<{ locale: Locale }>;
const SLUG = 'kvkk';

export async function generateMetadata({ params }: { params: Params }) {
  return legalPageMetadata(SLUG, (await params).locale);
}

/**
 * KVKK Aydınlatma Metni (Z7, ADR-0024): replaces the phase-1 inline draft. The text is the
 * legal-page data (draft until lawyer approval); "Verilerimi sil" stays on this page.
 */
export default async function PrivacyPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <LegalRoute slug={SLUG} locale={locale}>
      <div className="mt-10">
        <LocalDataControls />
      </div>
    </LegalRoute>
  );
}
