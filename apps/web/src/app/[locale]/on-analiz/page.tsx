import { localize, type Locale } from '@revion/schemas';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'preAnalysis' });
  return pageMetadata({ locale, path: '/on-analiz', title: t('title'), description: t('subtitle') });
}

/**
 * Entry point of every "Ücretsiz ön analiz" button (brief v3 §4.1, 13-A). Interim: the
 * first form question ("Sorun nerede?") picks the door form. The shared pre-analysis
 * form (brief §8) replaces this page later without changing the URL.
 */
export default async function PreAnalysisPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('preAnalysis');
  const wa = await getTranslations('whatsapp');
  const content = getContent();
  const doors = content.listDoors();
  const { contact } = content.getSiteConfig();

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <h1 className="font-display text-3xl leading-tight break-words sm:text-5xl">{t('title')}</h1>
      <p className="mt-3 max-w-2xl text-muted sm:text-lg">{t('subtitle')}</p>

      <h2 id="where-title" className="mt-10 mb-4 text-lg font-semibold">{t('where')}</h2>
      <ul aria-labelledby="where-title" className="grid gap-3 sm:grid-cols-2">
        {doors.map((door) => (
          <li key={door.id} data-door={door.id}>
            <Link
              href={`/${door.slug}/kesif`}
              className="group flex min-h-16 items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition hover:border-(--door) focus-visible:border-(--door)"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-(--door)">
                <Icon name={door.icon} className="h-6 w-6" />
              </span>
              <span className="flex-1 font-medium break-words">{localize(door.label, locale)}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-muted">{t('note')}</p>
      <a
        href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(wa('message'))}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium hover:text-accent"
      >
        <MessageCircle className="h-5 w-5 text-accent" aria-hidden="true" />
        {t('whatsapp')}
      </a>
    </Container>
  );
}
