import { z } from 'zod';
import type { FieldDefinition, FormDefinition, StepDefinition } from './form-definition';

/**
 * Builds Zod schemas from a FormDefinition so that the browser stepper and
 * the (phase 2) API validate with exactly the same rules (DRY).
 *
 * Error messages are i18n KEYS (e.g. "validation.required"); the UI translates them.
 */

export const VALIDATION = {
  required: 'validation.required',
  email: 'validation.email',
  phone: 'validation.phone',
  tooLong: 'validation.tooLong',
  number: 'validation.number',
  min: 'validation.min',
  max: 'validation.max',
  choice: 'validation.choice',
  consent: 'validation.consent',
} as const;

/** Turkish mobile/landline or international E.164-ish numbers. */
export const PHONE_RE = /^\+?[0-9][0-9 ()-]{8,18}[0-9]$/;

/** Reference to an uploaded/stored file (never the file contents). */
export const MAX_FILE_REF_BYTES = 200 * 1024 * 1024;

export const fileRefSchema = z.object({
  id: z.string().min(1).max(200),
  // No control / bidi / zero-width characters (filename spoofing).
  name: z
    .string()
    .min(1)
    .max(255)
    // eslint-disable-next-line no-control-regex
    .refine((v) => !/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(v)),
  size: z.number().int().positive().max(MAX_FILE_REF_BYTES),
  type: z.string().max(100),
  kind: z.string().regex(/^[a-z0-9]{2,10}$/),
});
// NOTE (phase 2): the API must re-parse `answers` with buildLeadAnswersSchema(form);
// leadSubmissionSchema only validates the envelope.
export type FileRef = z.infer<typeof fileRefSchema>;

const emptyToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

/** Zod schema for a single field (exported for draft re-validation). */
export function buildFieldSchema(field: FieldDefinition): z.ZodType {
  switch (field.type) {
    case 'choice': {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      const one = z.enum(values, { error: VALIDATION.choice });
      if (field.multiple) {
        const many = z.array(one, { error: VALIDATION.required });
        return field.required ? many.min(1, VALIDATION.required) : many.optional();
      }
      return field.required
        ? z.preprocess(emptyToUndefined, z.enum(values, { error: VALIDATION.required }))
        : z.preprocess(emptyToUndefined, one.optional());
    }
    case 'text':
    case 'textarea': {
      const text = z
        .string({ error: VALIDATION.required })
        .trim()
        .max(field.maxLength, VALIDATION.tooLong);
      return field.required
        ? text.min(1, VALIDATION.required)
        : z.preprocess(emptyToUndefined, text.optional());
    }
    case 'number': {
      const num = z.coerce
        .number({ error: VALIDATION.number })
        .min(field.min, VALIDATION.min)
        .max(field.max, VALIDATION.max);
      return field.required
        ? z.preprocess(emptyToUndefined, num)
        : z.preprocess(emptyToUndefined, num.optional());
    }
    case 'email': {
      const email = z.email(VALIDATION.email);
      return field.required
        ? z.preprocess(emptyToUndefined, z.string({ error: VALIDATION.required }).pipe(email))
        : z.preprocess(emptyToUndefined, email.optional());
    }
    case 'tel': {
      const tel = z.string().trim().regex(PHONE_RE, VALIDATION.phone);
      return field.required
        ? z.preprocess(emptyToUndefined, z.string({ error: VALIDATION.required }).pipe(tel))
        : z.preprocess(emptyToUndefined, tel.optional());
    }
    case 'files': {
      const files = z.array(fileRefSchema, { error: VALIDATION.required });
      return field.required ? files.min(1, VALIDATION.required) : files.optional();
    }
    case 'consent':
      return field.required
        ? z.literal(true, { error: VALIDATION.consent })
        : z.boolean().optional();
  }
}

export function buildStepSchema(step: StepDefinition) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of step.fields) shape[field.id] = buildFieldSchema(field);
  return z.object(shape);
}

export function buildLeadAnswersSchema(form: FormDefinition) {
  return form.steps.reduce(
    (acc, step) => acc.extend(buildStepSchema(step).shape),
    z.object({}) as z.ZodObject<Record<string, z.ZodType>>,
  );
}

export type LeadAnswers = Record<string, unknown>;

/** Envelope sent to the API (phase 2) / stored in the outbox (phase 1). */
export const leadSubmissionSchema = z.object({
  formId: z.string().min(1),
  formVersion: z.number().int().positive(),
  door: z.string().min(1),
  locale: z.string().min(2),
  answers: z.record(z.string(), z.unknown()),
  submittedAt: z.iso.datetime(),
  /** Honeypot: must stay empty. Bots fill every input. */
  website: z.literal('').optional(),
});
export type LeadSubmission = z.infer<typeof leadSubmissionSchema>;

/** Ids of fields marked as personal data in a form definition. */
export function piiFieldIds(form: FormDefinition): string[] {
  return form.steps.flatMap((s) => s.fields.filter((f) => f.pii).map((f) => f.id));
}
