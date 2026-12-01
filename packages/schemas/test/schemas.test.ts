import { describe, expect, it } from 'vitest';
import {
  blogPostSchema,
  resolveRefs,
  TR_PROVINCE_OPTIONS,
  buildLeadAnswersSchema,
  buildStepSchema,
  formDefinitionSchema,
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
  door: 'homeowners',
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
        { id: 'photos', type: 'files', label: t('Photos'), policyId: 'homeowners' },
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
    expect(Object.keys(schema.shape)).toEqual([
      'noiseType',
      'rooms',
      'area',
      'details',
      'fullName',
      'phone',
      'email',
      'photos',
      'kvkk',
    ]);
  });
});

describe('lead submission envelope', () => {
  it('rejects a filled honeypot', () => {
    const base = {
      formId: 'f',
      formVersion: 1,
      door: 'homeowners',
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
      doors: ['homeowners'],
      category: 'rehber',
      publishedAt: '2026-11-01',
      readingMinutes: 4,
    });
    expect(ok.success).toBe(true);
    expect(blogPostSchema.safeParse({ slug: 'Bad Slug' }).success).toBe(false);
  });

  it('requires https social links', () => {
    const site = {
      name: 'Revion',
      legalName: 'Revion',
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
