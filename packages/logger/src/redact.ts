/**
 * PII redaction. KVKK: personal data must never reach logs.
 * Keys are matched case-insensitively after removing `_` and `-`.
 */
export const DEFAULT_REDACT_KEYS: readonly string[] = [
  'name',
  'fullname',
  'firstname',
  'lastname',
  'email',
  'phone',
  'phonenumber',
  'address',
  'street',
  'tckn',
  'taxnumber',
  'password',
  'token',
  'authorization',
  'cookie',
  'secret',
  'apikey',
  'file',
  'blob',
  'notes',
  'message',
  'filename',
  'lat',
  'lng',
  'ip',
];

export const REDACTED = '[REDACTED]';
const MAX_DEPTH = 6;

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Phone-like sequences of 10+ digits (spaces, dashes, dots, parentheses allowed).
const PHONE_RE = /\+?\d[\d\s().-]{8,}\d/g;
// Password-reset / invitation links carry a bearer token in the path.
const RESET_TOKEN_RE = /\/reset\/[A-Za-z0-9_-]+/g;

const normalise = (key: string): string => key.toLowerCase().replace(/[_-]/g, '');

/** Masks e-mail addresses, phone numbers and reset/invite tokens that leak into free text. */
export function maskString(value: string): string {
  return value
    .replace(RESET_TOKEN_RE, '/reset/[TOKEN]')
    .replace(EMAIL_RE, '[EMAIL]')
    .replace(PHONE_RE, '[PHONE]');
}

export function createRedactor(extraKeys: readonly string[] = []) {
  const keys = new Set([...DEFAULT_REDACT_KEYS, ...extraKeys].map(normalise));

  const walk = (value: unknown, depth: number, seen: WeakSet<object>): unknown => {
    if (typeof value === 'string') return maskString(value);
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return '[Circular]';
    if (depth >= MAX_DEPTH) return '[MaxDepth]';
    seen.add(value);
    if (Array.isArray(value)) return value.map((item) => walk(item, depth + 1, seen));
    const out: Record<string, unknown> = {};
    for (const [key, inner] of Object.entries(value)) {
      out[key] = keys.has(normalise(key)) ? REDACTED : walk(inner, depth + 1, seen);
    }
    return out;
  };

  return (value: Record<string, unknown>): Record<string, unknown> =>
    walk(value, 0, new WeakSet()) as Record<string, unknown>;
}
