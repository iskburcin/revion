import { z } from 'zod';
import { doorIdSchema } from './door';
import { localizedStringSchema } from './i18n';

/**
 * Form definitions are DATA (phase 2: edited in the admin panel).
 * The same definition drives the stepper UI and the validation schema (see lead.ts).
 */

const idSchema = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'field ids must be identifiers');
/**
 * Choice values may also contain `-` so the shared vocabulary keys (`light-steel`,
 * door scenario ids such as `neighbour-wall`) can be used as they are (ADR-0018).
 */
export const OPTION_VALUE_RE = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
const optionValueSchema = z.string().regex(OPTION_VALUE_RE, 'option values must be keys');

/** Inline guidance shown under a field / option ("how do I tell?"). */
export const guideSchema = z.object({
  title: localizedStringSchema,
  body: localizedStringSchema,
  /** Optional related blog post slug for "read more". */
  blogSlug: z.string().optional(),
});
export type Guide = z.infer<typeof guideSchema>;

/**
 * Dependent option (ADR-0023): offered only while an EARLIER choice field (same or an
 * earlier step) has one of `in`. While that field is unanswered every option is offered.
 * A value whose option is not offered is dropped on submit (see `pruneHiddenOptions`).
 */
export const optionConditionSchema = z.object({
  field: idSchema,
  in: z.array(optionValueSchema).min(1),
});
export type OptionCondition = z.infer<typeof optionConditionSchema>;

export const choiceOptionSchema = z.object({
  value: optionValueSchema,
  label: localizedStringSchema,
  hint: localizedStringSchema.optional(),
  icon: z.string().optional(),
  when: optionConditionSchema.optional(),
});
export type ChoiceOption = z.infer<typeof choiceOptionSchema>;

const baseField = {
  id: idSchema,
  label: localizedStringSchema,
  help: localizedStringSchema.optional(),
  guide: guideSchema.optional(),
  required: z.boolean().default(false),
  /** Personal data: never persisted in drafts on shared origins, always redacted in logs. */
  pii: z.boolean().default(false),
  /**
   * Show (and validate) the field only when an earlier choice field of the same step has
   * this value, e.g. the e-mail field only when the preferred channel is e-mail (S26).
   * A hidden field's value is dropped on submit.
   */
  showIf: z.object({ field: idSchema, equals: optionValueSchema }).optional(),
};

export const choiceFieldSchema = z.object({
  ...baseField,
  type: z.literal('choice'),
  multiple: z.boolean().default(false),
  options: z.array(choiceOptionSchema).min(2),
});

export const textFieldSchema = z.object({
  ...baseField,
  type: z.enum(['text', 'textarea']),
  maxLength: z.number().int().positive().default(500),
  placeholder: localizedStringSchema.optional(),
});

export const numberFieldSchema = z.object({
  ...baseField,
  type: z.literal('number'),
  min: z.number().default(0),
  max: z.number().default(1_000_000),
  unit: z.string().optional(),
});

export const contactFieldSchema = z.object({
  ...baseField,
  type: z.enum(['email', 'tel']),
  placeholder: localizedStringSchema.optional(),
});

export const filesFieldSchema = z.object({
  ...baseField,
  type: z.literal('files'),
  /** Key of an upload policy defined in @zarf/storage. */
  policyId: z.string(),
});

export const consentFieldSchema = z.object({
  ...baseField,
  type: z.literal('consent'),
  /** Route of the document the user consents to (e.g. /kvkk). */
  documentHref: z.string(),
});

export const fieldSchema = z.discriminatedUnion('type', [
  choiceFieldSchema,
  textFieldSchema,
  numberFieldSchema,
  contactFieldSchema,
  filesFieldSchema,
  consentFieldSchema,
]);
export type FieldDefinition = z.infer<typeof fieldSchema>;
export type FieldType = FieldDefinition['type'];

export const stepSchema = z.object({
  id: idSchema,
  title: localizedStringSchema,
  description: localizedStringSchema.optional(),
  fields: z.array(fieldSchema).min(1),
});
export type StepDefinition = z.infer<typeof stepSchema>;

export const formDefinitionSchema = z
  .object({
    id: z.string().min(1),
    door: doorIdSchema,
    version: z.number().int().positive(),
    steps: z.array(stepSchema).min(1),
  })
  .superRefine((form, ctx) => {
    const seen = new Set<string>();
    const steps = new Set<string>();
    /** Fields of earlier steps and earlier in this step, for option conditions. */
    const earlier = new Map<string, FieldDefinition>();
    for (const step of form.steps) {
      if (steps.has(step.id))
        ctx.addIssue({ code: 'custom', message: `duplicate step id "${step.id}"` });
      steps.add(step.id);
      step.fields.forEach((field, index) => {
        if (!field.showIf) return;
        const { field: ref, equals } = field.showIf;
        const source = step.fields.slice(0, index).find((f) => f.id === ref);
        if (source?.type !== 'choice' || source.showIf || !source.options.some((o) => o.value === equals))
          ctx.addIssue({ code: 'custom', message: `"${field.id}" showIf must name an earlier, unconditional choice of the same step and one of its values` });
        if (field.required && field.type === 'consent')
          ctx.addIssue({ code: 'custom', message: `"${field.id}": a required consent cannot be conditional` });
      });
      for (const field of step.fields) {
        if (seen.has(field.id)) {
          ctx.addIssue({ code: 'custom', message: `duplicate field id "${field.id}"` });
        }
        seen.add(field.id);
        if (field.type === 'choice') {
          const values = field.options.map((o) => o.value);
          if (new Set(values).size !== values.length)
            ctx.addIssue({ code: 'custom', message: `duplicate option value in "${field.id}"` });
          for (const option of field.options) {
            if (!option.when) continue;
            const source = earlier.get(option.when.field);
            const known = source?.type === 'choice' && !source.showIf ? new Set(source.options.map((o) => o.value)) : null;
            if (!known || option.when.in.some((v) => !known.has(v)))
              ctx.addIssue({
                code: 'custom',
                message: `"${field.id}.${option.value}" when must name an earlier, unconditional choice and its values`,
              });
          }
          if (field.required && field.options.every((o) => o.when))
            ctx.addIssue({ code: 'custom', message: `"${field.id}": a required choice needs at least one unconditional option` });
        }
        earlier.set(field.id, field);
        if (field.type === 'number' && field.min > field.max)
          ctx.addIssue({ code: 'custom', message: `min > max in "${field.id}"` });
        // Contact data is always personal data (encrypted at rest, never in shared drafts).
        if ((field.type === 'email' || field.type === 'tel') && !field.pii)
          ctx.addIssue({ code: 'custom', message: `"${field.id}" must be pii` });
      }
    }
  });
export type FormDefinition = z.infer<typeof formDefinitionSchema>;
/** Authoring type (defaults optional) used in content files; parse to get FormDefinition. */
export type FormDefinitionInput = z.input<typeof formDefinitionSchema>;
export type FieldDefinitionInput = z.input<typeof fieldSchema>;
