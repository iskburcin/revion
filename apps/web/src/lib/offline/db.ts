import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction, type StoreNames } from 'idb';
import type { LeadSubmission } from '@zarf/schemas';
import type { StoredObjectMeta } from '@zarf/storage';
import { createAppLogger } from '../logger';
import { deleteLegacyDatabase } from './legacy-cleanup';

/**
 * Browser database `zarf` (see docs/architecture/data-model.md §1).
 * Every structural change bumps DB_VERSION and adds a numbered migration.
 */
export const DB_NAME = 'zarf';
export const DB_VERSION = 1;

export interface DraftRecord {
  readonly formId: string;
  readonly door: string;
  readonly stepIndex: number;
  readonly answers: Record<string, unknown>;
  /** Form definition version the answers were written against. */
  readonly schemaVersion: number;
  readonly updatedAt: string;
  readonly expiresAt: string;
}

export interface DraftFileRecord extends StoredObjectMeta {
  readonly blob: Blob;
}

export interface OutboxRecord {
  readonly id: string;
  readonly reference: string;
  readonly payload: LeadSubmission;
  readonly fileKeys: readonly string[];
  readonly createdAt: string;
  readonly attempts: number;
}

export interface ZarfDB extends DBSchema {
  drafts: { key: string; value: DraftRecord; indexes: { byExpiresAt: string } };
  draftFiles: { key: string; value: DraftFileRecord; indexes: { byOwner: string } };
  outbox: { key: string; value: OutboxRecord; indexes: { byCreatedAt: string } };
}

type UpgradeTx = IDBPTransaction<ZarfDB, StoreNames<ZarfDB>[], 'versionchange'>;
type Migration = (db: IDBPDatabase<ZarfDB>, tx: UpgradeTx) => void;

const MIGRATIONS: Readonly<Record<number, Migration>> = {
  1: (db) => {
    db.createObjectStore('drafts', { keyPath: 'formId' }).createIndex('byExpiresAt', 'expiresAt');
    db.createObjectStore('draftFiles', { keyPath: 'key' }).createIndex('byOwner', 'owner');
    db.createObjectStore('outbox', { keyPath: 'id' }).createIndex('byCreatedAt', 'createdAt');
  },
};

const log = createAppLogger('offline/db');

export function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

export function openZarfDb(name: string = DB_NAME): Promise<IDBPDatabase<ZarfDB>> {
  return openDB<ZarfDB>(name, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, tx) {
      const target = newVersion ?? DB_VERSION;
      for (let version = oldVersion + 1; version <= target; version += 1) {
        MIGRATIONS[version]?.(db, tx);
        log.info('db migrated', { version });
      }
    },
    blocked() {
      log.warn('db upgrade blocked by another tab');
    },
  });
}

let shared: Promise<IDBPDatabase<ZarfDB>> | undefined;

/** Lazily opened, shared connection. */
export function getDb(): Promise<IDBPDatabase<ZarfDB>> {
  shared ??= openZarfDb();
  return shared;
}

/**
 * Retention: removes outbox entries and stored files older than `ttlDays`
 * (drafts have their own expiresAt). Returns how many records were removed.
 */
export async function purgeStaleLocalData(db: IDBPDatabase<ZarfDB>, now: Date, ttlDays: number): Promise<number> {
  const cutoff = new Date(now.getTime() - ttlDays * 24 * 60 * 60 * 1000).toISOString();
  const outboxKeys = await db.getAllKeysFromIndex('outbox', 'byCreatedAt', IDBKeyRange.upperBound(cutoff));
  const fileKeys = (await db.getAll('draftFiles')).filter((f) => f.createdAt < cutoff).map((f) => f.key);
  const tx = db.transaction(['outbox', 'draftFiles'], 'readwrite');
  await Promise.all([
    ...outboxKeys.map((k) => tx.objectStore('outbox').delete(k)),
    ...fileKeys.map((k) => tx.objectStore('draftFiles').delete(k)),
    tx.done,
  ]);
  const removed = outboxKeys.length + fileKeys.length;
  if (removed) log.info('stale local data purged', { removed });
  return removed;
}

/**
 * App-wide retention sweep (data-model.md §1.3), run once per page load from the service-worker
 * manager. Submitted copies are no longer written (ADR-0028), so any left from an older version go
 * at once; drafts and files go when they are due. Skips browsers that never opened the database.
 */
export async function sweepLocalData(now: Date, ttlDays: number, name: string = DB_NAME): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  try {
    const known = await indexedDB.databases?.();
    if (known && !known.some((d) => d.name === name)) return;
    const db = name === DB_NAME ? await getDb() : await openZarfDb(name);
    await db.clear('outbox');
    const due = now.toISOString();
    const expired = (await db.getAll('drafts')).filter((d) => d.expiresAt <= due).map((d) => d.formId);
    await Promise.all(expired.map((id) => db.delete('drafts', id)));
    await purgeStaleLocalData(db, now, ttlDays);
  } catch (err) {
    log.warn('local data sweep failed', { err });
  }
}

/** "Verilerimi sil": wipes every locally stored draft, file and queued submission. */
export async function clearAllLocalData(db?: IDBPDatabase<ZarfDB>): Promise<void> {
  const database = db ?? (await getDb());
  const tx = database.transaction(['drafts', 'draftFiles', 'outbox'], 'readwrite');
  await Promise.all([
    tx.objectStore('drafts').clear(),
    tx.objectStore('draftFiles').clear(),
    tx.objectStore('outbox').clear(),
    tx.done,
  ]);
  if (isIndexedDbAvailable()) await deleteLegacyDatabase(indexedDB);
  log.info('local data cleared');
}
