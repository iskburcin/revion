import { createHash, randomBytes } from 'node:crypto';
import {
  formDefinitionSchema,
  LOCALES,
  type FieldDefinition,
  type FormDefinition,
  type Locale,
  type LocalizedString,
} from '@revion/schemas';
import { stableStringify } from '../lib/stable-json';

/**
 * Visual form builder ⇄ FormDefinition (08-cms-content-model.md §8.6). Pure, no I/O.
 *
 * The builder document is read with `locale: 'all'`, so every localized value is
 * a `{ tr, en }` object. `toFormDefinition` compiles it into the canonical JSON
 * snapshot that lead intake validates against; `fromFormDefinition` is the
 * inverse (seed + migration of the old JSON definitions).
 */

export type Loc = Partial<Record<Locale, string | null>> | null | undefined;

export interface BuilderGuide {
  enabled?: boolean | null;
  title?: Loc;
  body?: Loc;
  /** Relationship → blog-posts (id, or the populated doc at depth ≥ 1). */
  blog?:
    string | number | { id: string | number; slug?: string; _status?: string; title?: Loc } | null;
}

interface BuilderFieldBase {
  id?: string | null;
  key: string;
  label: Loc;
  help?: Loc;
  required?: boolean | null;
  pii?: boolean | null;
  guide?: BuilderGuide | null;
}

export type BuilderField =
  | (BuilderFieldBase & {
      blockType: 'fdChoice';
      multiple?: boolean | null;
      options?:
        | { id?: string | null; value: string; label: Loc; hint?: Loc; icon?: string | null }[]
        | null;
    })
  | (BuilderFieldBase & {
      blockType: 'fdText';
      variant?: 'text' | 'textarea' | null;
      maxLength?: number | null;
      placeholder?: Loc;
    })
  | (BuilderFieldBase & {
      blockType: 'fdNumber';
      min?: number | null;
      max?: number | null;
      unit?: string | null;
    })
  | (BuilderFieldBase & {
      blockType: 'fdContact';
      variant?: 'email' | 'tel' | null;
      placeholder?: Loc;
    })
  | (BuilderFieldBase & { blockType: 'fdFiles'; policyId?: string | null })
  | (BuilderFieldBase & { blockType: 'fdConsent'; documentHref?: string | null });

export interface BuilderStep {
  id?: string | null;
  key: string;
  title: Loc;
  description?: Loc;
  fields?: BuilderField[] | null;
}

export interface FormBuilderDoc {
  formKey: string;
  door: string;
  version: number;
  steps?: BuilderStep[] | null;
}

export interface Issue {
  readonly path: string;
  readonly message: string;
}

export type CompileResult = { ok: true; value: FormDefinition } | { ok: false; issues: Issue[] };

export const FIELD_DEFAULTS = {
  required: false,
  pii: false,
  multiple: false,
  maxLength: 500,
  min: 0,
  max: 1_000_000,
} as const;

const blank = (v: string | null | undefined) => v == null || v.trim() === '';

class Compiler {
  readonly issues: Issue[] = [];

  /** Required localized value: every locale must be filled. */
  required(value: Loc, path: string): LocalizedString {
    const out: Partial<LocalizedString> = {};
    for (const locale of LOCALES) {
      const text = value?.[locale];
      if (blank(text)) this.issues.push({ path, message: `${locale.toUpperCase()} metni eksik` });
      out[locale] = (text ?? '').trim();
    }
    return out as LocalizedString;
  }

  /** Optional localized value: omitted when all empty; one locale empty is an issue (never silently filled). */
  optional(value: Loc, path: string): LocalizedString | undefined {
    const filled = LOCALES.filter((l) => !blank(value?.[l]));
    if (filled.length === 0) return undefined;
    return this.required(value, path);
  }
}

