import { maskString } from './redact';

/** Database errors append the bound values ("Failed query: … params: …"): drop them (KVKK). */
const withoutParams = (message: string): string => message.replace(/\bparams:[\s\S]*$/i, 'params: [REDACTED]');

/** Stack frames only: a stack starts with the raw message, which may hold personal data. */
function frames(stack: string): string | undefined {
  const lines = stack.split('\n').filter((line) => /^\s+at\s/.test(line));
  return lines.length ? maskString(lines.join('\n')) : undefined;
}

import type { SerializedError } from './types';

export function serializeError(err: unknown): SerializedError {
  if (err instanceof Error) {
    const stack = err.stack ? frames(err.stack) : undefined;
    const code = (err as { code?: unknown }).code;
    return {
      name: err.name,
      message: maskString(withoutParams(err.message)),
      ...(typeof code === 'string' ? { code } : {}),
      ...(stack ? { stack } : {}),
    };
  }
  return { name: 'NonError', message: maskString(withoutParams(String(err))) };
}
