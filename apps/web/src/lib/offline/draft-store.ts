import type { IDBPDatabase } from 'idb';
import {
  buildFieldSchema,
  isFieldVisible,
  piiFieldIds,
  type FormDefinition,
} from '@revion/schemas';
import { createAppLogger } from '../logger';
import type { DraftRecord, RevionDB } from './db';
import type { PersistencePolicy } from './persistence-policy';

const log = createAppLogger('offline/drafts');
const DAY_MS = 24 * 60 * 60 * 1000;

/** Port for draft persistence (IndexedDB in browsers, memory as fallback/tests). */
export interface DraftStore {
  load(formId: string): Promise<DraftRecord | undefined>;
  save(record: DraftRecord): Promise<void>;
  remove(formId: string): Promise<void>;
  /** Deletes drafts whose expiresAt is in the past. Returns the removed form ids. */
  purgeExpired(now: Date): Promise<string[]>;
}

export class IndexedDbDraftStore implements DraftStore {
  constructor(private readonly db: () => Promise<IDBPDatabase<RevionDB>>) {}

  async load(formId: string) {
    return (await this.db()).get('drafts', formId);
  }

  async save(record: DraftRecord) {
    await (await this.db()).put('drafts', record);
  }

  async remove(formId: string) {
    await (await this.db()).delete('drafts', formId);
  }

  async purgeExpired(now: Date) {
    const db = await this.db();
    const range = IDBKeyRange.upperBound(now.toISOString());
    const expired = await db.getAllKeysFromIndex('drafts', 'byExpiresAt', range);
    await Promise.all(expired.map((key) => db.delete('drafts', key)));
    return expired;
  }
}

export class MemoryDraftStore implements DraftStore {
  private readonly records = new Map<string, DraftRecord>();
  async load(formId: string) {
    return this.records.get(formId);
  }
  async save(record: DraftRecord) {
    this.records.set(record.formId, record);
  }
  async remove(formId: string) {
    this.records.delete(formId);
  }
  async purgeExpired(now: Date) {
    const expired = [...this.records.values()]
      .filter((r) => r.expiresAt <= now.toISOString())
      .map((r) => r.formId);
    expired.forEach((id) => this.records.delete(id));
    return expired;
  }
}

/** Removes PII fields when the policy forbids persisting them. */
export function stripForPersistence(
  form: FormDefinition,
  answers: Record<string, unknown>,
  policy: PersistencePolicy,
): Record<string, unknown> {
  // A hidden conditional field (e.g. e-mail after switching channel) is never kept (ADR-0018).
  const hidden = new Set(form.steps.flatMap((s) => s.fields.filter((f) => !isFieldVisible(f, answers)).map((f) => f.id)));
  const pii = policy.persistPii ? new Set<string>() : new Set(piiFieldIds(form));
  return Object.fromEntries(Object.entries(answers).filter(([key]) => !pii.has(key) && !hidden.has(key)));
}

/**
 * Re-validates restored answers against the CURRENT form definition:
 * unknown fields and values that no longer pass validation are dropped,
 * so a tampered or outdated draft can never inject bad data.
 */
export function sanitizeRestoredAnswers(
  form: FormDefinition,
  answers: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const step of form.steps) {
    for (const field of step.fields) {
      if (!(field.id in answers) || field.type === 'files') continue;
      const value = answers[field.id];
      if (buildFieldSchema({ ...field, required: false }).safeParse(value).success) {
        out[field.id] = value;
      }
    }
  }
  return out;
}

export function createDraftRecord(
  form: FormDefinition,
  stepIndex: number,
  answers: Record<string, unknown>,
  policy: PersistencePolicy,
  now: Date = new Date(),
): DraftRecord {
  return {
    formId: form.id,
    door: form.door,
    stepIndex,
    answers: stripForPersistence(form, answers, policy),
    schemaVersion: form.version,
    updatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + policy.ttlDays * DAY_MS).toISOString(),
  };
}

/** Loads a draft if it is still valid for this form; otherwise discards it. */
export async function restoreDraft(
  store: DraftStore,
  form: FormDefinition,
  now: Date = new Date(),
): Promise<{ stepIndex: number; answers: Record<string, unknown> } | undefined> {
  const record = await store.load(form.id);
  if (!record) return undefined;
  const malformed =
    !Number.isInteger(record.stepIndex) ||
    typeof record.answers !== 'object' ||
    record.answers === null ||
    Array.isArray(record.answers) ||
    typeof record.expiresAt !== 'string';
  if (malformed || record.expiresAt <= now.toISOString() || record.schemaVersion !== form.version) {
    await store.remove(form.id);
    log.info('stale draft discarded', { formId: form.id, schemaVersion: record.schemaVersion });
    return undefined;
  }
  const stepIndex = Math.min(Math.max(0, record.stepIndex), form.steps.length - 1);
  log.info('draft restored', { formId: form.id, stepIndex });
  return { stepIndex, answers: sanitizeRestoredAnswers(form, record.answers) };
}
