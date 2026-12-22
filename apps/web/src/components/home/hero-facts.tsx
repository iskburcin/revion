import { localize, sloganAllowed, type AccreditedPartner, type Locale, type SiteConfig } from '@zarf/schemas';
import { getTranslations } from 'next-intl/server';

/**
 * The short fact lines under the hero actions: service region, the accredited partner
 * lab (only when `trust.turkakPartner` is set: brand doc §3, ADR-0021) and the slogan
 * (only where `sloganPlacements` allows the hero). No unverified claims here.
 */
export async function HeroFacts({ site, partner, locale }: { site: SiteConfig; partner: AccreditedPartner | null; locale: Locale }) {
  const t = await getTranslations('home.hero');
  return (
    <ul className="mt-6 space-y-1.5 border-t border-border pt-4 text-sm">
      <li>{t('region')}</li>
      {partner && <li>{t('partner', { name: partner.name, number: partner.accreditationNumber, scope: localize(partner.scope, locale) })}</li>}
      {sloganAllowed(site, 'hero') && <li className="font-display text-base text-muted">“{localize(site.slogan, locale)}”</li>}
    </ul>
  );
}
