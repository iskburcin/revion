import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/lib/site-links';

/** Closing block of the knowledge-centre index and the FAQ: one action, the pre-assessment. */
export async function AssessmentCta() {
  const t = await getTranslations('knowledge');
  return (
    <aside aria-labelledby="ask-title" className="mt-12 border-t-4 border-accent pt-6 sm:mt-16">
      <h2 id="ask-title" className="font-display text-2xl leading-tight break-words sm:text-3xl">
        {t('askTitle')}
      </h2>
      <p className="mt-3 max-w-2xl text-base text-muted">{t('askBody')}</p>
      <Link href={ROUTES.preAnalysis} className={buttonClasses('primary', 'lg', 'mt-6 h-auto min-h-13 py-3 text-center')}>
        {t('askButton')}
        <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
      </Link>
    </aside>
  );
}
