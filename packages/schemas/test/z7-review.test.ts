/** Z7 review follow-ups: URL edge cases, card guard, shared reference, legal body syntax, seed placeholder. */
import { describe, expect, it } from 'vitest';
import {
  LEGAL_TODO_MARKER,
  containsCardNumber,
  createLeadReference,
  createPaymentLinkReference,
  createReference,
  isUntouchedLegalPlaceholder,
  legalBodySyntaxIssues,
  providerUrlIssue,
} from '../src';

describe('providerUrlIssue edge cases', () => {
  it('rejects look-alike hosts, a trailing dot and explicit non-default ports', () => {
    expect(providerUrlIssue('paytr', 'https://paytr.com.evil.tld/link')).toMatch(/host/);
    expect(providerUrlIssue('paytr', 'https://evilpaytr.com/link')).toMatch(/host/);
    expect(providerUrlIssue('paytr', 'https://www.paytr.com./link')).toMatch(/host/);
    expect(providerUrlIssue('paytr', 'https://www.paytr.com:8443/link')).toMatch(/port/);
    expect(providerUrlIssue('paytr', 'https://user:pw@www.paytr.com/link')).toMatch(/credentials/);
    expect(providerUrlIssue('paynkolay', 'https://www.paytr.com/link')).toMatch(/host/);
  });

  it('accepts an explicit default port (URL normalises it away)', () => {
    expect(providerUrlIssue('paytr', 'https://www.paytr.com:443/link')).toBeNull();
  });
});

describe('containsCardNumber', () => {
  const pan = '4111111111111111';
  it('finds a PAN with dot, underscore, dash or space separators', () => {
    expect(containsCardNumber('kart 4111.1111.1111.1111')).toBe(true);
    expect(containsCardNumber('kart 4111_1111_1111_1111')).toBe(true);
    expect(containsCardNumber('kart 4111-1111-1111-1111')).toBe(true);
    expect(containsCardNumber('kart 4111 1111 1111 1111')).toBe(true);
  });
  it('finds a PAN between other numbers or glued into a long digit run', () => {
    expect(containsCardNumber(`T 12 ${pan.match(/.{4}/g)!.join(' ')} 7`)).toBe(true);
    expect(containsCardNumber(`12345${pan}`)).toBe(true);
  });
  it('ignores ordinary references, phones and amounts', () => {
    expect(containsCardNumber('Teklif T-12, 1.500,50 TL, 0532 000 00 00')).toBe(false);
    expect(containsCardNumber('ODM-261220-7K3M')).toBe(false);
  });
});

describe('createReference', () => {
  const now = new Date('2026-12-20T10:00:00Z');
  it('keeps the lead and payment-link formats', () => {
    expect(createReference('X', now, () => 0)).toBe('X-261220-AAAA');
    expect(createLeadReference(now)).toMatch(/^RV-261220-[A-Z2-9]{4}$/);
    expect(createPaymentLinkReference(now)).toMatch(/^ODM-261220-[A-Z2-9]{4}$/);
  });
});

describe('legalBodySyntaxIssues', () => {
  it('accepts known, paired markers and tokens', () => {
    expect(legalBodySyntaxIssues('a <!-- if:email -->{{email}}<!-- /if:email --> b {{legalName}}')).toEqual([]);
  });
  it('reports unknown flags/tokens, unpaired, nested markers and open comments', () => {
    expect(legalBodySyntaxIssues('<!-- if:nope -->x<!-- /if:nope -->').join()).toMatch(/nope/);
    expect(legalBodySyntaxIssues('{{iban}}').join()).toMatch(/iban/);
    expect(legalBodySyntaxIssues('<!-- if:email -->x').length).toBeGreaterThan(0);
    expect(legalBodySyntaxIssues('<!-- if:email --><!-- if:vkn -->x<!-- /if:vkn --><!-- /if:email -->').length).toBeGreaterThan(0);
    expect(legalBodySyntaxIssues('text <!-- open').length).toBeGreaterThan(0);
  });
});

describe('isUntouchedLegalPlaceholder', () => {
  const placeholder = { reviewStatus: 'draft', version: '0.1', body: `${LEGAL_TODO_MARKER}: metin gelecek` };
  it('is true only for the untouched Z2 placeholder', () => {
    expect(isUntouchedLegalPlaceholder(placeholder)).toBe(true);
    expect(isUntouchedLegalPlaceholder({ ...placeholder, version: '0.2' })).toBe(false);
    expect(isUntouchedLegalPlaceholder({ ...placeholder, reviewStatus: 'approved' })).toBe(false);
    expect(isUntouchedLegalPlaceholder({ ...placeholder, body: 'Edited by staff' })).toBe(false);
  });
});
