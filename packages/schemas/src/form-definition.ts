import { z } from 'zod';
import { doorIdSchema } from './door';
import { localizedStringSchema } from './i18n';

/**
 * Form definitions are DATA (phase 2: edited in the admin panel).
 * The same definition drives the stepper UI and the validation schema (see lead.ts).
 */

const idSchema = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'field ids must be identifiers');

/** Inline guidance shown under a field / option ("how do I tell?"). */
export const guideSchema = z.object({
  title: localizedStringSchema,
  body: localizedStringSchema,
  /** Optional related blog post slug for "read more". */
  blogSlug: z.string().optional(),
});
export type Guide = z.infer<typeof guideSchema>;

export const choiceOptionSchema = z.object({
  value: idSchema,
  label: localizedStringSchema,
  hint: localizedStringSchema.optional(),
  icon: z.string().optional(),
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
  /** Key of an upload policy defined in @revion/storage. */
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
    for (const step of form.steps) {
      for (const field of step.fields) {
        if (seen.has(field.id)) {
          ctx.addIssue({ code: 'custom', message: `duplicate field id "${field.id}"` });
        }
        seen.add(field.id);
      }
    }
  });
export type FormDefinition = z.infer<typeof formDefinitionSchema>;
/** Authoring type (defaults optional) used in content files; parse to get FormDefinition. */
export type FormDefinitionInput = z.input<typeof formDefinitionSchema>;
export type FieldDefinitionInput = z.input<typeof fieldSchema>;
