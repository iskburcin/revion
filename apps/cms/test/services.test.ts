import { createLogger, createMemoryTransport } from '@zarf/logger';
import { formDefinitionSchema } from '@zarf/schemas';
import { describe, expect, it, vi } from 'vitest';
import { buildingForm } from '@zarf/content';
import { LeadIntakeService, type LeadStore, type NewLead } from '../src/services/lead-intake';
import { LoggingLeadNotifier } from '../src/services/lead-notifier';
import { ScanService } from '../src/services/scan';
import { UploadService, type ObjectStorage, type UploadRecord, type UploadStore } from '../src/services/uploads';
import type { VirusScanner } from '../src/lib/clamav';

const form = formDefinitionSchema.parse(buildingForm);
const memory = createMemoryTransport();
const logger = createLogger({ module: 'test', level: 'debug', transports: [memory] });

const validAnswers = {
  spaceType: 'residential',
  noiseType: 'impact',
  symptom: ['impact-above'],
  fullName: 'Ayşe Yılmaz',
  phone: '0532 123 45 67',
  email: 'ayse@example.com',
  city: 'İstanbul',
  area: 85,
  description: 'Gece 2’de başlıyor',
  attachments: [{ id: 'up-1', name: 'oda.png', size: 100, type: 'image/png', kind: 'png' }],
  kvkkConsent: true,
};
const request = (answers: Record<string, unknown> = validAnswers, extra: Record<string, unknown> = {}) => ({
  clientFormId: '7f0c3f43-9a70-4e5a-9d4c-0b3a3f1e9a11',
  submission: { formId: 'building-v1', formVersion: 3, door: 'building', locale: 'tr', answers, submittedAt: '2026-11-28T10:00:00Z', website: '', ...extra },
});

function fakeLeadStore(overrides: Partial<LeadStore> = {}) {
  const created: NewLead[] = [];
  const store: LeadStore = {
    findActiveForm: vi.fn(async (key) => (key === 'building-v1' ? { id: 11, definition: form } : null)),
    findReferenceByClientFormId: vi.fn(async () => null),
    createLead: vi.fn(async (lead) => {
      created.push(lead);
      return { id: 99 };
    }),
    countClaimableUploads: vi.fn(async (ids) => ids.length),
    claimUploads: vi.fn(async (ids) => ids.length),
    ...overrides,
  };
  return { store, created };
}

describe('LoggingLeadNotifier (S24: no notification channel yet)', () => {
  it('logs the reference and door only, never contact data', async () => {
    const transport = createMemoryTransport();
    const log = createLogger({ module: 'notifier', level: 'debug', transports: [transport] });
    await new LoggingLeadNotifier(log).leadReceived({ reference: 'ZA-261211-ABCD', door: 'building' });
    const entry = transport.records.at(-1)!;
    expect(entry).toMatchObject({ level: 'info', context: { reference: 'ZA-261211-ABCD', door: 'building' } });
    expect(JSON.stringify(transport.records)).not.toMatch(/phone|fullName|email/);
  });
});

