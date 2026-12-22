import { DEFAULT_REDACT_KEYS } from '@zarf/logger';
import { buildingTypeLabels, noiseTypeLabels } from '@zarf/content';
import { BUILDING_TYPES, LEGAL_PAGE_SLUGS, hasLegalTodo, NOISE_TYPES, piiFieldIds } from '@zarf/schemas';
import { getUploadPolicy } from '@zarf/storage';
import { describe, expect, it } from 'vitest';
import {
  ContentValidationError,
  defaultSources,
  getContent,
  StaticContentRepository,
} from '@/lib/content/static-repository';
import { APP_REDACT_KEYS } from '@/lib/logger';

describe('StaticContentRepository', () => {
  const content = new StaticContentRepository();

  it('loads the three service doors, mechanical first, each with a valid form (ADR-0021)', () => {
    expect(content.listDoors().map((d) => d.id)).toEqual(['mechanical', 'building', 'commercial']);
    for (const door of content.listDoors()) {
      expect(content.getForm(door.formId).door).toBe(door.id);
    }
  });

  it('follows brief v3 copy rules on every door', () => {
    for (const door of content.listDoors()) {
      // Scenario cards: 3–6 per door; service scope from brand doc §5.2.
      expect(door.problems.length).toBeGreaterThanOrEqual(3);
      expect(door.scope.length).toBeGreaterThanOrEqual(3);
      // Team language (brief §1): no "engineers" / "engineering" claims in door copy.
      const copy = JSON.stringify([door.label, door.teaser, door.scope, door.hero, door.process]);
      expect(copy).not.toMatch(/mühendis|engineer/i);
    }
    expect(content.getDoor('commercial').slug).toBe('ticari-ozel-mekan');
    for (const door of content.listDoors()) expect(() => getUploadPolicy(door.id)).not.toThrow();
  });

  it('gives every door the shared 3-step pre-analysis form (brief §8, S26–S29)', () => {
    for (const door of content.listDoors()) {
      const form = content.getForm(door.formId);
      expect(form.steps.map((s) => s.id)).toEqual(['situation', 'details', 'contact']);
      const fields = form.steps.flatMap((s) => s.fields);
      // S29: only name, phone, city and KVKK consent are required.
      expect(fields.filter((f) => f.required).map((f) => f.id)).toEqual(['fullName', 'phone', 'city', 'kvkkConsent']);
      // Step 1 offers exactly the door's scenarios (ids from `?senaryo=`) plus "something else".
      const scenario = fields.find((f) => f.id === 'scenario');
      expect(scenario?.type === 'choice' && scenario.options.map((o) => o.value)).toEqual([...door.problems.map((p) => p.id), 'other']);
      // S26/S27/S28: channels, e-mail only for e-mail, urgency.
      const channel = fields.find((f) => f.id === 'channel');
      expect(channel?.type === 'choice' && channel.options.map((o) => o.value)).toEqual(['phone', 'whatsapp', 'email']);
      expect(fields.find((f) => f.id === 'email')?.showIf).toEqual({ field: 'channel', equals: 'email' });
      const urgency = fields.find((f) => f.id === 'urgency');
      expect(urgency?.type === 'choice' && urgency.options.map((o) => o.value)).toEqual(['this-week', 'this-month', 'no-rush']);
      // Files use the door's upload policy (S30).
      const files = fields.find((f) => f.type === 'files');
      expect(files?.type === 'files' && files.policyId).toBe(door.id);
    }
  });

  it('labels every building and noise type in both locales', () => {
    for (const id of BUILDING_TYPES) expect(buildingTypeLabels[id].tr && buildingTypeLabels[id].en).toBeTruthy();
    for (const id of NOISE_TYPES) expect(noiseTypeLabels[id].tr && noiseTypeLabels[id].en).toBeTruthy();
  });

  it('makes no unverified hosting claim in the FAQ (brief §8)', () => {
    expect(JSON.stringify(content.getSiteConfig().faqs)).not.toMatch(/sunucu|servers/i);
  });

  it('finds doors by slug and id', () => {
    expect(content.getDoorBySlug('yapi-akustigi')?.id).toBe('building');
    expect(content.getDoorBySlug('nope')).toBeUndefined();
    expect(content.getDoor('mechanical').slug).toBe('mekanik-endustriyel');
  });

  it('redirects every retired door slug to a current door (ADR-0021)', () => {
    expect(content.listLegacyDoorSlugs().sort()).toEqual(['ev-konut', 'insaat-projeler', 'studyo-sinema', 'ticari-mekanlar']);
    expect(content.getDoorRedirect('ev-konut')?.id).toBe('building');
    expect(content.getDoorRedirect('insaat-projeler')?.id).toBe('building');
    expect(content.getDoorRedirect('studyo-sinema')?.id).toBe('commercial');
    expect(content.getDoorRedirect('ticari-mekanlar')?.id).toBe('commercial');
    expect(content.getDoorRedirect('yapi-akustigi')).toBeUndefined();
    expect(content.getDoorRedirect('toString')).toBeUndefined();
    // Old scenario ids that visitors may have bookmarked still exist on the new doors.
    expect(content.getDoor('building').problems.map((p) => p.id)).toEqual(expect.arrayContaining(['footsteps', 'neighbour-wall']));
    expect(content.getDoor('commercial').problems.map((p) => p.id)).toEqual(expect.arrayContaining(['home-cinema', 'restaurant-bar']));
  });

  it('fails the build when a retired slug points nowhere', () => {
    expect(() => new StaticContentRepository({ ...defaultSources, legacyDoorSlugs: { 'ev-konut': 'nope' } })).toThrow(ContentValidationError);
    expect(() => new StaticContentRepository({ ...defaultSources, legacyDoorSlugs: { 'yapi-akustigi': 'yapi-akustigi' } })).toThrow(ContentValidationError);
    expect(() => new StaticContentRepository({ ...defaultSources, legacyDoorSlugs: { '../Ev Konut': 'yapi-akustigi' } })).toThrow(/kebab-case/);
  });

  it('starts with every content flag off (plan Ç1–Ç3)', () => {
    expect(content.getContentFlags()).toEqual({ paymentBadges: false, installments: false, accreditedPartner: null });
  });

  it('seeds the nine legal pages as drafts with open TODO notes (Z7)', () => {
    const pages = content.listLegalPages();
    expect(pages.map((p) => p.slug)).toEqual([...LEGAL_PAGE_SLUGS]);
    for (const page of pages) {
      expect(page.reviewStatus).toBe('draft');
      expect(page.effectiveDate).toBeNull();
      expect(hasLegalTodo(page.body.tr)).toBe(true);
    }
    expect(content.getLegalPage('kvkk')?.title.tr).toBe('KVKK Aydınlatma Metni');
  });

  it('has three illustrative case scenarios with brand-safe wording (plan Ç6)', () => {
    const cases = content.listCaseScenarios();
    expect(cases.map((c) => c.slug)).toEqual(['hidrofor-pompa-odasi', 'endustriyel-boru-ceketleme', 'konut-ust-kat-ayak-sesi']);
    expect(content.listCaseScenarios({ door: 'mechanical' })).toHaveLength(2);
    for (const item of cases) {
      expect(item.kind).toBe('illustrative');
      const copy = JSON.stringify([item.title, item.problem, item.application, item.result]);
      expect(copy, item.slug).not.toMatch(/\d|garanti|müşterimiz|referans/i);
      expect(item.problem.tr.startsWith('Tipik bir')).toBe(true);
    }
  });

  it('has every blog post in both locales with the same slugs', () => {
    const tr = content.listPosts('tr').map((p) => p.slug).sort();
    const en = content.listPosts('en').map((p) => p.slug).sort();
    expect(tr).toEqual(en);
    expect(tr.length).toBeGreaterThanOrEqual(5);
  });

  it('filters posts by door and finds related posts', () => {
    const commercial = content.listPosts('tr', { door: 'commercial' });
    expect(commercial.length).toBeGreaterThan(0);
    expect(commercial.every((p) => p.doors.includes('commercial'))).toBe(true);
    const post = content.getPost('tr', 'darbe-sesi-ve-hava-dogusu-ses-farki')!;
    const related = content.relatedPosts(post);
    expect(related).not.toContainEqual(post);
    expect(related.every((p) => p.doors.some((d) => post.doors.includes(d)))).toBe(true);
  });

  it('every guide linked from a form points to an existing post', () => {
    const slugs = new Set(content.listPosts('tr').map((p) => p.slug));
    for (const door of content.listDoors()) {
      for (const step of content.getForm(door.formId).steps) {
        for (const field of step.fields) {
          if (field.guide?.blogSlug) expect(slugs, field.id).toContain(field.guide.blogSlug);
        }
      }
    }
  });

  it('fails loudly on invalid content', () => {
    expect(() => new StaticContentRepository({ ...defaultSources, site: { name: '' } })).toThrow(ContentValidationError);
  });

  it('fails when a door references a missing form', () => {
    expect(() => new StaticContentRepository({ ...defaultSources, forms: defaultSources.forms.slice(1) })).toThrow(/missing form/);
  });

  it('throws for unknown ids', () => {
    expect(() => content.getForm('nope')).toThrow(ContentValidationError);
    expect(() => content.getDoor('nope' as never)).toThrow(ContentValidationError);
  });

  it('getContent returns a singleton', () => {
    expect(getContent()).toBe(getContent());
  });
});

describe('KVKK: logging covers all PII fields', () => {
  it('every field flagged pii is redacted by the app logger', () => {
    const content = getContent();
    const covered = new Set([...DEFAULT_REDACT_KEYS, ...APP_REDACT_KEYS].map((k) => k.toLowerCase()));
    for (const door of content.listDoors()) {
      for (const id of piiFieldIds(content.getForm(door.formId))) {
        expect(covered, `${door.formId}.${id}`).toContain(id.toLowerCase());
      }
    }
  });
});
