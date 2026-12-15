import { describe, expect, it } from 'vitest';
import { getContent } from '@/lib/content/static-repository';
import { clearAllLocalData, openRevionDb } from '@/lib/offline/db';
import {
  createDraftRecord,
  IndexedDbDraftStore,
  MemoryDraftStore,
  restoreDraft,
  sanitizeRestoredAnswers,
  stripForPersistence,
} from '@/lib/offline/draft-store';
import { IndexedDbStorageProvider } from '@/lib/offline/indexeddb-storage-provider';
import {
  readOptOut,
  resolvePersistencePolicy,
  writeOptOut,
  type PersistencePolicy,
} from '@/lib/offline/persistence-policy';

const form = getContent().getForm('homeowners-v1');
const full: PersistencePolicy = { draftsEnabled: true, persistPii: true, ttlDays: 30 };
const shared: PersistencePolicy = { ...full, persistPii: false };
let dbCounter = 0;
const freshDb = () => {
  const db = openRevionDb(`revion-test-${dbCounter++}`);
  return () => db;
};

describe('persistence policy', () => {
  it('never persists PII on the shared github.io origin', () => {
    expect(resolvePersistencePolicy('iskburcin.github.io', false)).toEqual({ draftsEnabled: true, persistPii: false, ttlDays: 30 });
    expect(resolvePersistencePolicy('revion.com.tr', false).persistPii).toBe(true);
    expect(resolvePersistencePolicy('revion.com.tr', true).draftsEnabled).toBe(false);
  });

  it('reads and writes the opt-out flag defensively', () => {
    writeOptOut(window.localStorage, true);
    expect(readOptOut(window.localStorage)).toBe(true);
    writeOptOut(window.localStorage, false);
    expect(readOptOut(window.localStorage)).toBe(false);
    expect(readOptOut({ getItem: () => { throw new Error('blocked'); } })).toBe(false);
    expect(readOptOut(undefined)).toBe(false);
  });
});

describe('draft helpers', () => {
  const answers = { direction: ['above'], fullName: 'Ayşe', phone: '05321234567', description: 'secret' };

  it('strips PII fields when the policy forbids persisting them', () => {
    expect(stripForPersistence(form, answers, shared)).toEqual({ direction: ['above'] });
    expect(stripForPersistence(form, answers, full)).toEqual(answers);
  });

  it('never keeps a hidden conditional field in the draft — regression', () => {
    expect(stripForPersistence(form, { channel: 'phone', email: 'a@b.co' }, full)).toEqual({ channel: 'phone' });
    expect(stripForPersistence(form, { channel: 'email', email: 'a@b.co' }, full)).toEqual({ channel: 'email', email: 'a@b.co' });
  });

  it('drops unknown fields and invalid values on restore', () => {
    expect(
      sanitizeRestoredAnswers(form, { direction: ['above', 'hacked'], noiseType: 'impact', injected: '<script>', area: 20 }),
    ).toEqual({ noiseType: 'impact', area: 20 });
  });

  it('creates records with schema version and expiry', () => {
    const record = createDraftRecord(form, 2, answers, shared, new Date('2026-01-01T00:00:00Z'));
    expect(record).toMatchObject({ formId: form.id, stepIndex: 2, schemaVersion: form.version, expiresAt: '2026-01-31T00:00:00.000Z' });
    expect(record.answers).not.toHaveProperty('phone');
  });
});

describe.each([
  ['IndexedDbDraftStore', () => new IndexedDbDraftStore(freshDb())],
  ['MemoryDraftStore', () => new MemoryDraftStore()],
])('%s', (_name, makeStore) => {
  it('saves, restores and clamps the step index', async () => {
    const store = makeStore();
    await store.save({ ...createDraftRecord(form, 99, { noiseType: 'airborne' }, full), stepIndex: 99 });
    expect(await restoreDraft(store, form)).toEqual({ stepIndex: form.steps.length - 1, answers: { noiseType: 'airborne' } });
  });

  it('discards drafts from an older form version', async () => {
    const store = makeStore();
    await store.save({ ...createDraftRecord(form, 1, {}, full), schemaVersion: form.version - 1 });
    expect(await restoreDraft(store, form)).toBeUndefined();
    expect(await store.load(form.id)).toBeUndefined();
  });

  it('purges expired drafts', async () => {
    const store = makeStore();
    await store.save(createDraftRecord(form, 0, {}, full, new Date('2020-01-01T00:00:00Z')));
    expect(await store.purgeExpired(new Date('2026-01-01T00:00:00Z'))).toEqual([form.id]);
    expect(await restoreDraft(store, form)).toBeUndefined();
  });
});

describe('IndexedDbStorageProvider', () => {
  it('stores blobs locally and lists them per draft', async () => {
    const db = freshDb();
    const files = new IndexedDbStorageProvider(db, () => new Date('2026-01-01T00:00:00Z'));
    const meta = { name: 'a.jpg', type: 'image/jpeg', size: 3, kind: 'jpeg' };
    await files.put({ ...meta, key: 'f/1', owner: 'f' }, new Blob(['abc']));
    await files.put({ ...meta, key: 'f/2', owner: 'f' }, new Blob(['abc']));
    await files.put({ ...meta, key: 'g/1', owner: 'g' }, new Blob(['abc']));

    expect((await files.list('f')).map((m) => m.key)).toEqual(['f/1', 'f/2']);
    const stored = await files.get('f/1');
    expect(stored?.meta).not.toHaveProperty('blob');
    // jsdom Blobs lose their bytes through fake-indexeddb's structured clone; real browsers keep them
    // (verified in the e2e offline test). Here we only assert the record round-trips.
    expect(stored?.data).toBeDefined();
    await files.delete('f/1');
    expect(await files.get('f/1')).toBeNull();
    expect(await files.deleteByOwner('f')).toBe(1);

    await clearAllLocalData(await db());
    expect(await files.list('g')).toEqual([]);
  });
});
