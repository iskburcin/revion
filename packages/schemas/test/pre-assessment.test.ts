import { describe, expect, it } from 'vitest';
import {
  buildLeadAnswersSchema,
  buildStepSchema,
  formDefinitionSchema,
  isOptionVisible,
  pruneHiddenOptions,
  summarizeLeadAnswers,
  visibleOptions,
  type FormDefinition,
  type FormDefinitionInput,
} from '../src';

const t = (tr: string, en = tr) => ({ tr, en });

const input = {
  id: 'pa',
  door: 'building',
  version: 3,
  steps: [
    {
      id: 'project',
      title: t('Proje'),
      fields: [
        {
          id: 'source',
          type: 'choice',
          label: t('Kaynak', 'Source'),
          options: [
            { value: 'air', label: t('Hava', 'Air') },
            { value: 'impact', label: t('Darbe', 'Impact') },
          ],
        },
      ],
    },
    {
      id: 'symptom',
      title: t('Belirti'),
      fields: [
        {
          id: 'symptom',
          type: 'choice',
          multiple: true,
          label: t('Belirti', 'Symptom'),
          options: [
            { value: 'speech', label: t('Konuşma', 'Speech'), when: { field: 'source', in: ['air'] } },
            { value: 'steps', label: t('Ayak sesi', 'Footsteps'), when: { field: 'source', in: ['impact'] } },
            { value: 'unsure', label: t('Emin değilim', 'Not sure') },
          ],
        },
        {
          id: 'single',
          type: 'choice',
          label: t('Tek', 'Single'),
          options: [
            { value: 'a', label: t('A'), when: { field: 'source', in: ['air'] } },
            { value: 'b', label: t('B') },
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: t('İletişim'),
      fields: [
        { id: 'fullName', type: 'text', label: t('Ad soyad', 'Name'), required: true, pii: true },
        { id: 'phone', type: 'tel', label: t('Telefon', 'Phone'), required: true, pii: true },
        { id: 'city', type: 'text', label: t('İl / ilçe', 'City'), maxLength: 80, required: true },
        { id: 'area', type: 'number', label: t('Alan', 'Area'), unit: 'm²', min: 1 },
        { id: 'description', type: 'textarea', label: t('Açıklama', 'Description'), pii: true },
        { id: 'kvkk', type: 'consent', label: t('KVKK'), documentHref: '/kvkk', required: true },
      ],
    },
  ],
} satisfies FormDefinitionInput;

const form: FormDefinition = formDefinitionSchema.parse(input);
const symptom = form.steps[1]!.fields[0]! as Extract<FormDefinition['steps'][number]['fields'][number], { type: 'choice' }>;
const contact = { fullName: 'Ayşe', phone: '0532 123 45 67', city: 'Bursa', kvkk: true };

describe('dependent options (ADR-0023)', () => {
  it('offers every option while the controlling question is unanswered', () => {
    expect(visibleOptions(symptom, {}).map((o) => o.value)).toEqual(['speech', 'steps', 'unsure']);
    expect(visibleOptions(symptom, { source: '' }).map((o) => o.value)).toEqual(['speech', 'steps', 'unsure']);
  });

  it('filters by the earlier answer; unconditional options always stay', () => {
    expect(visibleOptions(symptom, { source: 'impact' }).map((o) => o.value)).toEqual(['steps', 'unsure']);
    expect(isOptionVisible(symptom.options[0]!, { source: ['air', 'impact'] })).toBe(true);
  });

  it('prunes values whose option is no longer offered (multi and single)', () => {
    const answers = { source: 'impact', symptom: ['speech', 'steps'], single: 'a' };
    expect(pruneHiddenOptions(form.steps.flatMap((s) => s.fields), answers)).toEqual({ source: 'impact', symptom: ['steps'] });
  });

  it('returns the same object when nothing changes', () => {
    const answers = { source: 'air', symptom: ['speech'] };
    expect(pruneHiddenOptions(form.steps.flatMap((s) => s.fields), answers)).toBe(answers);
  });

  it('the whole-form schema drops options that were not offered (server = browser)', () => {
    const parsed = buildLeadAnswersSchema(form).parse({ ...contact, source: 'impact', symptom: ['speech', 'steps'], single: 'a' });
    expect(parsed.symptom).toEqual(['steps']);
    expect(parsed).not.toHaveProperty('single');
  });

  it('a single step cannot see the earlier step and leaves the value for the whole-form check', () => {
    expect(buildStepSchema(form.steps[1]!).parse({ source: 'impact', symptom: ['speech'] })).toEqual({ symptom: ['speech'] });
  });

  /** Stage 1 of `input` plus one choice field with these options. */
  const withChoice = (options: unknown[], extra: Record<string, unknown> = {}) =>
    formDefinitionSchema.safeParse({
      ...input,
      steps: [
        input.steps[0],
        { id: 'two', title: t('İki'), fields: [{ id: 'pick', type: 'choice', label: t('Seç'), options, ...extra }] },
      ],
    }).success;
  const y = { value: 'y', label: t('Y') };

  it('rejects a condition that does not name an earlier choice and its values', () => {
    const cond = (when: { field: string; in: string[] }) => withChoice([{ value: 'x', label: t('X'), when }, y]);
    expect(cond({ field: 'source', in: ['air'] })).toBe(true);
    expect(cond({ field: 'source', in: ['nope'] })).toBe(false);
    expect(cond({ field: 'later', in: ['air'] })).toBe(false);
    expect(cond({ field: 'pick', in: ['y'] })).toBe(false);
  });

  it('a required choice needs an unconditional option', () => {
    const when = { field: 'source', in: ['air'] };
    expect(withChoice([{ value: 'x', label: t('X'), when }, { ...y, when }], { required: true })).toBe(false);
    expect(withChoice([{ value: 'x', label: t('X'), when }, y], { required: true })).toBe(true);
  });
});

describe('required dependent choices (regression, Z5 review)', () => {
  const required = formDefinitionSchema.parse({
    ...input,
    steps: [
      input.steps[0],
      {
        id: 'two',
        title: t('İki'),
        fields: [
          {
            id: 'one',
            type: 'choice',
            required: true,
            label: t('Bir'),
            options: [{ value: 'x', label: t('X'), when: { field: 'source', in: ['air'] } }, { value: 'y', label: t('Y') }],
          },
          {
            id: 'many',
            type: 'choice',
            multiple: true,
            required: true,
            label: t('Çok'),
            options: [{ value: 'x', label: t('X'), when: { field: 'source', in: ['air'] } }, { value: 'y', label: t('Y') }],
          },
        ],
      },
    ],
  });

  it('rejects a required choice whose only value was not offered, instead of emptying it', () => {
    const parsed = buildLeadAnswersSchema(required).safeParse({ source: 'impact', one: 'x', many: ['x'] });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues.map((i) => i.path[0]).sort()).toEqual(['many', 'one']);
  });

  it('accepts it when the value is offered', () => {
    expect(buildLeadAnswersSchema(required).parse({ source: 'air', one: 'x', many: ['x', 'y'] })).toMatchObject({ one: 'x', many: ['x', 'y'] });
  });
});

describe('summarizeLeadAnswers', () => {
  const answers = {
    ...contact,
    source: 'impact',
    symptom: ['steps', 'speech'],
    area: '1200',
    description: 'Adres: Atatürk Cd. 5',
  };

  it('lists non-PII answers as labels, in field order', () => {
    expect(summarizeLeadAnswers(form, answers, 'tr')).toEqual([
      { fieldId: 'source', label: 'Kaynak', value: 'Darbe' },
      { fieldId: 'symptom', label: 'Belirti', value: 'Ayak sesi' },
      { fieldId: 'city', label: 'İl / ilçe', value: 'Bursa' },
      { fieldId: 'area', label: 'Alan', value: '1.200 m²' },
    ]);
  });

  it('never includes name, phone, free text or consent', () => {
    const text = JSON.stringify(summarizeLeadAnswers(form, answers, 'en'));
    expect(text).not.toMatch(/Ayşe|0532|Atatürk|kvkk/i);
    expect(text).toContain('Footsteps');
  });

  it.each(['Bursa 0532 123 45 67', 'Karacabey ayse@example.com', 'Atatürk Cd. No:5', 'www.example.com', 'Bursa ٠٥٣٢'])(
    'leaves out a city that looks like contact details (%s)',
    (city) => {
      expect(summarizeLeadAnswers(form, { city }, 'tr')).toEqual([]);
    },
  );

  it('skips empty answers', () => {
    expect(summarizeLeadAnswers(form, { city: '  ' }, 'tr')).toEqual([]);
  });
});
