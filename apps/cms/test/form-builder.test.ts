import { describe, expect, it } from 'vitest';
import { preAnalysisForms } from '@revion/content';
import { buildLeadAnswersSchema, formDefinitionSchema, type FormDefinition } from '@revion/schemas';
import { withContentConditions } from '../src/forms/content-conditions';
import { sameJson } from '../src/lib/stable-json';
import {
  builderDataForLocale,
  definitionHash,
  fromFormDefinition,
  stripBlogSlugs,
  toFormDefinition,
  type FormBuilderDoc,
} from '../src/forms/to-form-definition';

const forms = preAnalysisForms.map((f) => formDefinitionSchema.parse(f));

/**
 * TODO(M6): the builder has no block setting for `showIf` yet (ADR-0018), so the CMS copy
 * shows the e-mail field always (still optional). The website renders the content-package
 * form, which keeps the condition. Remove this once the builder carries `showIf`.
 */
const withoutShowIf = (form: FormDefinition): FormDefinition => ({
  ...form,
  steps: form.steps.map((step) => ({
    ...step,
    fields: step.fields.map(({ showIf: _showIf, ...field }) => field as typeof step.fields[number]),
  })),
});

describe('showIf overlay for builder-stored forms (ADR-0018) — regression', () => {
  it('restores the e-mail condition, so lead intake drops a hidden e-mail', () => {
    const compiled = toFormDefinition(fromFormDefinition(forms[0]!));
    expect(compiled.ok).toBe(true);
    if (!compiled.ok) return;
    const stored = compiled.value;
    const answers = { fullName: 'A', phone: '0532 123 45 67', city: 'Bursa', kvkkConsent: true, channel: 'phone', email: 'x@example.com' };
    expect(buildLeadAnswersSchema(stored).parse(answers)).toHaveProperty('email');
    expect(buildLeadAnswersSchema(withContentConditions(stored)).parse(answers)).not.toHaveProperty('email');
  });

  it('leaves other forms and other versions alone', () => {
    const other = { ...forms[0]!, version: 99 };
    expect(withContentConditions(other)).toBe(other);
  });
});

describe('form builder mapping (golden)', () => {
  it.each(forms.map((f) => [f.id, f] as const))(
    '%s round-trips without blog links',
    (_id, form) => {
      const compiled = toFormDefinition(fromFormDefinition(form));
      expect(compiled.ok).toBe(true);
      if (compiled.ok) expect(sameJson(compiled.value, stripBlogSlugs(withoutShowIf(form)))).toBe(true);
    },
  );

  it('hash is stable across key order', () => {
    const f = forms[0]!;
    expect(definitionHash(f)).toBe(definitionHash(JSON.parse(JSON.stringify(f))));
    expect(definitionHash(f)).not.toBe(definitionHash({ ...f, version: f.version + 1 }));
  });

  it('per-locale variant adds blogSlug only for posts published in that locale', () => {
    const doc = fromFormDefinition(forms[0]!);
    const field = doc.steps[0]!.fields![0]!;
    field.guide = {
      enabled: true,
      title: { tr: 'Nasıl?', en: 'How?' },
      body: { tr: 'Şöyle', en: 'Like so' },
      blog: {
        id: 1,
        slug: 'darbe-sesi',
        _status: 'published',
        title: { tr: 'Darbe sesi', en: '' },
      },
    };
    const tr = toFormDefinition(doc, { locale: 'tr' });
    const en = toFormDefinition(doc, { locale: 'en' });
    const canonical = toFormDefinition(doc);
    const guideOf = (r: typeof tr) => (r.ok ? r.value.steps[0]!.fields[0]!.guide : undefined);
    expect(guideOf(tr)?.blogSlug).toBe('darbe-sesi');
    expect(guideOf(en)?.blogSlug).toBeUndefined();
    expect(guideOf(canonical)?.blogSlug).toBeUndefined();
  });
});

describe('form builder compile issues', () => {
  const minimal = (): FormBuilderDoc => ({
    formKey: 'test-v1',
    door: 'homeowners',
    version: 1,
    steps: [
      {
        key: 'contact',
        title: { tr: 'İletişim', en: 'Contact' },
        fields: [
          {
            blockType: 'fdContact',
            key: 'email',
            label: { tr: 'E-posta', en: 'E-mail' },
            variant: 'email',
            pii: false,
          },
        ],
      },
    ],
  });

  it('forces pii on contact fields and materialises defaults', () => {
    const r = toFormDefinition(minimal());
    expect(r.ok).toBe(true);
    if (r.ok)
      expect(r.value.steps[0]!.fields[0]).toMatchObject({
        pii: true,
        required: false,
        type: 'email',
      });
  });

  it('reports a half-translated value instead of filling it from the fallback', () => {
    const doc = minimal();
    doc.steps![0]!.description = { tr: 'Açıklama', en: '' };
    doc.steps![0]!.fields![0]!.label = { tr: 'E-posta', en: null };
    const r = toFormDefinition(doc);
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.issues.map((i) => i.path)).toEqual(
        expect.arrayContaining(['steps.0.description', 'steps.0.fields.0.label']),
      );
  });

  it('reports schema problems (duplicate options, min > max, relative consent link)', () => {
    const doc = minimal();
    doc.steps![0]!.fields!.push(
      {
        blockType: 'fdChoice',
        key: 'kind',
        label: { tr: 'Tür', en: 'Kind' },
        options: [
          { value: 'a', label: { tr: 'A', en: 'A' } },
          { value: 'a', label: { tr: 'B', en: 'B' } },
        ],
      },
      { blockType: 'fdNumber', key: 'area', label: { tr: 'Alan', en: 'Area' }, min: 10, max: 1 },
      {
        blockType: 'fdConsent',
        key: 'kvkk',
        label: { tr: 'Onay', en: 'Consent' },
        documentHref: 'kvkk',
      },
    );
    const r = toFormDefinition(doc);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      const text = r.issues.map((i) => `${i.path} ${i.message}`).join('\n');
      expect(text).toMatch(/duplicate option value/);
      expect(text).toMatch(/min > max/);
      expect(text).toMatch(/documentHref/);
    }
  });

  it('projects one locale for writes, keeping row ids', () => {
    const doc = fromFormDefinition(forms[0]!, {
      newId: (() => {
        let n = 0;
        return () => `row${++n}`;
      })(),
    });
    const tr = builderDataForLocale(doc, 'tr') as { steps: { id: string; title: string }[] };
    const en = builderDataForLocale(doc, 'en') as { steps: { id: string; title: string }[] };
    expect(tr.steps[0]!.id).toBe(en.steps[0]!.id);
    expect(tr.steps[0]!.title).toBe(forms[0]!.steps[0]!.title.tr);
    expect(en.steps[0]!.title).toBe(forms[0]!.steps[0]!.title.en);
  });
});
