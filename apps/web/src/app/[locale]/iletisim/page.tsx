import { localize, type Locale } from '@zarf/schemas';
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { MapEmbed } from '@/components/maps/map-embed';
import { mapsDirectionsUrl } from '@/lib/maps';
import { JsonLd } from '@/components/seo/json-ld';
import { SocialLinks } from '@/components/social/social-links';
import { buttonClasses } from '@/components/ui/button';
import { LegalRoute } from '@/components/legal/legal-route';
import { Card } from '@/components/ui/layout';
import { getContent } from '@/lib/content/static-repository';
import { legalPageMetadata } from '@/lib/legal-pages';
import { localBusinessJsonLd } from '@/lib/seo';

type Params = Promise<{ locale: Locale }>;
const SLUG = 'iletisim';

export async function generateMetadata({ params }: { params: Params }) {
  return legalPageMetadata(SLUG, (await params).locale);
}

function ContactRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-accent">{icon}</span>
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
    </li>
  );
}

export default async function ContactPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  const wa = await getTranslations('whatsapp');
  const content = getContent();
  const site = content.getSiteConfig();
  const { contact, location } = site;

  // Contact page (Z7: one of the nine corporate pages). The H1 and the prose come from the
  // legal-page data; the contact rows, map and social links come from the site identity.
  const details = (
    <div className="mb-12 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <ul className="space-y-6">
            <ContactRow icon={<Phone className="h-5 w-5" aria-hidden="true" />} label={t('phone')}>
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="font-medium hover:text-accent">{contact.phone}</a>
            </ContactRow>
            <ContactRow icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />} label={t('whatsapp')}>
              <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(wa('message'))}`} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-accent">
                {wa('label')}
              </a>
            </ContactRow>
            {contact.email && (
              <ContactRow icon={<Mail className="h-5 w-5" aria-hidden="true" />} label={t('email')}>
                <a href={`mailto:${contact.email}`} className="font-medium break-words hover:text-accent">{contact.email}</a>
              </ContactRow>
            )}
            <ContactRow icon={<MapPin className="h-5 w-5" aria-hidden="true" />} label={t('address')}>
              <address className="not-italic">{localize(contact.address, locale)}</address>
            </ContactRow>
            <ContactRow icon={<Clock className="h-5 w-5" aria-hidden="true" />} label={t('hours')}>
              {localize(contact.workingHours, locale)}
            </ContactRow>
          </ul>
          <a href={mapsDirectionsUrl(location)} target="_blank" rel="noopener noreferrer" className={buttonClasses('secondary', 'md', 'mt-8 w-full')}>
            <Navigation className="h-4 w-4" aria-hidden="true" />
            {t('directions')}
          </a>
        </Card>

        <div className="lg:col-span-3">
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">{t('map.title')}</h2>
          <MapEmbed query={location.mapsQuery} locale={locale} />
        </div>
    </div>
  );

  return (
    <LegalRoute slug={SLUG} locale={locale} before={details} wide>
      <JsonLd data={localBusinessJsonLd(site, content.getServiceArea(), locale)} />
      <section className="mt-12" aria-labelledby="social-title">
        <h2 id="social-title" className="font-display text-2xl">{t('followUs')}</h2>
        {/* TODO(abi): ZARF sosyal hesapları açılınca showHandles geri gelsin (eski hesaplar @revion.*). */}
        <SocialLinks links={site.social} className="mt-4" />
      </section>
    </LegalRoute>
  );
}
