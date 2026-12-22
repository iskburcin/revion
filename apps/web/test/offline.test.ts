import { describe, expect, it } from 'vitest';
import { formDefinitionSchema } from '@zarf/schemas';
import { getContent } from '@/lib/content/static-repository';
import { clearAllLocalData, openZarfDb, sweepLocalData } from '@/lib/offline/db';
import {
  createDraftRecord,
  IndexedDbDraftStore,
  MemoryDraftStore,
  restoreDraft,
  sanitizeRestoredAnswers,
  stripForPersistence,
} from '@/lib/offline/draft-store';
import { IndexedDbStorageProvider } from '@/lib/offline/indexeddb-storage-provider';
import { deleteLegacyDatabase, LEGACY_DB_NAME } from '@/lib/offline/legacy-cleanup';
import {
  LEGACY_OPT_OUT_KEY,
  migrateLegacyOptOut,
  OPT_OUT_KEY,
  readOptOut,
  resolvePersistencePolicy,
  writeOptOut,
  type PersistencePolicy,
} from '@/lib/offline/persistence-policy';

const form = getContent().getForm('building-v1');
const full: PersistencePolicy = { draftsEnabled: true, persistPii: true, ttlDays: 30 };
const shared: PersistencePolicy = { ...full, persistPii: false };
let dbCounter = 0;
const freshDb = () => {
  const db = openZarfDb(`zarf-test-${dbCounter++}`);
  return () => db;
};

describe('persistence policy', () => {
  it('never persists PII on the shared github.io origin', () => {
    expect(resolvePersistencePolicy('iskburcin.github.io', false)).toEqual({ draftsEnabled: true, persistPii: false, ttlDays: 30 });
    expect(resolvePersistencePolicy('zarfakustik.com', false).persistPii).toBe(true);
    expect(resolvePersistencePolicy('zarfakustik.com', true).draftsEnabled).toBe(false);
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

describe('pre-rebrand storage clean-up (ADR-0019)', () => {
  it('carries a legacy opt-out over to the new key and removes the old key', () => {
    window.localStorage.clear();
    window.localStorage.setItem(LEGACY_OPT_OUT_KEY, '1');
    expect(migrateLegacyOptOut(window.localStorage)).toBe(true);
    expect(window.localStorage.getItem(OPT_OUT_KEY)).toBe('1');
    expect(window.localStorage.getItem(LEGACY_OPT_OUT_KEY)).toBeNull();
    expect(migrateLegacyOptOut(window.localStorage)).toBe(false);
    expect(migrateLegacyOptOut({ getItem: () => { throw new Error('blocked'); }, setItem: () => {}, removeItem: () => {} })).toBe(false);
    window.localStorage.clear();
  });

  it('deletes the legacy IndexedDB database and keeps the new one', async () => {
    const legacy = await openZarfDb(LEGACY_DB_NAME);
    legacy.close();
    await deleteLegacyDatabase(indexedDB);
    const names = (await indexedDB.databases()).map((d) => d.name);
    expect(names).not.toContain(LEGACY_DB_NAME);
    await expect(deleteLegacyDatabase(undefined)).resolves.toBeUndefined();
    await expect(deleteLegacyDatabase(indexedDB)).resolves.toBeUndefined(); // already gone
  });

  it('"Verilerimi sil" also removes the legacy database', async () => {
    (await openZarfDb(LEGACY_DB_NAME)).close();
    await clearAllLocalData(await openZarfDb('zarf-clear-test'));
    expect((await indexedDB.databases()).map((d) => d.name)).not.toContain(LEGACY_DB_NAME);
  });
});

describe('draft helpers', () => {
  const answers = { symptom: ['impact-above'], fullName: 'Ayşe', phone: '05321234567', email: 'a@b.co', description: 'secret' };

  it('strips PII fields when the policy forbids persisting them', () => {
    expect(stripForPersistence(form, answers, shared)).toEqual({ symptom: ['impact-above'] });
    expect(stripForPersistence(form, answers, full)).toEqual(answers);
  });

  it('never keeps a hidden conditional field in the draft — regression', () => {
    // The v3 pre-assessment form has no `showIf`; the rule still holds for any form that does.
    const conditional = formDefinitionSchema.parse({
      id: 'c',
      door: 'building',
      version: 1,
      steps: [
        {
          id: 's',
          title: { tr: 'S', en: 'S' },
          fields: [
            { id: 'channel', type: 'choice', label: { tr: 'K', en: 'C' }, options: [{ value: 'phone', label: { tr: 'T', en: 'P' } }, { value: 'email', label: { tr: 'E', en: 'E' } }] },
            { id: 'email', type: 'email', label: { tr: 'E', en: 'E' }, pii: true, showIf: { field: 'channel', equals: 'email' } },
          ],
        },
      ],
    });
    expect(stripForPersistence(conditional, { channel: 'phone', email: 'a@b.co' }, full)).toEqual({ channel: 'phone' });
    expect(stripForPersistence(conditional, { channel: 'email', email: 'a@b.co' }, full)).toEqual({ channel: 'email', email: 'a@b.co' });
  });

  it('drops unknown fields and invalid values on restore', () => {
    expect(
      sanitizeRestoredAnswers(form, { symptom: ['impact-above', 'hacked'], noiseType: 'impact', injected: '<script>', area: 20 }),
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

describe('app-wide retention sweep (every page load)', () => {
  const now = new Date('2026-12-22T10:00:00Z');
  const draft = (formId: string, expiresAt: string) => ({ formId, door: 'building', stepIndex: 0, answers: {}, schemaVersion: 1, updatedAt: '', expiresAt });

  it('deletes due drafts and copies of submitted leads, keeps live drafts', async () => {
    const name = 'zarf-sweep-test';
    const db = await openZarfDb(name);
    await db.put('drafts', draft('old', '2026-12-21T10:00:00.000Z'));
    await db.put('drafts', draft('live', '2027-01-10T10:00:00.000Z'));
    await db.put('outbox', { id: '1', reference: 'ZA-1', payload: {} as never, fileKeys: [], createdAt: now.toISOString(), attempts: 0 });
    await sweepLocalData(now, 30, name);
    expect(await db.getAllKeys('drafts')).toEqual(['live']);
    expect(await db.count('outbox')).toBe(0);
  });

  it('does not create a database for visitors who never used a form', async () => {
    await sweepLocalData(now, 30, 'zarf-never-opened');
    expect((await indexedDB.databases()).map((d) => d.name)).not.toContain('zarf-never-opened');
  });
});
