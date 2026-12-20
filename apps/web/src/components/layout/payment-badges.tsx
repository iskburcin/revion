import type { ContentFlagReader } from '@zarf/schemas';
import { useTranslations } from 'next-intl';

/**
 * Payment note slot in the footer (brand doc §6, plan Ç2–Ç3). Renders nothing until the
 * owner switches `payments.badgesEnabled` on after the virtual-POS approval; installment
 * wording needs its own flag. No card-brand logos or "256-bit" claims here: Z7 adds the
 * provider's approved wording and assets.
 */
export function PaymentBadges({ flags }: { flags: Pick<ContentFlagReader, 'paymentBadges' | 'installments'> }) {
  const t = useTranslations('footer');
  if (!flags.paymentBadges) return null;
  return (
    <p data-testid="payment-badges" className="mt-1">
      {t('paymentLink')}
      {flags.installments && ` · ${t('installments')}`}
    </p>
  );
}
