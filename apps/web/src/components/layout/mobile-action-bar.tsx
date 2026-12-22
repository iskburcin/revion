'use client';

import { ArrowRight, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { buttonClasses } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import { ROUTES, whatsappHref } from '@/lib/site-links';

/** Pages that are the form itself: the bar would only repeat (and cover) its buttons. */
export function isFormPage(pathname: string): boolean {
  const path = pathname.replace(/\/$/, '');
  return path === ROUTES.preAnalysis || path.endsWith('/kesif');
}

/** Door pages (`/<door-slug>`) render their own bar with a door-aware primary button. */
export function isDoorPage(pathname: string, doorSlugs: readonly string[]): boolean {
  const path = pathname.replace(/\/$/, '');
  return doorSlugs.some((slug) => path === `/${slug}`);
}

/**
 * Sticky bottom bar below `lg` (ZARF brief §8, brand doc §4; ADR-0022): "Ön Değerlendirme
 * Talep Et" + "WhatsApp", clear of the iOS home indicator and side notches (safe-area
 * insets). A spacer of the same height keeps the last content (footer) readable, so the
 * bar never covers content. Form pages have their own actions (stepper, WhatsApp
 * hand-off on the summary), so the bar is not rendered there at all.
 *
 * Door pages pass `primary` (a link that carries the visitor's scenario / building-type
 * selection into the form, brief §5); the layout instance passes `doorSlugs` and stays
 * out of their way, so a phone never shows two bars.
 */
export function MobileActionBar({
  whatsapp,
  doorSlugs = [],
  primary,
}: {
  whatsapp: string;
  doorSlugs?: readonly string[];
  primary?: ReactNode;
}) {
  const t = useTranslations('nav');
  const wa = useTranslations('whatsapp');
  const pathname = usePathname();
  if (isFormPage(pathname)) return null;
  if (!primary && isDoorPage(pathname, doorSlugs)) return null;

  return (
    <>
      <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] lg:hidden" />
      <div
        data-testid="mobile-action-bar"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 px-[max(0.75rem,env(safe-area-inset-left))] pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
      >
        <div className="mx-auto flex max-w-xl gap-2">
          {primary}
          {!primary && (
            <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'md', 'min-w-0 flex-1 px-4')}>
              {/* The full label needs ~400 px next to WhatsApp; narrower phones get the short one. */}
              <span className="truncate max-[399px]:hidden">{t('cta')}</span>
              <span className="truncate min-[400px]:hidden">{t('ctaShort')}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
          <a
            href={whatsappHref(whatsapp, wa('message'))}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses('secondary', 'md', 'shrink-0 px-4')}
          >
            <MessageCircle className="h-5 w-5 text-accent" aria-hidden="true" />
            <span className="max-[359px]:sr-only">{t('whatsappShort')}</span>
            <span className="sr-only"> {t('newTab')}</span>
          </a>
        </div>
      </div>
    </>
  );
}
