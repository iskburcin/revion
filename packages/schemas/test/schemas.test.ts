import { describe, expect, it } from 'vitest';
import {
  blogPostSchema,
  resolveRefs,
  TR_PROVINCE_OPTIONS,
  buildLeadAnswersSchema,
  buildStepSchema,
  formDefinitionSchema,
  isFieldVisible,
  isLocale,
  leadSubmissionSchema,
  localize,
  piiFieldIds,
  siteConfigSchema,
  VALIDATION,
  type FormDefinition,
} from '../src';

const t = (s: string) => ({ tr: s, en: s });

const form: FormDefinition = formDefinitionSchema.parse({
  id: 'test-form',
  door: 'building',
  version: 1,
  steps: [
    {
      id: 'problem',
      title: t('Problem'),
      fields: [
        {
          id: 'noiseType',
          type: 'choice',
          label: t('Noise type'),
          required: true,
          options: [
            { value: 'airborne', label: t('Airborne') },
            { value: 'impact', label: t('Impact') },
            { value: 'unsure', label: t('Unsure') },
          ],
        },
        {
          id: 'rooms',
          type: 'choice',
          multiple: true,
          required: true,
          label: t('Rooms'),
          options: [
            { value: 'bedroom', label: t('Bedroom') },
            { value: 'living', label: t('Living') },
          ],
        },
        { id: 'area', type: 'number', label: t('Area'), min: 1, max: 1000 },
        { id: 'details', type: 'textarea', label: t('Details'), maxLength: 10 },
      ],
    },
    {
      id: 'contact',
      title: t('Contact'),
      fields: [
        { id: 'fullName', type: 'text', label: t('Name'), required: true, pii: true },
        { id: 'phone', type: 'tel', label: t('Phone'), required: true, pii: true },
        { id: 'email', type: 'email', label: t('E-mail'), pii: true },
        { id: 'photos', type: 'files', label: t('Photos'), policyId: 'building' },
        { id: 'kvkk', type: 'consent', label: t('KVKK'), required: true, documentHref: '/kvkk' },
      ],
    },
  ],
});

const issuesOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message]));

describe('form definitions', () => {
  it('rejects duplicate field ids', () => {
    const result = formDefinitionSchema.safeParse({
      ...form,
      steps: [form.steps[0], { ...form.steps[0], id: 'again' }],
    });
    expect(result.success).toBe(false);
  });

  it('lists PII fields', () => {
    expect(piiFieldIds(form)).toEqual(['fullName', 'phone', 'email']);
  });
});

describe('buildStepSchema', () => {
  const problem = buildStepSchema(form.steps[0]!);
  const contact = buildStepSchema(form.steps[1]!);

  it('reports required fields with i18n keys', () => {
    const result = problem.safeParse({ noiseType: '', rooms: [] });
    expect(issuesOf(result)).toEqual({
      noiseType: VALIDATION.required,
      rooms: VALIDATION.required,
    });
  });

  it('reports missing (undefined) multi-choice answers as required — regression', () => {
    expect(issuesOf(problem.safeParse({ noiseType: 'airborne' }))).toEqual({
      rooms: VALIDATION.required,
    });
  });

  it('accepts valid answers and coerces numbers', () => {
    const result = problem.safeParse({ noiseType: 'unsure', rooms: ['bedroom'], area: '42' });
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ area: 42 });
  });

  it('rejects unknown choices, out-of-range numbers and long text', () => {
    const result = problem.safeParse({
      noiseType: 'loud',
      rooms: ['kitchen'],
      area: 5000,
      details: 'x'.repeat(11),
    });
    expect(issuesOf(result)).toEqual({
      noiseType: VALIDATION.required,
      'rooms.0': VALIDATION.choice,
      area: VALIDATION.max,
      details: VALIDATION.tooLong,
    });
  });

  it('validates contact fields and consent', () => {
    expect(
      issuesOf(contact.safeParse({ fullName: ' ', phone: '12', email: 'nope', kvkk: false })),
    ).toEqual({
      fullName: VALIDATION.required,
      phone: VALIDATION.phone,
      email: VALIDATION.email,
      kvkk: VALIDATION.consent,
    });
    expect(
      contact.safeParse({
        fullName: 'Ayşe Yılmaz',
        phone: '+90 532 123 45 67',
        email: '',
        kvkk: true,
        photos: [{ id: 'a', name: 'a.jpg', size: 10, type: 'image/jpeg', kind: 'jpeg' }],
      }).success,
    ).toBe(true);
  });
});

