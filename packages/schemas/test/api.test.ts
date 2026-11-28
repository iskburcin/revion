import { describe, expect, it } from 'vitest';
import {
  createLeadReference,
  leadIntakeRequestSchema,
  leadIntakeResponseSchema,
  presignRequestSchema,
  presignResponseSchema,
  uploadCompleteSchema,
} from '../src';

const uuid = '7f0c3f43-9a70-4e5a-9d4c-0b3a3f1e9a11';
const submission = {
  formId: 'homeowners-v1',
  formVersion: 1,
  door: 'homeowners',
  locale: 'tr',
  answers: {},
  submittedAt: '2026-11-28T10:00:00Z',
  website: '',
};

describe('API contracts', () => {
  it('presign requests require a per-session UUID draft id and a sane kind', () => {
    const ok = { policyId: 'homeowners', kind: 'png', size: 10, type: 'image/png', draftId: uuid };
    expect(presignRequestSchema.safeParse(ok).success).toBe(true);
    expect(presignRequestSchema.safeParse({ ...ok, draftId: 'homeowners-v1' }).success).toBe(false);
    expect(presignRequestSchema.safeParse({ ...ok, kind: '../etc' }).success).toBe(false);
    expect(presignRequestSchema.safeParse({ ...ok, size: 0 }).success).toBe(false);
  });

  it('validates presign responses and upload completion', () => {
    expect(
      presignResponseSchema.safeParse({ uploadId: '1', url: 'https://files.test/b', fields: { key: 'k' }, expiresAt: '2026-11-28T10:05:00Z' }).success,
    ).toBe(true);
    expect(presignResponseSchema.safeParse({ uploadId: '1', url: 'not-a-url', fields: {}, expiresAt: 'x' }).success).toBe(false);
    expect(uploadCompleteSchema.safeParse({ uploadId: '' }).success).toBe(false);
  });

  it('lead intake requires a UUID idempotency key and an empty honeypot', () => {
    expect(leadIntakeRequestSchema.safeParse({ submission, clientFormId: uuid }).success).toBe(true);
    expect(leadIntakeRequestSchema.safeParse({ submission, clientFormId: 'abc' }).success).toBe(false);
    expect(leadIntakeRequestSchema.safeParse({ submission: { ...submission, website: 'spam' }, clientFormId: uuid }).success).toBe(false);
  });

  it('lead intake responses carry a well-formed reference', () => {
    expect(leadIntakeResponseSchema.safeParse({ reference: 'RV-261128-AB2C', status: 'received' }).success).toBe(true);
    expect(leadIntakeResponseSchema.safeParse({ reference: 'RV-1', status: 'received' }).success).toBe(false);
  });
});

describe('createLeadReference', () => {
  it('formats RV-YYMMDD-XXXX deterministically with an injected random source', () => {
    expect(createLeadReference(new Date('2026-01-05T00:00:00Z'), () => 0)).toBe('RV-260105-AAAA');
    expect(createLeadReference(new Date('2026-01-05T00:00:00Z'), () => 0.9999)).toBe('RV-260105-9999');
  });

  it('uses crypto randomness by default and avoids ambiguous characters', () => {
    const refs = new Set(Array.from({ length: 50 }, () => createLeadReference()));
    expect(refs.size).toBeGreaterThan(45);
    for (const ref of refs) expect(ref).toMatch(/^RV-\d{6}-[A-HJ-NP-Z2-9]{4}$/);
  });
});
