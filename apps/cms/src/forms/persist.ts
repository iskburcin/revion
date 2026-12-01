import type { Payload, PayloadRequest } from 'payload';
import { LOCALES } from '@revion/schemas';
import { builderDataForLocale, type FormBuilderDoc } from './to-form-definition';

/**
 * Writes a locale-'all' builder document. Payload writes one locale per call,
 * so the first pass creates/updates rows and later passes reuse the same row ids.
 */
export async function saveBuilderDoc(
  payload: Payload,
  doc: FormBuilderDoc,
  options: {
    id?: string | number;
    extra?: Record<string, unknown>;
    req?: PayloadRequest;
    context?: Record<string, unknown>;
  } = {},
): Promise<string | number> {
  let id = options.id;
  for (const [i, locale] of LOCALES.entries()) {
    const data = { ...builderDataForLocale(doc, locale), ...(i === 0 ? options.extra : {}) };
    // Compile only after the last locale is written (earlier passes are half-translated by design).
    const context = { ...options.context, skipCompile: i < LOCALES.length - 1 };
    const common = {
      collection: 'form-definitions' as const,
      data: data as never,
      locale,
      overrideAccess: true,
      req: options.req,
      context,
    };
    const saved =
      id === undefined ? await payload.create(common) : await payload.update({ ...common, id });
    id = saved.id;
  }
  return id!;
}

/** Deep-copies a builder doc with fresh row ids (rows are primary keys shared by all documents). */
export function withFreshIds<T>(value: T, newId: () => string): T {
  if (Array.isArray(value)) return value.map((v) => withFreshIds(v, newId)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value))
      out[k] = k === 'id' ? newId() : withFreshIds(v, newId);
    return out as T;
  }
  return value;
}
