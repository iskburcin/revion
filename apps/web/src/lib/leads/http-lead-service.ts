import { leadIntakeResponseSchema } from '@revion/schemas';
import { PresignedUploadClient, StorageError, type FetchLike, type FileKindId } from '@revion/storage';
import { createAppLogger } from '../logger';
import { buildSubmission, LeadValidationError, type LeadService, type SubmitLeadInput, type SubmitLeadResult } from './lead-service';

const log = createAppLogger('leads/http');

export class LeadApiError extends Error {
  constructor(readonly code: string, readonly status: number) {
    super(`Lead API error: ${code}`);
    this.name = 'LeadApiError';
  }
}

export interface HttpLeadServiceOptions {
  readonly apiBaseUrl: string;
  readonly allowedUploadOrigins: readonly string[];
  readonly fetch?: FetchLike;
  readonly now?: () => Date;
}

/**
 * Phase-2 adapter: uploads files straight to object storage (presigned POST),
 * then posts the validated lead to the API in Türkiye. Same validation as
 * the server (shared schemas) runs first, so invalid data never leaves the browser.
 */
export class HttpLeadService implements LeadService {
  private readonly fetchImpl: FetchLike;
  private readonly uploader: PresignedUploadClient;

  constructor(private readonly options: HttpLeadServiceOptions) {
    this.fetchImpl = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
    this.uploader = new PresignedUploadClient({
      apiBaseUrl: `${options.apiBaseUrl}/api`,
      allowedUploadOrigins: options.allowedUploadOrigins,
      fetch: this.fetchImpl,
      logger: log,
    });
  }

  async submit(input: SubmitLeadInput): Promise<SubmitLeadResult> {
    const now = (this.options.now ?? (() => new Date()))();
    // Validate locally first (throws LeadValidationError / SpamDetectedError).
    buildSubmission(input, now);

    // Same key on every retry → the server never creates a duplicate lead; it also
    // binds the uploads to this submission (draftId).
    const clientFormId = input.clientFormId ?? globalThis.crypto.randomUUID();
    const filesField = input.form.steps.flatMap((s) => s.fields).find((f) => f.type === 'files');
    const uploaded = [];
    for (const meta of input.files) {
      const blob = await input.getFile?.(meta.key);
      if (!blob) throw new StorageError('Local file missing', 'not_found');
      const { uploadId } = await this.uploader.upload(blob, {
        policyId: filesField?.type === 'files' ? filesField.policyId : input.form.door,
        kind: meta.kind as FileKindId,
        size: meta.size,
        type: meta.type,
        draftId: clientFormId,
      });
      uploaded.push({ ...meta, key: uploadId });
    }

    const submission = buildSubmission({ ...input, files: uploaded }, now);
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.options.apiBaseUrl}/api/lead-intake`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({ submission, clientFormId }),
      });
    } catch (cause) {
      log.warn('lead api unreachable', { err: cause });
      throw new LeadApiError('network_error', 0);
    }
    const body = (await response.json().catch(() => ({}))) as { error?: string; details?: { fields?: string[] } };
    if (!response.ok) {
      if (body.error === 'invalid_answers') throw new LeadValidationError(body.details?.fields ?? []);
      throw new LeadApiError(body.error ?? 'unknown', response.status);
    }
    const parsed = leadIntakeResponseSchema.safeParse(body);
    if (!parsed.success) throw new LeadApiError('invalid_response', response.status);
    log.info('lead sent', { reference: parsed.data.reference, files: uploaded.length });
    return { reference: parsed.data.reference, status: 'sent' };
  }
}