describe('LeadIntakeService', () => {
  it('drops a symptom that is not offered for the chosen source (ADR-0023)', async () => {
    const { store, created } = fakeLeadStore();
    const service = new LeadIntakeService({ store, notifier: { leadReceived: vi.fn(async () => {}) }, logger, reference: () => 'ZA-261128-ABCE' });
    await service.submit(request({ ...validAnswers, symptom: ['neighbour-speech', 'impact-above', 'unsure'] }));
    expect(created[0]!.answers).toMatchObject({ symptom: ['impact-above', 'unsure'] });
  });

  it('keeps the e-mail optional and ignores answers of the old v2 form', async () => {
    const { store, created } = fakeLeadStore();
    const { email: _email, ...withoutEmail } = validAnswers;
    const service = new LeadIntakeService({ store, notifier: { leadReceived: vi.fn(async () => {}) }, logger, reference: () => 'ZA-261128-ABCF' });
    await service.submit(request({ ...withoutEmail, channel: 'phone', urgency: 'this-week', buildingType: 'concrete' }));
    expect(created[0]).not.toHaveProperty('email');
    expect(created[0]!.answers).not.toHaveProperty('channel');
    expect(created[0]!.answers).not.toHaveProperty('buildingType');
  });

  const make = (store: LeadStore, notify = vi.fn(async () => {})) =>
    new LeadIntakeService({ store, notifier: { leadReceived: notify }, logger, reference: () => 'ZA-261128-ABCD', now: () => new Date('2026-11-28T10:00:00Z') });

  it('creates a lead, splitting PII from answers and linking uploads', async () => {
    const { store, created } = fakeLeadStore();
    const notify = vi.fn(async () => {});
    const result = await make(store, notify).submit(request());

    expect(result).toEqual({ reference: 'ZA-261128-ABCD', status: 'received', created: true });
    const lead = created[0]!;
    expect(lead).toMatchObject({ fullName: 'Ayşe Yılmaz', phone: '0532 123 45 67', email: 'ayse@example.com', city: 'İstanbul', door: 'building', formDefinition: 11, schemaVersion: 3, consentKvkkAt: '2026-11-28T10:00:00.000Z' });
    expect(lead.answers).toEqual({ spaceType: 'residential', noiseType: 'impact', symptom: ['impact-above'], area: 85 });
    expect(lead.privateAnswers).toEqual({ description: 'Gece 2’de başlıyor' });
    expect(store.claimUploads).toHaveBeenCalledWith(['up-1'], 99, '7f0c3f43-9a70-4e5a-9d4c-0b3a3f1e9a11');
    // Notification carries no PII.
    expect(notify).toHaveBeenCalledWith({ reference: 'ZA-261128-ABCD', door: 'building' });
    expect(JSON.stringify(memory.records)).not.toContain('Ayşe');
  });

  it('is idempotent per clientFormId', async () => {
    const { store } = fakeLeadStore({ findReferenceByClientFormId: vi.fn(async () => 'ZA-261128-OLD1') });
    await expect(make(store).submit(request())).resolves.toMatchObject({ reference: 'ZA-261128-OLD1', created: false });
    expect(store.createLead).not.toHaveBeenCalled();
  });

  it('rejects bad envelopes, honeypot, unknown/outdated forms and invalid answers', async () => {
    const { store } = fakeLeadStore();
    const service = make(store);
    await expect(service.submit({})).rejects.toMatchObject({ status: 400 });
    await expect(service.submit(request(validAnswers, { website: 'spam' }))).rejects.toMatchObject({ code: 'invalid_request' });
    await expect(service.submit(request(validAnswers, { formId: 'nope' }))).rejects.toMatchObject({ status: 422, code: 'unknown_form' });
    await expect(service.submit(request(validAnswers, { formVersion: 1 }))).rejects.toMatchObject({ status: 409 });
    await expect(service.submit(request({ ...validAnswers, phone: '1', kvkkConsent: false }))).rejects.toMatchObject({
      status: 422,
      details: { fields: expect.arrayContaining(['phone', 'kvkkConsent']) },
    });
    expect(store.createLead).not.toHaveBeenCalled();
  });

  it('resolves a concurrent duplicate via the unique constraint (regression)', async () => {
    const find = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce('ZA-261128-WIN1');
    const { store } = fakeLeadStore({
      findReferenceByClientFormId: find,
      createLead: vi.fn(async () => {
        throw new Error('duplicate key value violates unique constraint');
      }),
    });
    await expect(make(store).submit(request())).resolves.toMatchObject({ reference: 'ZA-261128-WIN1', created: false });
    expect(store.claimUploads).not.toHaveBeenCalled();
  });

  it('rethrows create failures that are not duplicates', async () => {
    const { store } = fakeLeadStore({ createLead: vi.fn(async () => { throw new Error('db down'); }) });
    await expect(make(store).submit(request())).rejects.toThrow('db down');
  });

  it('refuses uploads that belong to another draft (file hijacking)', async () => {
    const { store } = fakeLeadStore({ countClaimableUploads: vi.fn(async () => 0) });
    await expect(make(store).submit(request())).rejects.toMatchObject({ status: 422, code: 'invalid_uploads' });
    expect(store.createLead).not.toHaveBeenCalled();
  });

  it('rejects ciphertext-looking contact values (would bypass encryption)', async () => {
    const { store } = fakeLeadStore();
    await expect(make(store).submit(request({ ...validAnswers, fullName: 'enc:v1:aaa:bbb:ccc' }))).rejects.toMatchObject({ details: { fields: ['fullName'] } });
  });

  it('keeps the lead when the notification fails', async () => {
    const { store } = fakeLeadStore();
    const result = await make(store, vi.fn(async () => { throw new Error('smtp down'); })).submit(request());
    expect(result.created).toBe(true);
  });
});

