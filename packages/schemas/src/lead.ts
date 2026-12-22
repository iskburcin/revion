import { z } from 'zod';
import type { ChoiceOption, FieldDefinition, FormDefinition, StepDefinition } from './form-definition';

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

/** Whether a field is shown for these answers (`showIf`, see form-definition.ts). */
export function isFieldVisible(field: FieldDefinition, answers: Record<string, unknown>): boolean {
  if (!field.showIf) return true;
  const value = answers[field.showIf.field];
  return Array.isArray(value) ? value.includes(field.showIf.equals) : value === field.showIf.equals;
}

/** Whether a choice option is offered for these answers (`when`, ADR-0023). */
export function isOptionVisible(option: ChoiceOption, answers: Record<string, unknown>): boolean {
  if (!option.when) return true;
  const value = answers[option.when.field];
  // Unanswered (or cleared) controlling question: offer everything.
  if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) return true;
  const allowed = option.when.in;
  return Array.isArray(value) ? value.some((v) => allowed.includes(v as string)) : allowed.includes(value as string);
}

/** The options of a choice field offered for these answers. */
export function visibleOptions(field: Extract<FieldDefinition, { type: 'choice' }>, answers: Record<string, unknown>): ChoiceOption[] {
  return field.options.filter((option) => isOptionVisible(option, answers));
}

/**
 * Drops answers that point at options no longer offered (the visitor changed the
 * controlling answer). Conditions whose controlling field is not among `fields`
 * (a single step validated on its own) are left alone; the whole-form schema prunes them.
 * Returns the same object when nothing changes.
 */
export function pruneHiddenOptions(fields: readonly FieldDefinition[], answers: Record<string, unknown>): Record<string, unknown> {
  const ids = new Set(fields.map((f) => f.id));
  let out = answers;
  for (const field of fields) {
    if (field.type !== 'choice' || !field.options.some((o) => o.when && ids.has(o.when.field))) continue;
    const value = out[field.id];
    if (value === undefined) continue;
    const hidden = new Set(
      field.options.filter((o) => o.when && ids.has(o.when.field) && !isOptionVisible(o, out)).map((o) => o.value),
    );
    if (hidden.size === 0) continue;
    if (Array.isArray(value)) {
      const kept = value.filter((v) => !hidden.has(v as string));
      if (kept.length !== value.length) out = { ...out, [field.id]: kept };
    } else if (hidden.has(value as string)) {
      const { [field.id]: _dropped, ...rest } = out;
      out = rest;
    }
  }
  return out;
}

/**
 * Object schema for a list of fields. Conditional fields are validated only while
 * visible; a hidden field's value is dropped, so it is never stored or sent.
 * `showIf` always points inside the same step, so step and whole-form schemas agree.
 * Option conditions (`when`) may point at an earlier step: values of options that are
 * not offered are dropped (see `pruneHiddenOptions`).
 */
function buildFieldsSchema(fields: readonly FieldDefinition[]): z.ZodType<Record<string, unknown>> {
  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
  // Options that are not offered are dropped BEFORE validation, so a required choice
  // cannot pass with a value that is removed afterwards (regression, Z5 review).
  const prunedFirst = <T extends z.ZodType>(schema: T) =>
    z.preprocess((value) => (isRecord(value) ? pruneHiddenOptions(fields, value) : value), schema);
  const shape: Record<string, z.ZodType> = {};
  const conditional = fields.filter((f) => f.showIf);
  for (const field of fields) shape[field.id] = field.showIf ? z.unknown().optional() : buildFieldSchema(field);
  const base = z.object(shape);
  if (conditional.length === 0) return prunedFirst(base) as z.ZodType<Record<string, unknown>>;
  return prunedFirst(
    base
      .superRefine(
        (value, ctx) => {
          for (const field of conditional) {
            if (!isFieldVisible(field, value)) continue;
            const parsed = buildFieldSchema(field).safeParse(value[field.id]);
            for (const issue of parsed.error?.issues ?? [])
              ctx.addIssue({ code: 'custom', message: issue.message, path: [field.id, ...issue.path] });
          }
        },
        // Also run when other fields already failed, so every error shows at once.
        { when: ({ value }) => isRecord(value) },
      )
      .transform((value) => {
        const out: Record<string, unknown> = { ...value };
        for (const field of conditional) {
          const parsed = isFieldVisible(field, value) ? buildFieldSchema(field).safeParse(value[field.id]) : null;
          if (parsed?.success && parsed.data !== undefined) out[field.id] = parsed.data;
          else delete out[field.id];
        }
        return out;
      }),
  ) as z.ZodType<Record<string, unknown>>;
}

export function buildStepSchema(step: StepDefinition) {
  return buildFieldsSchema(step.fields);
}

export function buildLeadAnswersSchema(form: FormDefinition) {
  return buildFieldsSchema(form.steps.flatMap((step) => step.fields));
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
