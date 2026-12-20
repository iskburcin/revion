import { describe, expect, it } from 'vitest';
import { casePublishIssues } from '../src/collections/Cases';
import { legalApprovalIssues } from '../src/collections/LegalPages';
import { toContentFlags, validateDomain, validateTaxNumber } from '../src/fields/site-identity';

describe('site identity fields (ADR-0021)', () => {
  it('validates VKN/TCKN and the bare domain', () => {
    expect(validateTaxNumber('')).toBe(true);
    expect(validateTaxNumber('1234567890')).toBe(true);
    expect(validateTaxNumber('12ab')).not.toBe(true);
    expect(validateDomain('www.zarfakustik.com')).toBe(true);
    expect(validateDomain('https://www.zarfakustik.com')).not.toBe(true);
  });
});

describe('content flags from the admin', () => {
  it('defaults to everything off', () => {
    expect(toContentFlags(undefined)).toEqual({
      payments: { badgesEnabled: false, installmentsEnabled: false },
      trust: { turkakPartner: null },
    });
  });

  it('names a partner only when enabled and complete', () => {
    const partner = {
      enabled: true,
      name: 'Lab',
      accreditationNumber: 'AB-1',
      scope: { tr: 'Ses ölçümü', en: 'Sound measurement' },
      verifiedAt: '2026-12-20T00:00:00.000Z',
    };
    expect(toContentFlags({ accreditedPartner: partner }).trust.turkakPartner?.verifiedAt).toBe('2026-12-20');
    expect(toContentFlags({ accreditedPartner: { ...partner, enabled: false } }).trust.turkakPartner).toBeNull();
    // Half-filled partner: no lab is named, payment flags still apply.
    const flags = toContentFlags({ paymentBadges: true, accreditedPartner: { ...partner, verifiedAt: null } });
    expect(flags.trust.turkakPartner).toBeNull();
    expect(flags.payments.badgesEnabled).toBe(true);
  });
});

describe('legal page approval rules', () => {
  it('lets drafts through and blocks an incomplete approval', () => {
    expect(legalApprovalIssues({ reviewStatus: 'draft', body: 'TODO(hukuk): x' })).toEqual([]);
    expect(legalApprovalIssues({ reviewStatus: 'lawyer-approved', body: 'TODO(hukuk): x' })).toHaveLength(2);
    expect(legalApprovalIssues({ reviewStatus: 'lawyer-approved', body: 'Metin', effectiveDate: '2027-01-01' })).toEqual([]);
  });
});

describe('case publish rules', () => {
  it('needs permission for a real case and blocks contact data', () => {
    expect(casePublishIssues({ kind: 'illustrative', title: 'Hidrofor' })).toEqual([]);
    expect(casePublishIssues({ kind: 'real' })).toHaveLength(1);
    expect(casePublishIssues({ kind: 'illustrative', problem: 'Arayın: 0532 123 45 67' })).toHaveLength(1);
  });
});
