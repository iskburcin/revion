import type { IDBPDatabase } from 'idb';
import {
  buildLeadAnswersSchema,
  leadSubmissionSchema,
  piiFieldIds,
  type FormDefinition,
  type Locale,
} from '@revion/schemas';
import type { StoredObjectMeta } from '@revion/storage';
import { createAppLogger } from '../logger';
import type { OutboxRecord, RevionDB } from '../offline/db';
import type { PersistencePolicy } from '../offline/persistence-policy';

const log = createAppLogger('leads');

export interface SubmitLeadInput {
  readonly form: FormDefinition;
  readonly answers: Record<string, unknown>;
  readonly files: readonly StoredObjectMeta[];
  readonly locale: Locale;
  readonly honeypot: string;
}

export interface SubmitLeadResult {
  readonly reference: string;
  /** `queued`: stored locally (phase 1 demo / offline); `sent`: accepted by the API. */
  readonly status: 'queued' | 'sent';
}

export class LeadValidationError extends Error {
  readonly code = 'lead_invalid';
  constructor(readonly fields: string[]) {
    super(`Invalid lead fields: ${fields.join(', ')}`);
    this.name = 'LeadValidationError';
  }
}

export class SpamDetectedError extends Error {
  readonly code = 'spam_detected';
}

/** Port: how a lead leaves the browser. */
export interface LeadService {
  submit(input: SubmitLeadInput): Promise<SubmitLeadResult>;
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Human-friendly reference, e.g. RV-261127-7K3M. */
const cryptoRandom = (): number => {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0]! / 2 ** 32;
};

export function createReference(now: Date = new Date(), random: () => number = cryptoRandom): string {
  const yy = String(now.getUTCFullYear()).slice(2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const suffix = Array.from({ length: 4 }, () => ALPHABET[Math.floor(random() * ALPHABET.length)]).join('');
  return `RV-${yy}${mm}${dd}-${suffix}`;
}

/** Validates answers + envelope with the shared schemas (same as the phase-2 API). */
export function buildSubmission(input: SubmitLeadInput, now: Date) {
  if (input.honeypot !== '') throw new SpamDetectedError('honeypot filled');
  const fileRefs = input.files.map((f) => ({ id: f.key, name: f.name, size: f.size, type: f.type, kind: f.kind }));
  const filesField = input.form.steps.flatMap((s) => s.fields).find((f) => f.type === 'files');
  const answers = filesField ? { ...input.answers, [filesField.id]: fileRefs } : input.answers;

  const parsed = buildLeadAnswersSchema(input.form).safeParse(answers);
  if (!parsed.success) {
    throw new LeadValidationError([...new Set(parsed.error.issues.map((i) => String(i.path[0])))]);
  }
  return leadSubmissionSchema.parse({
    formId: input.form.id,
    formVersion: input.form.version,
    door: input.form.door,
    locale: input.locale,
    answers: parsed.data,
    submittedAt: now.toISOString(),
    website: '',
  });
}

/**
 * Phase-1 adapter: validated submissions are queued in the IndexedDB outbox
 * (outbox pattern). Phase 2's HttpLeadService drains the outbox to the API in
 * Turkey and uploads files via presigned URLs. The UI clearly states that the
 * demo does not transmit anything yet.
 */
export class OutboxLeadService implements LeadService {
  constructor(
    private readonly db: () => Promise<IDBPDatabase<RevionDB>>,
    private readonly now: () => Date = () => new Date(),
    private readonly policy: () => Pick<PersistencePolicy, 'persistPii'> = () => ({ persistPii: false }),
  ) {}

  async submit(input: SubmitLeadInput): Promise<SubmitLeadResult> {
    const now = this.now();
    let payload;
    try {
      payload = buildSubmission(input, now);
    } catch (err) {
      log.warn('lead rejected', { formId: input.form.id, err });
      throw err;
    }
    const reference = createReference(now);
    // KVKK: on shared origins personal data never lands in browser storage, not even in the outbox.
    const pii = new Set(piiFieldIds(input.form));
    const stored = this.policy().persistPii
      ? payload
      : { ...payload, answers: Object.fromEntries(Object.entries(payload.answers).filter(([k]) => !pii.has(k))) };
    const record: OutboxRecord = {
      id: globalThis.crypto?.randomUUID?.() ?? reference,
      reference,
      payload: stored,
      fileKeys: input.files.map((f) => f.key),
      createdAt: now.toISOString(),
      attempts: 0,
    };
    const db = await this.db();
    const tx = db.transaction(['outbox', 'drafts'], 'readwrite');
    await Promise.all([tx.objectStore('outbox').put(record), tx.objectStore('drafts').delete(input.form.id), tx.done]);
    log.info('lead queued', { formId: input.form.id, reference, files: input.files.length });
    return { reference, status: 'queued' };
  }
}
