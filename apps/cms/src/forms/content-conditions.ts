import { preAnalysisForms } from '@revion/content';
import { formDefinitionSchema, type FormDefinition } from '@revion/schemas';

const contentForms = new Map(
  preAnalysisForms.map((raw) => {
    const form = formDefinitionSchema.parse(raw);
    return [form.id, form] as const;
  }),
);

/**
 * The visual form builder cannot store `showIf` yet (TODO(M6), ADR-0018), so a stored
 * definition loses its conditional fields. Until it can, lead intake copies `showIf` from
 * the content-package form with the same id and version, so a hidden field (e.g. the
 * e-mail when the channel is not e-mail) is dropped on the server too (KVKK minimisation).
 * Fields are matched by id; a field the editor removed stays removed.
 */
export function withContentConditions(definition: FormDefinition): FormDefinition {
  const source = contentForms.get(definition.id);
  if (!source || source.version !== definition.version) return definition;
  const conditions = new Map(
    source.steps.flatMap((step) => step.fields.filter((f) => f.showIf).map((f) => [f.id, f.showIf] as const)),
  );
  if (conditions.size === 0) return definition;
  return {
    ...definition,
    steps: definition.steps.map((step) => {
      const ids = new Set(step.fields.map((f) => f.id));
      return {
        ...step,
        fields: step.fields.map((field) => {
          const showIf = conditions.get(field.id);
          // Only when the controlling field is in the same step, as the schema requires.
          return showIf && !field.showIf && ids.has(showIf.field) ? { ...field, showIf } : field;
        }),
      };
    }),
  };
}