function fakeUploads(initial: UploadRecord[] = []) {
  const records = new Map(initial.map((r) => [r.id, { ...r }]));
  const store: UploadStore = {
    countPendingForDraft: vi.fn(async () => 0),
    declaredBytesForDraft: vi.fn(async () => 0),
    create: vi.fn(async (r) => {
      const id = `up-${records.size + 1}`;
      records.set(id, { ...r, id, scanStatus: 'awaiting_upload' });
      return { id };
    }),
    find: vi.fn(async (id) => records.get(id) ?? null),
    update: vi.fn(async (id, patch) => {
      Object.assign(records.get(id)!, patch);
    }),
  };
  const objects = new Map<string, Buffer>();
  const storage: ObjectStorage = {
    presignPost: vi.fn(async ({ key }) => ({ url: 'http://minio.test/zarf-private', fields: { key } })),
    head: vi.fn(async (_b, key) => (objects.has(key) ? { size: objects.get(key)!.length } : null)),
    get: vi.fn(async (_b, key) => {
      const body = objects.get(key);
      if (!body) throw new Error('NoSuchKey'); // same as S3
      return body;
    }),
    put: vi.fn(async (_b, key, body) => void objects.set(key, body)),
    delete: vi.fn(async (_b, key) => void objects.delete(key)),
  };
  return { store, storage, records, objects };
}

describe('UploadService', () => {
  const presignBody = { policyId: 'building', kind: 'png', size: 2048, type: 'image/png', draftId: '7f0c3f43-9a70-4e5a-9d4c-0b3a3f1e9a11' };

  it('issues a policy-constrained presigned POST into quarantine', async () => {
    const { store, storage, records } = fakeUploads();
    const service = new UploadService({ storage, store, bucket: 'zarf-private', logger, enqueueScan: vi.fn(), now: () => new Date('2026-11-28T00:00:00Z') });
    const res = await service.presign(presignBody);
    expect(res).toMatchObject({ uploadId: 'up-1', url: 'http://minio.test/zarf-private', expiresAt: '2026-11-28T00:05:00.000Z' });
    const record = records.get('up-1')!;
    expect(record.objectKey).toMatch(/^quarantine\/2026\/11\/.+\.png$/);
    expect(storage.presignPost).toHaveBeenCalledWith(expect.objectContaining({ maxBytes: 2048, contentType: 'image/png', expiresSeconds: 300 }));
  });

  it('rejects disallowed kinds, sizes, MIME mismatches and floods', async () => {
    const { store, storage } = fakeUploads();
    const service = new UploadService({ storage, store, bucket: 'b', logger, enqueueScan: vi.fn() });
    // Mechanical has no DWG in its policy (the building and commercial policies accept drawings).
    await expect(service.presign({ ...presignBody, policyId: 'mechanical', kind: 'dwg', type: '' })).rejects.toMatchObject({ status: 415 });
    await expect(service.presign({ ...presignBody, size: 201 * 1024 * 1024 })).rejects.toMatchObject({ status: 413 });
    await expect(service.presign({ ...presignBody, type: 'text/html' })).rejects.toMatchObject({ code: 'type_mismatch' });
    await expect(service.presign({ ...presignBody, policyId: 'nope' })).rejects.toMatchObject({ code: 'unknown_policy' });
    await expect(service.presign({ nope: 1 })).rejects.toMatchObject({ status: 400 });
    (store.countPendingForDraft as ReturnType<typeof vi.fn>).mockResolvedValueOnce(20);
    await expect(service.presign(presignBody)).rejects.toMatchObject({ status: 429 });
  });

  it('enforces the per-draft byte total server-side (10 × 200 MB, S30) — regression', async () => {
    const { store, storage } = fakeUploads();
    const service = new UploadService({ storage, store, bucket: 'b', logger, enqueueScan: vi.fn() });
    (store.declaredBytesForDraft as ReturnType<typeof vi.fn>).mockResolvedValueOnce(2000 * 1024 * 1024 - 1024);
    await expect(service.presign(presignBody)).rejects.toMatchObject({ status: 413, code: 'total_too_large' });
  });

  it('completes an upload and queues the scan; rejects oversize objects', async () => {
    const { store, storage, records, objects } = fakeUploads();
    const enqueueScan = vi.fn(async () => {});
    const service = new UploadService({ storage, store, bucket: 'b', logger, enqueueScan });
    const { uploadId } = await service.presign(presignBody);
    await expect(service.complete({ uploadId })).rejects.toMatchObject({ code: 'object_missing' });

    objects.set(records.get(uploadId)!.objectKey, Buffer.alloc(100));
    await expect(service.complete({ uploadId })).resolves.toEqual({ uploadId, status: 'pending' });
    expect(enqueueScan).toHaveBeenCalledWith(uploadId);
    await expect(service.complete({ uploadId })).resolves.toEqual({ uploadId, status: 'pending' }); // idempotent

    const second = await service.presign({ ...presignBody, size: 10 });
    objects.set(records.get(second.uploadId)!.objectKey, Buffer.alloc(11));
    await expect(service.complete({ uploadId: second.uploadId })).rejects.toMatchObject({ code: 'size_mismatch' });
    expect(records.get(second.uploadId)!.scanStatus).toBe('error');
    await expect(service.complete({ uploadId: 'missing' })).rejects.toMatchObject({ status: 404 });
  });
});