function compileField(
  c: Compiler,
  f: BuilderField,
  path: string,
  opts: CompileOptions,
): FieldDefinition {
  const base = {
    id: f.key,
    label: c.required(f.label, `${path}.label`),
    ...(c.optional(f.help, `${path}.help`) ? { help: c.optional(f.help, `${path}.help`) } : {}),
    ...compileGuide(c, f.guide, `${path}.guide`, opts),
    required: f.required ?? FIELD_DEFAULTS.required,
    pii: f.blockType === 'fdContact' ? true : (f.pii ?? FIELD_DEFAULTS.pii),
  };
  const placeholder = (p: Loc) => {
    const value = c.optional(p, `${path}.placeholder`);
    return value ? { placeholder: value } : {};
  };
  switch (f.blockType) {
    case 'fdChoice':
      return {
        ...base,
        type: 'choice',
        multiple: f.multiple ?? FIELD_DEFAULTS.multiple,
        options: (f.options ?? []).map((o, i) => {
          const hint = c.optional(o.hint, `${path}.options.${i}.hint`);
          return {
            value: o.value,
            label: c.required(o.label, `${path}.options.${i}.label`),
            ...(hint ? { hint } : {}),
            ...(o.icon ? { icon: o.icon } : {}),
          };
        }),
      };
    case 'fdText':
      return {
        ...base,
        type: f.variant ?? 'text',
        maxLength: f.maxLength ?? FIELD_DEFAULTS.maxLength,
        ...placeholder(f.placeholder),
      };
    case 'fdNumber':
      return {
        ...base,
        type: 'number',
        min: f.min ?? FIELD_DEFAULTS.min,
        max: f.max ?? FIELD_DEFAULTS.max,
        ...(f.unit ? { unit: f.unit } : {}),
      };
    case 'fdContact':
      return { ...base, type: f.variant ?? 'email', ...placeholder(f.placeholder) };
    case 'fdFiles':
      return { ...base, type: 'files', policyId: f.policyId ?? '' };
    case 'fdConsent':
      if (f.documentHref && !f.documentHref.startsWith('/'))
        c.issues.push({ path: `${path}.documentHref`, message: '"/" ile başlamalı' });
      return { ...base, type: 'consent', documentHref: f.documentHref ?? '' };
  }
}

export interface CompileOptions {
  /** Per-locale variant for the website: adds `blogSlug` when the linked post is published in that locale. */
  readonly locale?: Locale;
}

function compileGuide(
  c: Compiler,
  g: BuilderGuide | null | undefined,
  path: string,
  opts: CompileOptions,
) {
  if (!g?.enabled) return {};
  const guide: { title: LocalizedString; body: LocalizedString; blogSlug?: string } = {
    title: c.required(g.title, `${path}.title`),
    body: c.required(g.body, `${path}.body`),
  };
  // The canonical snapshot never carries links: a renamed/deleted post cannot change a locked form.
  const blog = g.blog;
  if (
    opts.locale &&
    blog &&
    typeof blog === 'object' &&
    blog.slug &&
    blog._status === 'published' &&
    !blank(blog.title?.[opts.locale])
  ) {
    guide.blogSlug = blog.slug;
  }
  return { guide };
}

export function toFormDefinition(doc: FormBuilderDoc, opts: CompileOptions = {}): CompileResult {
  const c = new Compiler();
  const steps = (doc.steps ?? []).map((s, i) => {
    const path = `steps.${i}`;
    const description = c.optional(s.description, `${path}.description`);
    return {
      id: s.key,
      title: c.required(s.title, `${path}.title`),
      ...(description ? { description } : {}),
      fields: (s.fields ?? []).map((f, j) => compileField(c, f, `${path}.fields.${j}`, opts)),
    };
  });
  const candidate = { id: doc.formKey, door: doc.door, version: doc.version, steps };
  const parsed = formDefinitionSchema.safeParse(candidate);
  // Schema issues under a path the compiler already reported (e.g. "EN metni eksik") are noise.
  const reported = (path: string) =>
    c.issues.some((i) => path === i.path || path.startsWith(`${i.path}.`));
  const schemaIssues = parsed.success
    ? []
    : parsed.error.issues
        .map((i) => ({ path: i.path.join('.') || 'form', message: i.message }))
        .filter((i) => !reported(i.path));
  const issues = [...c.issues, ...schemaIssues];
  return issues.length === 0 && parsed.success
    ? { ok: true, value: parsed.data }
    : { ok: false, issues };
}

export const definitionHash = (definition: FormDefinition): string =>
  createHash('sha256').update(stableStringify(definition)).digest('hex');

/** Removes presentation-only links (used to compare against the canonical snapshot). */
export function stripBlogSlugs(def: FormDefinition): FormDefinition {
  return {
    ...def,
    steps: def.steps.map((s) => ({
      ...s,
      fields: s.fields.map((f) =>
        f.guide ? { ...f, guide: { title: f.guide.title, body: f.guide.body } } : f,
      ),
    })),
  };
}

// ---------------------------------------------------------------------------
// Inverse: FormDefinition → builder document (locale-'all' shape)
// ---------------------------------------------------------------------------

