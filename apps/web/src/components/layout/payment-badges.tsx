import type { ContentFlagReader } from '@zarf/schemas';
import { useTranslations } from 'next-intl';

/**
 * Payment badge area at the bottom of the footer (brand doc §6, plan Ç2–Ç3, Z7).
 * Renders NOTHING until the owner switches `payments.badgesEnabled` on after the virtual-POS
 * approval; instalment wording additionally needs `payments.installmentsEnabled`.
 * Neutral text badges only: no card-brand logo files until the provider supplies approved
 * assets (TODO(abi Z-S4)), and no "256-bit" claim unless the provider's wording says so.
 * The card list must match the provider contract (security/ux review Z7): adjust it before
 * switching the flag on.
 */
export const PAYMENT_BADGES = ['Visa', 'Mastercard', 'Troy'] as const;

export function PaymentBadges({ flags }: { flags: Pick<ContentFlagReader, 'paymentBadges' | 'installments'> }) {
  const t = useTranslations('footer');
  const legal = useTranslations('legal.footer');
  if (!flags.paymentBadges) return null;
  return (
    <div data-testid="payment-badges" className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <ul aria-label={legal('paymentsLabel')} className="flex flex-wrap gap-2">
        {PAYMENT_BADGES.map((badge) => (
          <li key={badge} className="rounded-md border border-border bg-bg px-2 py-1 text-xs font-semibold tracking-wide text-ink">
            {badge}
          </li>
        ))}
        <li className="rounded-md border border-border bg-bg px-2 py-1 text-xs font-semibold text-ink">{legal('linkPayment')}</li>
      </ul>
      <p>
        {t('paymentLink')}
        {flags.installments && ` · ${t('installments')}`}
      </p>
    </div>
  );
}
