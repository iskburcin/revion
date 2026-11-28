import type { Endpoint, PayloadRequest } from 'payload';
import { allowedOrigins, getEnv } from '../env';
import { assertAllowedOrigin, corsHeaders, errorResponse, HttpError, jsonResponse, readJson } from '../lib/http';
import { createCmsLogger } from '../lib/logger';
import { clientKey } from '../lib/rate-limit';
import { getServices, type Services } from '../services/container';

const log = createCmsLogger('endpoints');

/**
 * Wraps a public (website-facing) handler with: Origin allow-list (CSRF),
 * CORS, per-IP rate limit, JSON body parsing and safe error mapping.
 */
function publicPost(path: string, run: (services: Services, body: unknown) => Promise<{ status?: number; body: unknown }>): Endpoint[] {
  const handler = async (req: PayloadRequest) => {
    let cors: Record<string, string> = {};
    try {
      const origin = assertAllowedOrigin(req.headers, allowedOrigins(getEnv()));
      cors = corsHeaders(origin);
      const services = getServices(req.payload);
      if (!services.rateLimiter.hit(`${path}:${clientKey(req.headers, getEnv().TRUSTED_PROXY_HOPS)}`)) throw new HttpError(429, 'rate_limited');
      const result = await run(services, await readJson(req));
      return jsonResponse(result.body, result.status ?? 200, cors);
    } catch (err) {
      if (!(err instanceof HttpError)) log.error('endpoint failed', { path, err });
      else if (err.status >= 500) log.error('endpoint error', { path, code: err.code });
      return errorResponse(err, cors);
    }
  };
  const preflight = async (req: PayloadRequest) => {
    try {
      return new Response(null, { status: 204, headers: corsHeaders(assertAllowedOrigin(req.headers, allowedOrigins(getEnv()))) });
    } catch (err) {
      return errorResponse(err);
    }
  };
  return [
    { path, method: 'post', handler },
    { path, method: 'options', handler: preflight },
  ];
}

export const publicEndpoints: Endpoint[] = [
  {
    path: '/health',
    method: 'get',
    handler: async (req) => {
      try {
        await req.payload.count({ collection: 'users', overrideAccess: true });
        return jsonResponse({ status: 'ok' });
      } catch {
        return jsonResponse({ status: 'degraded' }, 503);
      }
    },
  },
  ...publicPost('/lead-intake', async (s, body) => {
    const result = await s.leads.submit(body);
    return { status: result.created ? 201 : 200, body: { reference: result.reference, status: result.status } };
  }),
  ...publicPost('/uploads/presign', async (s, body) => ({ status: 201, body: await s.uploads.presign(body) })),
  ...publicPost('/uploads/complete', async (s, body) => ({ body: await s.uploads.complete(body) })),
];
