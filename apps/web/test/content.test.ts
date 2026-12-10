import { DEFAULT_REDACT_KEYS } from '@revion/logger';
import { buildingTypeLabels, noiseTypeLabels } from '@revion/content';
import { BUILDING_TYPES, NOISE_TYPES, piiFieldIds } from '@revion/schemas';
import { getUploadPolicy } from '@revion/storage';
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

  it('loads five doors in lobby order, each with a valid form', () => {
    expect(content.listDoors().map((d) => d.id)).toEqual(['homeowners', 'mechanical', 'projects', 'engineering', 'commercial']);
    for (const door of content.listDoors()) {
      expect(content.getForm(door.formId).door).toBe(door.id);
    }
  });

  it('follows brief v3 copy rules on every door', () => {
    for (const door of content.listDoors()) {
      // Scenario cards (brief §5): 3–5 per door.
      expect(door.problems.length).toBeGreaterThanOrEqual(3);
      // Team language (brief §1): no "engineers" / "engineering" claims in door copy.
      const copy = JSON.stringify([door.label, door.teaser, door.hero, door.process]);
      expect(copy).not.toMatch(/mühendis|engineer/i);
    }
    expect(content.getDoor('commercial').slug).toBe('ticari-mekanlar');
    for (const door of content.listDoors()) expect(() => getUploadPolicy(door.id)).not.toThrow();
  });

  it('labels every building and noise type in both locales', () => {
    for (const id of BUILDING_TYPES) expect(buildingTypeLabels[id].tr && buildingTypeLabels[id].en).toBeTruthy();
    for (const id of NOISE_TYPES) expect(noiseTypeLabels[id].tr && noiseTypeLabels[id].en).toBeTruthy();
  });

  it('makes no unverified hosting claim in the FAQ (brief §8)', () => {
    expect(JSON.stringify(content.getSiteConfig().faqs)).not.toMatch(/sunucu|servers/i);
  });

  it('finds doors by slug and id', () => {
    expect(content.getDoorBySlug('ev-konut')?.id).toBe('homeowners');
    expect(content.getDoorBySlug('nope')).toBeUndefined();
    expect(content.getDoor('engineering').slug).toBe('studyo-sinema');
  });

  it('has every blog post in both locales with the same slugs', () => {
    const tr = content.listPosts('tr').map((p) => p.slug).sort();
    const en = content.listPosts('en').map((p) => p.slug).sort();
    expect(tr).toEqual(en);
    expect(tr.length).toBeGreaterThanOrEqual(5);
  });

  it('filters posts by door and finds related posts', () => {
    const engineering = content.listPosts('tr', { door: 'engineering' });
    expect(engineering.every((p) => p.doors.includes('engineering'))).toBe(true);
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