const rowId = () => randomBytes(12).toString('hex');

export interface FromOptions {
  readonly newId?: () => string;
  /** Maps a guide's blogSlug to a blog-posts id (unresolved slugs are left empty). */
  readonly blogIdBySlug?: (slug: string) => string | number | undefined;
}

export function fromFormDefinition(
  def: FormDefinition,
  opts: FromOptions = {},
): FormBuilderDoc & { steps: BuilderStep[] } {
  const id = opts.newId ?? rowId;
  const guide = (f: FieldDefinition): BuilderGuide =>
    f.guide
      ? {
          enabled: true,
          title: f.guide.title,
          body: f.guide.body,
          blog: f.guide.blogSlug ? (opts.blogIdBySlug?.(f.guide.blogSlug) ?? null) : null,
        }
      : { enabled: false };
  const field = (f: FieldDefinition): BuilderField => {
    const base = {
      id: id(),
      key: f.id,
      label: f.label,
      help: f.help ?? null,
      required: f.required,
      pii: f.pii,
      guide: guide(f),
    };
    switch (f.type) {
      case 'choice':
        return {
          ...base,
          blockType: 'fdChoice',
          multiple: f.multiple,
          options: f.options.map((o) => ({
            id: id(),
            value: o.value,
            label: o.label,
            hint: o.hint ?? null,
            icon: o.icon ?? null,
          })),
        };
      case 'text':
      case 'textarea':
        return {
          ...base,
          blockType: 'fdText',
          variant: f.type,
          maxLength: f.maxLength,
          placeholder: f.placeholder ?? null,
        };
      case 'number':
        return { ...base, blockType: 'fdNumber', min: f.min, max: f.max, unit: f.unit ?? null };
      case 'email':
      case 'tel':
        return {
          ...base,
          blockType: 'fdContact',
          variant: f.type,
          placeholder: f.placeholder ?? null,
        };
      case 'files':
        return { ...base, blockType: 'fdFiles', policyId: f.policyId };
      case 'consent':
        return { ...base, blockType: 'fdConsent', documentHref: f.documentHref };
    }
  };
  return {
    formKey: def.id,
    door: def.door,
    version: def.version,
    steps: def.steps.map((s) => ({
      id: id(),
      key: s.id,
      title: s.title,
      description: s.description ?? null,
      fields: s.fields.map(field),
    })),
  };
}

/**
 * Projects a locale-'all' builder doc to the data for ONE locale write
 * (Payload writes one locale at a time; the second pass reuses the same row ids).
 */
export function builderDataForLocale(doc: FormBuilderDoc, locale: Locale): Record<string, unknown> {
  const pick = (v: Loc) => v?.[locale] ?? null;
  const guide = (g: BuilderGuide | null | undefined) =>
    g
      ? {
          enabled: Boolean(g.enabled),
          title: pick(g.title),
          body: pick(g.body),
          blog: g.blog && typeof g.blog === 'object' ? g.blog.id : (g.blog ?? null),
        }
      : { enabled: false };
  return {
    formKey: doc.formKey,
    door: doc.door,
    version: doc.version,
    steps: (doc.steps ?? []).map((s) => ({
      id: s.id,
      key: s.key,
      title: pick(s.title),
      description: pick(s.description),
      fields: (s.fields ?? []).map((f) => {
        const common = {
          id: f.id,
          blockType: f.blockType,
          key: f.key,
          label: pick(f.label),
          help: pick(f.help),
          required: f.required,
          pii: f.pii,
          guide: guide(f.guide),
        };
        switch (f.blockType) {
          case 'fdChoice':
            return {
              ...common,
              multiple: f.multiple,
              options: (f.options ?? []).map((o) => ({
                id: o.id,
                value: o.value,
                label: pick(o.label),
                hint: pick(o.hint),
                icon: o.icon,
              })),
            };
          case 'fdText':
            return {
              ...common,
              variant: f.variant,
              maxLength: f.maxLength,
              placeholder: pick(f.placeholder),
            };
          case 'fdNumber':
            return { ...common, min: f.min, max: f.max, unit: f.unit };
          case 'fdContact':
            return { ...common, variant: f.variant, placeholder: pick(f.placeholder) };
          case 'fdFiles':
            return { ...common, policyId: f.policyId };
          case 'fdConsent':
            return { ...common, documentHref: f.documentHref };
        }
      }),
    })),
  };
}
