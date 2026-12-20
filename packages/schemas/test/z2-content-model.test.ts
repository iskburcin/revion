import { describe, expect, it } from 'vitest';
import {
  caseScenarioSchema,
  companySchema,
  contentFlagsSchema,
  DEFAULT_CONTENT_FLAGS,
  isLegalPageFinal,
  LEGAL_PAGE_SLUGS,
  LEGAL_TODO_MARKER,
  legalPageSchema,
  readContentFlags,
  sloganAllowed,
} from '../src';

const s = (text: string) => ({ tr: text, en: text });

describe('company identity (brand doc §1)', () => {
  it('keeps VKN and domain optional but validates them when given', () => {
    expect(companySchema.safeParse({ taxOffice: 'Karacabey' }).success).toBe(true);
    expect(companySchema.safeParse({ taxOffice: 'Karacabey', taxNumber: '1234567890' }).success).toBe(true);
    expect(companySchema.safeParse({ taxOffice: 'Karacabey', taxNumber: '12345678901' }).success).toBe(false); // TCKN (KVKK)
    expect(companySchema.safeParse({ taxOffice: 'Karacabey', taxNumber: '12345' }).success).toBe(false);
    expect(companySchema.safeParse({ taxOffice: 'Karacabey', domain: 'www.zarfakustik.com' }).success).toBe(true);
    expect(companySchema.safeParse({ taxOffice: 'Karacabey', domain: 'https://zarfakustik.com/' }).success).toBe(false);
  });

  it('allows the slogan only on listed surfaces', () => {
    expect(sloganAllowed({ sloganPlacements: ['hero', 'footer'] }, 'footer')).toBe(true);
    expect(sloganAllowed({ sloganPlacements: ['hero', 'footer'] }, 'social')).toBe(false);
  });
});

describe('content flags (plan Ç1–Ç3)', () => {
  it('starts with everything off', () => {
    expect(DEFAULT_CONTENT_FLAGS).toEqual({
      payments: { badgesEnabled: false, installmentsEnabled: false },
      trust: { turkakPartner: null },
    });
    expect(readContentFlags(undefined)).toEqual({ paymentBadges: false, installments: false, accreditedPartner: null });
  });

  it('needs a verified lab with scope and date before naming a partner', () => {
    const partner = { name: 'Lab', accreditationNumber: 'AB-0001-T', scope: s('Yerinde ses ölçümü'), verifiedAt: '2026-12-20' };
    expect(contentFlagsSchema.safeParse({ trust: { turkakPartner: partner } }).success).toBe(true);
    expect(contentFlagsSchema.safeParse({ trust: { turkakPartner: { ...partner, verifiedAt: undefined } } }).success).toBe(false);
    expect(contentFlagsSchema.safeParse({ trust: { turkakPartner: { ...partner, url: 'http://lab.example' } } }).success).toBe(false);
  });
});

describe('legal pages (plan Ç4)', () => {
  const draft = {
    slug: 'kvkk',
    kind: 'legal',
    title: s('KVKK'),
    version: '0.1',
    effectiveDate: null,
    body: s(`${LEGAL_TODO_MARKER}: taslak`),
    reviewStatus: 'draft',
    order: 6,
  } as const;

  it('has the nine slugs of the site map', () => {
    expect(LEGAL_PAGE_SLUGS).toHaveLength(9);
    expect(legalPageSchema.safeParse(draft).success).toBe(true);
  });

  it('refuses an approved text without an effective date or with a TODO marker', () => {
    expect(legalPageSchema.safeParse({ ...draft, reviewStatus: 'lawyer-approved', effectiveDate: '2027-01-01' }).success).toBe(false);
    expect(legalPageSchema.safeParse({ ...draft, reviewStatus: 'lawyer-approved', body: s('Metin') }).success).toBe(false);
    const ok = legalPageSchema.parse({ ...draft, reviewStatus: 'lawyer-approved', body: s('Metin'), effectiveDate: '2027-01-01', version: '1.0' });
    expect(isLegalPageFinal(ok)).toBe(true);
    expect(isLegalPageFinal(legalPageSchema.parse(draft))).toBe(false);
  });
});

describe('case scenarios (plan Ç6)', () => {
  const base = { slug: 'x', kind: 'illustrative', door: 'mechanical', title: s('t'), problem: s('p'), application: s('a'), result: s('r') } as const;

  it('accepts an illustrative scenario and rejects retired doors', () => {
    expect(caseScenarioSchema.safeParse(base).success).toBe(true);
    expect(caseScenarioSchema.safeParse({ ...base, door: 'homeowners' }).success).toBe(false);
  });

  it('needs recorded client permission for a real case', () => {
    expect(caseScenarioSchema.safeParse({ ...base, kind: 'real' }).success).toBe(false);
    expect(caseScenarioSchema.safeParse({ ...base, kind: 'real', permissionConfirmed: true }).success).toBe(true);
  });
});