describe('ScanService', () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]);
  const record = (overrides: Partial<UploadRecord> = {}): UploadRecord => ({
    id: 'u1', draftId: 'd', bucket: 'b', objectKey: 'quarantine/2026/11/u1.png', kind: 'png', declaredSize: 100, mime: 'image/png', scanStatus: 'pending', ...overrides,
  });
  const clean: VirusScanner = { scan: async () => ({ clean: true }) };

  it('moves clean files to clean/ after stripping metadata', async () => {
    const { store, storage, objects, records } = fakeUploads([record()]);
    objects.set('quarantine/2026/11/u1.png', png);
    const sanitizeImage = vi.fn(async (b: Buffer) => b.subarray(0, 20));
    const status = await new ScanService({ storage, store, scanner: clean, sanitizeImage, logger }).process('u1');
    expect(status).toBe('clean');
    expect(objects.has('quarantine/2026/11/u1.png')).toBe(false);
    expect(objects.get('clean/2026/11/u1.png')).toHaveLength(20);
    expect(records.get('u1')).toMatchObject({ scanStatus: 'clean', objectKey: 'clean/2026/11/u1.png' });
    expect(sanitizeImage).toHaveBeenCalledWith(png, 'png');
  });

  it('rejects disguised files, infected files and scanner errors (fail closed)', async () => {
    for (const [content, scanner, expected] of [
      [Buffer.from('<html><script>'), clean, 'infected'],
      [png, { scan: async () => ({ clean: false as const, reason: 'infected' as const, signature: 'Eicar' }) }, 'infected'],
      [png, { scan: async () => ({ clean: false as const, reason: 'error' as const }) }, 'error'],
    ] as const) {
      const { store, storage, objects, records } = fakeUploads([record()]);
      objects.set('quarantine/2026/11/u1.png', content);
      const status = await new ScanService({ storage, store, scanner, sanitizeImage: async (b) => b, logger }).process('u1');
      expect(status).toBe(expected);
      expect(objects.size).toBe(0);
      expect(records.get('u1')!.scanStatus).toBe(expected);
    }
  });

  it('skips records that are not pending and handles read/sanitize failures', async () => {
    const done = fakeUploads([record({ scanStatus: 'clean' })]);
    expect(await new ScanService({ ...done, scanner: clean, sanitizeImage: async (b) => b, logger }).process('u1')).toBe('clean');
    expect(await new ScanService({ ...done, scanner: clean, sanitizeImage: async (b) => b, logger }).process('nope')).toBe('error');

    const unreadable = fakeUploads([record()]);
    expect(await new ScanService({ ...unreadable, scanner: clean, sanitizeImage: async (b) => b, logger }).process('u1')).toBe('error');

    const badImage = fakeUploads([record()]);
    badImage.objects.set('quarantine/2026/11/u1.png', png);
    const svc = new ScanService({ ...badImage, scanner: clean, sanitizeImage: async () => { throw new Error('corrupt'); }, logger });
    expect(await svc.process('u1')).toBe('error');
  });
});
