import { describe, expect, it } from 'vitest';
import { getContent } from '@/lib/content/static-repository';
import {
  buildSubmission,
  createReference,
  LeadValidationError,
  OutboxLeadService,
  SpamDetectedError,
} from '@/lib/leads/lead-service';
import { openRevionDb } from '@/lib/offline/db';

const form = getContent().getForm('homeowners-v1');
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
const file = { key: 'homeowners-v1/x', owner: 'homeowners-v1', name: 'a.jpg', type: 'image/jpeg', size: 10, kind: 'jpeg', createdAt: '' };
const input = (answers: Record<string, unknown>, honeypot = '') => ({ form, answers, files: [file], locale: 'tr' as const, honeypot });

describe('createReference', () => {
  it('formats RV-YYMMDD-XXXX without ambiguous characters', () => {
    expect(createReference(new Date('2026-11-27T10:00:00Z'), () => 0)).toBe('RV-261127-AAAA');
    expect(createReference()).toMatch(/^RV-\d{6}-[A-HJ-NP-Z2-9]{4}$/);
  });
});

describe('buildSubmission', () => {
  it('validates with the shared schema and attaches file references', () => {
    const submission = buildSubmission(input(validAnswers), new Date('2026-11-27T10:00:00Z'));
    expect(submission).toMatchObject({ formId: 'homeowners-v1', door: 'homeowners', locale: 'tr', website: '' });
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

describe('OutboxLeadService', () => {
  it('queues the lead and removes the draft in one transaction', async () => {
    const dbPromise = openRevionDb('revion-lead-test');
    const db = await dbPromise;
    await db.put('drafts', { formId: form.id, door: 'homeowners', stepIndex: 0, answers: {}, schemaVersion: 1, updatedAt: '', expiresAt: '2999-01-01' });

    const service = new OutboxLeadService(() => dbPromise, () => new Date('2026-11-27T10:00:00Z'));
    const result = await service.submit(input(validAnswers));

    expect(result.status).toBe('queued');
    expect(result.reference).toMatch(/^RV-261127-/);
    const outbox = await db.getAll('outbox');
    expect(outbox).toHaveLength(1);
    expect(outbox[0]).toMatchObject({ reference: result.reference, fileKeys: [file.key], attempts: 0 });
    expect(await db.get('drafts', form.id)).toBeUndefined();
  });

  it('does not queue invalid leads', async () => {
    const dbPromise = openRevionDb('revion-lead-test-2');
    const service = new OutboxLeadService(() => dbPromise);
    await expect(service.submit(input({}))).rejects.toBeInstanceOf(LeadValidationError);
    expect(await (await dbPromise).count('outbox')).toBe(0);
  });
});
