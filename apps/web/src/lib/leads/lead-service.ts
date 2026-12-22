import {
  buildLeadAnswersSchema,
  createLeadReference,
  leadSubmissionSchema,
  type FormDefinition,
  type Locale,
} from '@zarf/schemas';
import type { StoredObjectMeta } from '@zarf/storage';
import { createAppLogger } from '../logger';
import type { DraftStore } from '../offline/draft-store';

const log = createAppLogger('leads');

export interface SubmitLeadInput {
  readonly form: FormDefinition;
  readonly answers: Record<string, unknown>;
  readonly files: readonly StoredObjectMeta[];
  readonly locale: Locale;
  readonly honeypot: string;
  /** Reads a selected file's bytes (needed by adapters that upload). */
  readonly getFile?: (key: string) => Promise<Blob | null>;
  /** Idempotency key, stable across retries of the same submission. */
  readonly clientFormId?: string;
}

export interface SubmitLeadResult {
  readonly reference: string;
  /** `queued`: summary ready on this device, not transmitted; `sent`: accepted by the API. */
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

/** Shared with the API (single implementation in @zarf/schemas). */
export const createReference = createLeadReference;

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
 * Adapter for builds without an API: validates the lead, gives it a reference and removes the
 * draft. Nothing of a submitted lead is stored in the browser (Z9, ADR-0028): the result screen
 * keeps the summary in memory and the visitor sends it on WhatsApp or by phone.
 */
export class OnDeviceLeadService implements LeadService {
  constructor(
    private readonly drafts: () => Pick<DraftStore, 'remove'>,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async submit(input: SubmitLeadInput): Promise<SubmitLeadResult> {
    const now = this.now();
    try {
      buildSubmission(input, now);
    } catch (err) {
      log.warn('lead rejected', { formId: input.form.id, err });
      throw err;
    }
    const reference = createReference(now);
    await this.drafts().remove(input.form.id);
    log.info('lead summary ready', { formId: input.form.id, reference, files: input.files.length });
    return { reference, status: 'queued' };
  }
}
