/**
 * JSON serialisation with sorted object keys. Postgres `jsonb` does not keep
 * key order, so comparing a stored document with an incoming one via plain
 * JSON.stringify reports false "changes".
 */
export function stableStringify(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((key) => [key, sortKeys((value as Record<string, unknown>)[key])]),
    );
  }
  return value;
}

export const sameJson = (a: unknown, b: unknown): boolean => stableStringify(a) === stableStringify(b);
