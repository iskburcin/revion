import type { Locale } from '@revion/schemas';
import { WifiOff } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';

export const metadata = { robots: { index: false } };

/** Fallback page served by the service worker for uncached navigations while offline. */
export default async function OfflinePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pwa');
  const nav = await getTranslations('nav');
  return (
    <Container className="flex max-w-xl flex-col items-center py-24 text-center">
      <WifiOff className="h-12 w-12 text-accent" aria-hidden="true" />
      <h1 className="mt-6 font-display text-3xl">{t('offlineTitle')}</h1>
      <p className="mt-3 text-muted">{t('offlineBody')}</p>
      <Link href="/" className={buttonClasses('primary', 'md', 'mt-8')}>
        {nav('home')}
      </Link>
    </Container>
  );
}
