import { LOCALES, localize, type DoorId, type Locale } from '@zarf/schemas';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { BuildingDoor } from '@/components/door/building-door';
import { CommercialDoor } from '@/components/door/commercial-door';
import type { DoorPageProps } from '@/components/door/door-blocks';
import { DoorFormLink } from '@/components/door/door-interactive';
import { LegacyDoorRedirect, legacyRedirectMetadata } from '@/components/door/legacy-door-redirect';
import { MechanicalDoor } from '@/components/door/mechanical-door';
import { MobileActionBar } from '@/components/layout/mobile-action-bar';
import { BreadcrumbData } from '@/components/seo/breadcrumbs';
import { buttonClasses } from '@/components/ui/button';
import { getContent } from '@/lib/content/static-repository';
import { doorTheme } from '@/lib/door-theme';
import { pageMetadata } from '@/lib/seo';

type Params = Promise<{ locale: Locale; door: string }>;

export function generateStaticParams() {
  const content = getContent();
  // Current doors plus a redirect page for each retired door slug (ADR-0021).
  const slugs = [...content.listDoors().map((door) => door.slug), ...content.listLegacyDoorSlugs()];
  return LOCALES.flatMap((locale) => slugs.map((door) => ({ locale, door })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, door: slug } = await params;
  const door = getContent().getDoorBySlug(slug);
  if (!door) {
    const target = getContent().getDoorRedirect(slug);
    return target ? legacyRedirectMetadata(locale, target) : {};
  }
  return pageMetadata({
    locale,
    path: `/${door.slug}`,
    title: localize(door.label, locale),
    description: localize(door.teaser, locale),
  });
}

/** Each service has its own page, not a shared template (brief §6.2, ADR-0025). */
const DOOR_PAGES: Record<DoorId, (props: DoorPageProps) => Promise<ReactNode>> = {
  mechanical: MechanicalDoor,
  building: BuildingDoor,
  commercial: CommercialDoor,
};

export default async function DoorPage({ params }: { params: Params }) {
  const { locale, door: slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const door = content.getDoorBySlug(slug);
  if (!door) {
    const target = content.getDoorRedirect(slug);
    if (target) return <LegacyDoorRedirect locale={locale} door={target} />;
    notFound();
  }
  const t = await getTranslations('door');
  const Page = DOOR_PAGES[door.id];

  return (
    <div {...doorTheme(door.id)}>
      <BreadcrumbData locale={locale} trail={[{ name: localize(door.label, locale), path: `/${door.slug}/` }]} />
      <Page door={door} locale={locale} />
      {/* The one sticky bar on phones; its main button keeps a selection from the URL. */}
      <MobileActionBar
        whatsapp={content.getSiteConfig().contact.whatsapp}
        primary={
          <DoorFormLink slug={door.slug} scenarioIds={door.problems.map((p) => p.id)} className={buttonClasses('primary', 'md', 'min-w-0 flex-1 px-4')}>
            <span className="truncate">{t('stickyButton')}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </DoorFormLink>
        }
      />
    </div>
  );
}
