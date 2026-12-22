import { preAnalysisForms } from '@zarf/content';
import { formDefinitionSchema, type ChoiceOption, type FieldDefinition, type FormDefinition, type OptionCondition } from '@zarf/schemas';

const contentForms = new Map(
  preAnalysisForms.map((raw) => {
    const form = formDefinitionSchema.parse(raw);
    return [form.id, form] as const;
  }),
);

/**
 * The visual form builder cannot store conditions yet (TODO(M6), ADR-0018/0023): neither a
 * field's `showIf` nor an option's `when`. Until it can, lead intake copies them from the
 * content-package form with the same id and version, so a hidden field or an option that
 * was not offered is dropped on the server too (KVKK minimisation, same rules as the
 * browser). Fields are matched by id and options by value; anything the editor removed
 * stays removed. A condition is only copied when its controlling field still exists
 * where the schema allows it (same step for `showIf`, an earlier field for `when`).
 */
export function withContentConditions(definition: FormDefinition): FormDefinition {
  const source = contentForms.get(definition.id);
  if (!source || source.version !== definition.version) return definition;
  const sourceFields = source.steps.flatMap((step) => step.fields);
  const showIfs = new Map(sourceFields.filter((f) => f.showIf).map((f) => [f.id, f.showIf] as const));
  const whens = new Map<string, Map<string, OptionCondition>>();
  for (const field of sourceFields) {
    if (field.type !== 'choice') continue;
    const byValue = new Map(field.options.filter((o) => o.when).map((o) => [o.value, o.when!] as const));
    if (byValue.size) whens.set(field.id, byValue);
  }
  if (showIfs.size === 0 && whens.size === 0) return definition;

  const earlier = new Map<string, FieldDefinition>();
  const overlaid: FormDefinition = {
    ...definition,
    steps: definition.steps.map((step) => {
      const ids = new Set(step.fields.map((f) => f.id));
      const fields = step.fields.map((field) => {
        let next: FieldDefinition = field;
        const showIf = showIfs.get(field.id);
        if (showIf && !field.showIf && ids.has(showIf.field)) next = { ...next, showIf };
        const optionWhens = whens.get(field.id);
        if (next.type === 'choice' && optionWhens) {
          const options: ChoiceOption[] = next.options.map((option) => {
            const when = optionWhens.get(option.value);
            const controller = when ? earlier.get(when.field) : undefined;
            if (!when || option.when || controller?.type !== 'choice' || controller.showIf) return option;
            const values = new Set(controller.options.map((o) => o.value));
            const allowed = when.in.filter((v) => values.has(v));
            return allowed.length ? { ...option, when: { field: when.field, in: allowed } } : option;
          });
          next = { ...next, options };
        }
        earlier.set(next.id, next);
        return next;
      });
      return { ...step, fields };
    }),
  };
  // Never hand intake a definition the shared schema would reject (e.g. an editor removed
  // the unconditional options of a required choice): fall back to the stored one.
  return formDefinitionSchema.safeParse(overlaid).success ? overlaid : definition;
}
