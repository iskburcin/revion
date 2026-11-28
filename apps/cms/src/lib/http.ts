/** Small HTTP helpers shared by the public endpoints (DRY). */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(code);
    this.name = 'HttpError';
  }
}

/** CSRF defence for the public API: the Origin header must be an allowed site origin. */
export function assertAllowedOrigin(headers: Headers, allowed: readonly string[]): string {
  const origin = headers.get('origin');
  if (!origin || !allowed.includes(origin)) throw new HttpError(403, 'origin_not_allowed');
  return origin;
}

export function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

export function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });
}

/** Maps any error to a safe JSON response (no stack traces or internals leak). */
export function errorResponse(err: unknown, headers: Record<string, string> = {}): Response {
  if (err instanceof HttpError) {
    return jsonResponse({ error: err.code, ...(err.details ? { details: err.details } : {}) }, err.status, headers);
  }
  return jsonResponse({ error: 'internal_error' }, 500, headers);
}

export async function readJson(
  req: { json?: () => Promise<unknown>; headers?: Headers },
  maxBytes = 256_000,
): Promise<unknown> {
  const declared = Number(req.headers?.get('content-length') ?? 0);
  if (declared > maxBytes) throw new HttpError(413, 'payload_too_large');
  try {
    const body = await req.json?.();
    if (JSON.stringify(body ?? null).length > maxBytes) throw new HttpError(413, 'payload_too_large');
    return body;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, 'invalid_json');
  }
}