describe('buildLeadAnswersSchema', () => {
  it('merges every step', () => {
    const schema = buildLeadAnswersSchema(form);
    expect(Object.keys(issuesOf(schema.safeParse({})))).toEqual(['noiseType', 'rooms', 'fullName', 'phone', 'kvkk']);
  });

  it('strips answers for unknown fields', () => {
    const result = buildLeadAnswersSchema(form).safeParse({
      noiseType: 'impact',
      rooms: ['bedroom'],
      fullName: 'A',
      phone: '+90 532 123 45 67',
      kvkk: true,
      injected: 'x',
    });
    expect(result.success).toBe(true);
    expect(result.data).not.toHaveProperty('injected');
  });
});

describe('conditional fields (showIf)', () => {
  const channelForm = formDefinitionSchema.parse({
    id: 'channel-form',
    door: 'building',
    version: 1,
    steps: [
      {
        id: 'contact',
        title: t('Contact'),
        fields: [
          {
            id: 'channel',
            type: 'choice',
            label: t('Channel'),
            options: [
              { value: 'phone', label: t('Phone') },
              { value: 'e-mail', label: t('E-mail') },
            ],
          },
          { id: 'email', type: 'email', label: t('E-mail'), pii: true, required: true, showIf: { field: 'channel', equals: 'e-mail' } },
        ],
      },
    ],
  });
  const schema = buildStepSchema(channelForm.steps[0]!);
  const emailField = channelForm.steps[0]!.fields[1]!;

  it('accepts option values with hyphens (shared vocabulary keys)', () => {
    expect(channelForm.steps[0]!.fields[0]).toMatchObject({ options: [{ value: 'phone' }, { value: 'e-mail' }] });
  });

  it('tells whether a field is visible', () => {
    expect(isFieldVisible(emailField, {})).toBe(false);
    expect(isFieldVisible(emailField, { channel: 'phone' })).toBe(false);
    expect(isFieldVisible(emailField, { channel: 'e-mail' })).toBe(true);
    expect(isFieldVisible(emailField, { channel: ['phone', 'e-mail'] })).toBe(true);
  });

  it('validates the field only while it is visible', () => {
    expect(schema.safeParse({ channel: 'phone' }).success).toBe(true);
    expect(issuesOf(schema.safeParse({ channel: 'e-mail' }))).toEqual({ email: VALIDATION.required });
    expect(issuesOf(schema.safeParse({ channel: 'e-mail', email: 'nope' }))).toEqual({ email: VALIDATION.email });
    expect(schema.safeParse({ channel: 'e-mail', email: 'a@b.co' }).data).toEqual({ channel: 'e-mail', email: 'a@b.co' });
  });

  it('drops a hidden field value so it is never stored — regression', () => {
    expect(schema.safeParse({ channel: 'phone', email: 'old@b.co' }).data).toEqual({ channel: 'phone' });
  });

  it('rejects a showIf that does not point at an earlier choice of the same step', () => {
    const bad = (showIf: { field: string; equals: string }) =>
      formDefinitionSchema.safeParse({
        ...channelForm,
        steps: [{ ...channelForm.steps[0], fields: [channelForm.steps[0]!.fields[0], { ...emailField, showIf }] }],
      }).success;
    expect(bad({ field: 'channel', equals: 'fax' })).toBe(false);
    expect(bad({ field: 'missing', equals: 'phone' })).toBe(false);
    expect(bad({ field: 'channel', equals: 'phone' })).toBe(true);
  });

  it('rejects a showIf whose source is itself conditional', () => {
    const [channel] = channelForm.steps[0]!.fields;
    const result = formDefinitionSchema.safeParse({
      ...channelForm,
      steps: [
        {
          ...channelForm.steps[0],
          fields: [
            channel,
            { ...channel, id: 'sub', showIf: { field: 'channel', equals: 'phone' } },
            { ...emailField, showIf: { field: 'sub', equals: 'phone' } },
          ],
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});

describe('lead submission envelope', () => {
  it('rejects a filled honeypot', () => {
    const base = {
      formId: 'f',
      formVersion: 1,
      door: 'building',
      locale: 'tr',
      answers: {},
      submittedAt: '2026-11-27T10:00:00Z',
    };
    expect(leadSubmissionSchema.safeParse({ ...base, website: '' }).success).toBe(true);
    expect(leadSubmissionSchema.safeParse({ ...base, website: 'spam.example' }).success).toBe(
      false,
    );
  });
});

describe('content schemas', () => {
  it('validates blog posts', () => {
    const ok = blogPostSchema.safeParse({
      slug: 'darbe-sesi',
      locale: 'tr',
      title: 'T',
      excerpt: 'E',
      body: 'B',
      doors: ['building'],
      category: 'rehber',
      publishedAt: '2026-11-01',
      readingMinutes: 4,
    });
    expect(ok.success).toBe(true);
    expect(blogPostSchema.safeParse({ slug: 'Bad Slug' }).success).toBe(false);
  });

  it('requires https social links', () => {
    const site = {
      name: 'ZARF Akustik',
      legalName: 'ZARF Akustik',
      activity: t('a'),
      activityShort: t('a'),
      company: { taxOffice: 'Karacabey' },
      slogan: t('s'),
      heroSubtitle: t('h'),
      disclaimer: t('x'),
      description: t('d'),
      contact: {
        phone: '+90',
        whatsapp: '905000000000',
        email: 'info@example.com',
        address: t('a'),
        workingHours: t('h'),
      },
      location: { lat: 41, lng: 29, mapsQuery: 'Istanbul' },
      social: [{ platform: 'instagram', url: 'http://instagram.com/x', handle: 'x' }],
    };
    expect(siteConfigSchema.safeParse(site).success).toBe(false);
    site.social[0]!.url = 'https://instagram.com/x';
    expect(siteConfigSchema.safeParse(site).success).toBe(true);
  });

  it('localizes with fallback', () => {
    expect(localize({ tr: 'Merhaba', en: '' }, 'en')).toBe('Merhaba');
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
  });
});

describe('resolveRefs (curated references, 08 §8.5)', () => {
  type Item = { id: number; locales: string[] };
  const opts = {
    isAvailable: (i: Item, l: string) => i.locales.includes(l),
    keyOf: (i: Item) => String(i.id),
  };
  const a = { id: 1, locales: ['tr', 'en'] };
  const trOnly = { id: 2, locales: ['tr'] };

  it('filters by showIn and per-locale availability, drops deleted, dedupes, caps', () => {
    const rows = [
      { item: a, showIn: ['tr', 'en'] as const },
      { item: trOnly, showIn: ['tr', 'en'] as const },
      { item: null, showIn: ['tr'] as const },
      { item: a, showIn: ['tr'] as const },
      { item: { id: 3, locales: ['tr', 'en'] }, showIn: ['tr'] as const },
    ];
    expect(resolveRefs(rows, 'tr', opts).map((i) => i.id)).toEqual([1, 2, 3]);
    expect(resolveRefs(rows, 'en', opts).map((i) => i.id)).toEqual([1]);
    expect(resolveRefs(rows, 'tr', { ...opts, maxRows: 2 }).map((i) => i.id)).toEqual([1, 2]);
    expect(resolveRefs(undefined, 'tr', opts)).toEqual([]);
  });

  it('exposes 81 provinces with plate codes', () => {
    expect(TR_PROVINCE_OPTIONS).toHaveLength(81);
    expect(TR_PROVINCE_OPTIONS[33]).toEqual({ value: 'tr-34', label: 'İstanbul' });
    expect(TR_PROVINCE_OPTIONS[5]).toEqual({ value: 'tr-06', label: 'Ankara' });
  });
});

describe('conditional fields alongside other errors — regression', () => {
  it('reports a visible conditional error together with required errors', () => {
    const form2 = formDefinitionSchema.parse({
      id: 'f2',
      door: 'building',
      version: 1,
      steps: [
        {
          id: 's',
          title: t('S'),
          fields: [
            { id: 'name', type: 'text', label: t('Name'), required: true, pii: true },
            { id: 'channel', type: 'choice', label: t('C'), options: [{ value: 'phone', label: t('P') }, { value: 'email', label: t('E') }] },
            { id: 'email', type: 'email', label: t('E'), pii: true, showIf: { field: 'channel', equals: 'email' } },
          ],
        },
      ],
    });
    expect(issuesOf(buildStepSchema(form2.steps[0]!).safeParse({ name: '', channel: 'email', email: 'x' }))).toEqual({
      name: VALIDATION.required,
      email: VALIDATION.email,
    });
  });
});
