import type { Logger } from '@revion/logger';
import {
  buildLeadAnswersSchema,
  createLeadReference,
  leadIntakeRequestSchema,
  piiFieldIds,
  type FileRef,
  type FormDefinition,
  type LeadIntakeResponse,
} from '@revion/schemas';
import { HttpError } from '../lib/http';

/** Contact fields promoted to their own (encrypted) columns. */
const CONTACT_FIELDS = ['fullName', 'phone', 'email'] as const;
/** Non-PII answers promoted to filterable columns. */
const COLUMN_FIELDS = ['company', 'city', 'preferredTime'] as const;

export interface ActiveForm {
  readonly id: string | number;
  readonly definition: FormDefinition;
}

export interface NewLead {
  readonly reference: string;
  readonly clientFormId: string;
  readonly door: string;
  readonly locale: string;
  readonly formDefinition: string | number;
  readonly schemaVersion: number;
  readonly fullName?: string;
  readonly phone?: string;
  readonly email?: string;
  readonly company?: string;
  readonly city?: string;
  readonly preferredTime?: string;
  readonly answers: Record<string, unknown>;
  /** Free-text PII answers (e.g. "details"); encrypted by the collection hook. */
  readonly privateAnswers?: Record<string, unknown>;
  readonly consentKvkkAt: string;
}

/** Port: persistence used by the intake flow (Payload adapter in services/payload-adapters.ts). */
export interface LeadStore {
  findActiveForm(formKey: string): Promise<ActiveForm | null>;
  findReferenceByClientFormId(clientFormId: string): Promise<string | null>;
  createLead(lead: NewLead): Promise<{ id: string | number }>;
  /** How many of these uploads belong to `draftId`, are unclaimed and not rejected. */
  countClaimableUploads(uploadIds: readonly string[], draftId: string): Promise<number>;
  /** Links this draft's unclaimed uploads to the lead. Returns the number linked. */
  claimUploads(uploadIds: readonly string[], leadId: string | number, draftId: string): Promise<number>;
}

/** Port: staff notification (e-mail; never contains PII — only reference + door). */
export interface LeadNotifier {
  leadReceived(info: { reference: string; door: string }): Promise<void>;
}

export interface LeadIntakeDeps {
  readonly store: LeadStore;
  readonly notifier: LeadNotifier;
  readonly logger: Logger;
  readonly now?: () => Date;
  readonly reference?: () => string;
}

/**
 * Accepts a lead from the website: validates the envelope AND the answers with
 * the same schemas the browser used, splits PII into encrypted columns, links
 * scanned uploads, and is idempotent per clientFormId.
 */
export class LeadIntakeService {
  constructor(private readonly deps: LeadIntakeDeps) {}

  async submit(body: unknown): Promise<LeadIntakeResponse & { created: boolean }> {
    const { store, notifier, logger } = this.deps;
    const parsed = leadIntakeRequestSchema.safeParse(body);
    if (!parsed.success) {
      // A filled honeypot also lands here (website must be '').
      throw new HttpError(400, 'invalid_request');
    }
    const { submission, clientFormId } = parsed.data;

    const existing = await store.findReferenceByClientFormId(clientFormId);
    if (existing) {
      logger.info('duplicate submission ignored', { reference: existing });
      return { reference: existing, status: 'received', created: false };
    }

    const form = await store.findActiveForm(submission.formId);
    if (!form) throw new HttpError(422, 'unknown_form');
    if (form.definition.version !== submission.formVersion)
      throw new HttpError(409, 'form_outdated');

    const answers = buildLeadAnswersSchema(form.definition).safeParse(submission.answers);
    if (!answers.success) {
      const fields = [...new Set(answers.error.issues.map((i) => String(i.path[0])))];
      logger.warn('lead answers invalid', { formId: submission.formId, fields });
      throw new HttpError(422, 'invalid_answers', { fields });
    }

    const lead = this.split(form, answers.data as Record<string, unknown>);
    if (lead.uploadIds.length) {
      const claimable = await store.countClaimableUploads(lead.uploadIds, clientFormId);
      if (claimable !== new Set(lead.uploadIds).size) {
        logger.warn('upload ownership mismatch', { requested: lead.uploadIds.length, claimable });
        throw new HttpError(422, 'invalid_uploads');
      }
    }
    const reference = (this.deps.reference ?? createLeadReference)();
    const now = (this.deps.now ?? (() => new Date()))();

    let id: string | number;
    try {
      ({ id } = await store.createLead({
        ...lead.columns,
        reference,
        clientFormId,
        door: form.definition.door,
        locale: submission.locale,
        formDefinition: form.id,
        schemaVersion: form.definition.version,
        answers: lead.answers,
        ...(Object.keys(lead.privateAnswers).length ? { privateAnswers: lead.privateAnswers } : {}),
        consentKvkkAt: now.toISOString(),
      }));
    } catch (err) {
      // A concurrent request with the same clientFormId won the unique constraint.
      const winner = await store.findReferenceByClientFormId(clientFormId);
      if (winner) {
        logger.info('concurrent duplicate resolved', { reference: winner });
        return { reference: winner, status: 'received', created: false };
      }
      throw err;
    }
    const linked = lead.uploadIds.length ? await store.claimUploads(lead.uploadIds, id, clientFormId) : 0;
    logger.info('lead created', { reference, door: form.definition.door, files: linked });

    try {
      await notifier.leadReceived({ reference, door: form.definition.door });
    } catch (err) {
      // Notification failure must not lose the lead.
      logger.error('lead notification failed', { reference, err });
    }
    return { reference, status: 'received', created: true };
  }

  /** Separates contact PII, other PII, file references and plain answers. */
  private split(form: ActiveForm, values: Record<string, unknown>) {
    const pii = new Set(piiFieldIds(form.definition));
    const fileFields = new Set(
      form.definition.steps.flatMap((s) =>
        s.fields.filter((f) => f.type === 'files').map((f) => f.id),
      ),
    );
    const columns: Partial<
      Record<(typeof CONTACT_FIELDS)[number] | (typeof COLUMN_FIELDS)[number], string>
    > = {};
    const answers: Record<string, unknown> = {};
    const privateAnswers: Record<string, unknown> = {};
    const uploadIds: string[] = [];

    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) continue;
      if (fileFields.has(key)) {
        uploadIds.push(...((value as FileRef[] | undefined) ?? []).map((f) => f.id));
      } else if (
        (CONTACT_FIELDS as readonly string[]).includes(key) ||
        (COLUMN_FIELDS as readonly string[]).includes(key)
      ) {
        if (String(value).startsWith('enc:')) throw new HttpError(422, 'invalid_answers', { fields: [key] });
        columns[key as keyof typeof columns] = String(value);
      } else if (key === 'kvkkConsent') {
        // Stored as consentKvkkAt timestamp.
      } else if (pii.has(key)) {
        privateAnswers[key] = value;
      } else {
        answers[key] = value;
      }
    }
    return { columns, answers, privateAnswers, uploadIds };
  }
}
