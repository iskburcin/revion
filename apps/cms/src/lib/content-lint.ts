/**
 * Public content must not carry contact data (08-cms-content-model.md §8.8).
 * Same patterns as the logger's PII masking, kept local so the CMS can name the field.
 */
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /\+?\d[\d\s().-]{8,}\d/;

export function containsContactData(value: unknown): boolean {
  return typeof value === 'string' && (EMAIL_RE.test(value) || PHONE_RE.test(value));
}

/** Returns the names of fields (dot paths) whose text contains an e-mail or phone number. */
export function findContactData(entries: Record<string, unknown>): string[] {
  return Object.entries(entries)
    .filter(([, v]) => containsContactData(v))
    .map(([k]) => k);
}

/** True when `childScope` may live under `parentScope` ('both' parents accept anything). */
export function scopesCompatible(
  parentScope: string | undefined,
  childScope: string | undefined,
): boolean {
  if (!parentScope || !childScope) return true;
  return parentScope === 'both' || parentScope === childScope;
}
