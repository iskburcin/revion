import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import messages from '../messages/tr.json';
import { PaymentBadges } from '@/components/layout/payment-badges';

const renderBadges = (paymentBadges: boolean, installments: boolean) =>
  render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      <PaymentBadges flags={{ paymentBadges, installments }} />
    </NextIntlClientProvider>,
  );

describe('<PaymentBadges> (plan Ç2–Ç3, content flags)', () => {
  it('renders nothing while the badge flag is off, whatever the instalment flag says', () => {
    renderBadges(false, true);
    expect(screen.queryByTestId('payment-badges')).toBeNull();
  });

  it('shows the payment-link note, and instalments only with their own flag', () => {
    const { unmount } = renderBadges(true, false);
    expect(screen.getByTestId('payment-badges')).toHaveTextContent('Linkle Ödeme');
    expect(screen.getByTestId('payment-badges')).not.toHaveTextContent(/taksit/i);
    unmount();
    renderBadges(true, true);
    expect(screen.getByTestId('payment-badges')).toHaveTextContent(/taksit/i);
  });
});
