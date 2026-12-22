import { describe, expect, it } from 'vitest';
import {
  PAYMENT_PROVIDER_HOSTS,
  containsCardNumber,
  createPaymentLinkReference,
  hasLegalTodo,
  legalPageSchema,
  paymentAmountIssue,
  paymentLinkSchema,
  paymentLinkTransitionIssue,
  providerUrlIssue,
} from '../src';

describe('payment links (Z7, ADR-0024)', () => {
  it('accepts only exact provider hosts over https', () => {
    for (const host of PAYMENT_PROVIDER_HOSTS.paytr) expect(providerUrlIssue('paytr', `https://${host}/link/x`)).toBeNull();
    expect(providerUrlIssue('paytr', 'https://paytr.com.attacker.io/')).toMatch(/not a paytr host/);
    expect(providerUrlIssue('paynkolay', 'https://www.paytr.com/link/x')).toMatch(/not a paynkolay host/);
    expect(providerUrlIssue('paytr', 'http://www.paytr.com/')).toMatch(/https/);
    expect(providerUrlIssue('other', 'https://www.paytr.com/')).toMatch(/unknown provider/);
    expect(providerUrlIssue('paytr', 'not a url')).toMatch(/valid URL/);
  });

  it('validates amounts with two decimals', () => {
    expect(paymentAmountIssue(1500.55)).toBeNull();
    expect(paymentAmountIssue(0.1 + 0.2)).toBeNull(); // float noise is fine
    expect(paymentAmountIssue(0.123)).toMatch(/2 decimals/);
    expect(paymentAmountIssue(0)).toMatch(/greater/);
  });

  it('detects Luhn-valid card numbers only', () => {
    expect(containsCardNumber('4111 1111 1111 1111')).toBe(true);
    expect(containsCardNumber('4111 1111 1111 1112')).toBe(false);
    expect(containsCardNumber('+90 532 000 00 00')).toBe(false);
  });

  it('enforces the status machine and owner-only steps', () => {
    expect(paymentLinkTransitionIssue({ from: null, to: 'draft', isOwner: false })).toBeNull();
    expect(paymentLinkTransitionIssue({ from: null, to: 'paid', isOwner: true })).not.toBeNull();
    expect(paymentLinkTransitionIssue({ from: 'sent', to: 'paid', isOwner: false })).toMatch(/owner/);
    expect(paymentLinkTransitionIssue({ from: 'paid', to: 'cancelled', isOwner: true })).toMatch(/not allowed/);
  });

  it('makes ODM references and parses a full record', () => {
    expect(createPaymentLinkReference(new Date('2026-12-20T00:00:00Z'), () => 0)).toBe('ODM-261220-AAAA');
    const ok = paymentLinkSchema.safeParse({
      quoteReference: 'T-1',
      amount: 10,
      description: 'Avans',
      provider: 'paytr',
      providerUrl: 'https://www.paytr.com/link/a',
    });
    expect(ok.success).toBe(true);
    const bad = paymentLinkSchema.safeParse({ quoteReference: 'T-1', amount: 10, description: '4111111111111111', provider: 'paytr', providerUrl: 'https://x.io' });
    expect(bad.success).toBe(false);
  });
});

describe('legal TODO notes (Z7)', () => {
  it('blocks approval while any TODO note remains, not only TODO(hukuk)', () => {
    expect(hasLegalTodo('Metin <!-- TODO(abi): VKN -->')).toBe(true);
    expect(hasLegalTodo('Metin <!-- Sapma: sahip metni -->')).toBe(true);
    expect(hasLegalTodo('<!-- if:email -->x<!-- /if:email -->')).toBe(false);
    const page = {
      slug: 'kvkk',
      kind: 'legal',
      title: { tr: 'KVKK', en: 'KVKK' },
      version: '1.0',
      effectiveDate: '2027-01-01',
      body: { tr: 'Metin <!-- TODO(abi): VKN -->', en: 'Text' },
      reviewStatus: 'lawyer-approved',
      order: 0,
    };
    expect(legalPageSchema.safeParse(page).success).toBe(false);
    expect(legalPageSchema.safeParse({ ...page, body: { tr: 'Metin', en: 'Text' } }).success).toBe(true);
  });
});
