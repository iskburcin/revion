import { describe, expect, it } from 'vitest';
import { getContent } from '@/lib/content/static-repository';
import {
  buildSubmission,
  createReference,
  LeadValidationError,
  OnDeviceLeadService,
  SpamDetectedError,
} from '@/lib/leads/lead-service';
import { openZarfDb } from '@/lib/offline/db';
import { IndexedDbDraftStore } from '@/lib/offline/draft-store';

const form = getContent().getForm('building-v1');
const validAnswers = {
  rooms: ['bedroom'],
  source: ['ceiling'],
  noiseType: 'impact',
  wallType: 'unsure',
  fullName: 'Ayşe Yılmaz',
  phone: '0532 123 45 67',
  city: 'İstanbul / Kadıköy',
  kvkkConsent: true,
};
const file = { key: 'building-v1/x', owner: 'building-v1', name: 'a.jpg', type: 'image/jpeg', size: 10, kind: 'jpeg', createdAt: '' };
const input = (answers: Record<string, unknown>, honeypot = '') => ({ form, answers, files: [file], locale: 'tr' as const, honeypot });

describe('createReference', () => {
  it('formats ZA-YYMMDD-XXXX without ambiguous characters', () => {
    expect(createReference(new Date('2026-11-27T10:00:00Z'), () => 0)).toBe('ZA-261127-AAAA');
    expect(createReference()).toMatch(/^ZA-\d{6}-[A-HJ-NP-Z2-9]{4}$/);
  });
});

describe('buildSubmission', () => {
  it('validates with the shared schema and attaches file references', () => {
    const submission = buildSubmission(input(validAnswers), new Date('2026-11-27T10:00:00Z'));
    expect(submission).toMatchObject({ formId: 'building-v1', door: 'building', locale: 'tr', website: '' });
    expect(submission.answers.attachments).toEqual([{ id: file.key, name: 'a.jpg', size: 10, type: 'image/jpeg', kind: 'jpeg' }]);
  });

  it('reports invalid fields', () => {
    try {
      buildSubmission(input({ ...validAnswers, phone: '1', kvkkConsent: false }), new Date());
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(LeadValidationError);
      expect((err as LeadValidationError).fields.sort()).toEqual(['kvkkConsent', 'phone']);
    }
  });

  it('rejects bots that fill the honeypot', () => {
    expect(() => buildSubmission(input(validAnswers, 'http://spam'), new Date())).toThrow(SpamDetectedError);
  });
});

describe('OnDeviceLeadService (no API: nothing is transmitted or kept)', () => {
  it('returns a reference, removes the draft and stores nothing of the submitted lead', async () => {
    const db = await openZarfDb('zarf-lead-test');
    await db.put('drafts', { formId: form.id, door: 'building', stepIndex: 0, answers: {}, schemaVersion: 1, updatedAt: '', expiresAt: '2999-01-01' });
    const drafts = new IndexedDbDraftStore(async () => db);

    const service = new OnDeviceLeadService(() => drafts, () => new Date('2026-11-27T10:00:00Z'));
    const result = await service.submit(input(validAnswers));

    expect(result.status).toBe('queued');
    expect(result.reference).toMatch(/^ZA-261127-/);
    expect(await db.get('drafts', form.id)).toBeUndefined();
    // KVKK (Z9): also with "do not save drafts" chosen, no copy may appear in the browser.
    expect(await db.count('outbox')).toBe(0);
  });

  it('keeps the draft when the lead is invalid', async () => {
    const removed: string[] = [];
    const service = new OnDeviceLeadService(() => ({ remove: async (id: string) => void removed.push(id) }));
    await expect(service.submit(input({}))).rejects.toBeInstanceOf(LeadValidationError);
    expect(removed).toEqual([]);
  });
});
