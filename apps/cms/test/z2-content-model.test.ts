import { describe, expect, it } from 'vitest';
import { casePublishIssues } from '../src/collections/Cases';
import { legalApprovalIssues, legalLocaleIssues, legalStatusAfterEdit } from '../src/collections/LegalPages';
import { toContentFlags, validateDomain, validateTaxNumber } from '../src/fields/site-identity';

describe('site identity fields (ADR-0021)', () => {
  it('validates the VKN (no TCKN) and the bare domain', () => {
    expect(validateTaxNumber('')).toBe(true);
    expect(validateTaxNumber('1234567890')).toBe(true);
    expect(validateTaxNumber('12ab')).not.toBe(true);
    // KVKK regression: an 11-digit TCKN must never reach the public settings.
    expect(validateTaxNumber('12345678901')).not.toBe(true);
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

  const approved = {
    slug: 'kvkk',
    kind: 'legal',
    title: 'KVKK',
    version: '1.0',
    effectiveDate: '2027-01-01T09:00:00.000Z',
    body: 'Onaylı metin',
    reviewStatus: 'lawyer-approved',
  };

  it('regression: an editor edit of an approved text returns it to draft', () => {
    for (const field of ['body', 'title', 'effectiveDate', 'version', 'slug', 'kind'] as const) {
      const data = { ...approved, [field]: `${String(approved[field])}-x` };
      expect(legalStatusAfterEdit({ operation: 'update', isOwner: false, data, originalDoc: approved })).toBe('draft');
    }
  });

  it('keeps approval only for unchanged text or an owner-published new version', () => {
    expect(legalStatusAfterEdit({ operation: 'update', isOwner: false, data: { ...approved, order: 2 } as never, originalDoc: approved })).toBe('lawyer-approved');
    expect(legalStatusAfterEdit({ operation: 'update', isOwner: true, data: { ...approved, body: 'Yeni' }, originalDoc: approved })).toBe('draft');
    expect(legalStatusAfterEdit({ operation: 'update', isOwner: true, data: { ...approved, body: 'Yeni', version: '1.1' }, originalDoc: approved })).toBe('lawyer-approved');
  });

  it('never lets an editor create or approve a text', () => {
    expect(legalStatusAfterEdit({ operation: 'create', isOwner: false, data: approved })).toBe('draft');
    expect(legalStatusAfterEdit({ operation: 'update', isOwner: false, data: approved, originalDoc: { ...approved, reviewStatus: 'draft' } })).toBe('draft');
    expect(legalStatusAfterEdit({ operation: 'update', isOwner: true, data: approved, originalDoc: { ...approved, reviewStatus: 'draft' } })).toBe('lawyer-approved');
  });

  it('checks every locale before approval', () => {
    expect(legalLocaleIssues({ tr: 'Metin', en: 'Text' })).toEqual([]);
    expect(legalLocaleIssues({ tr: 'Metin', en: 'TODO(hukuk): x' })).toHaveLength(1);
  });
});

describe('case publish rules', () => {
  it('needs permission for a real case and blocks contact data', () => {
    expect(casePublishIssues({ kind: 'illustrative', title: 'Hidrofor' })).toEqual([]);
    expect(casePublishIssues({ kind: 'real' })).toHaveLength(1);
    expect(casePublishIssues({ kind: 'illustrative', problem: 'Arayın: 0532 123 45 67' })).toHaveLength(1);
  });
});
