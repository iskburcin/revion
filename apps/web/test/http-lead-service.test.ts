import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error -- plain ESM build script
import { buildCsp, connectOrigins } from '../scripts/postbuild.mjs';
import { getContent } from '@/lib/content/static-repository';
import { HttpLeadService, LeadApiError } from '@/lib/leads/http-lead-service';
import { LeadValidationError, OutboxLeadService } from '@/lib/leads/lead-service';
import { createLeadService } from '@/lib/services';

const form = getContent().getForm('homeowners-v1');
const answers = {
  rooms: ['bedroom'],
  source: ['ceiling'],
  noiseType: 'impact',
  wallType: 'solid',
  fullName: 'Ayşe Yılmaz',
  phone: '0532 123 45 67',
  city: 'İstanbul',
  kvkkConsent: true,
};
const file = { key: 'local-1', owner: form.id, name: 'oda.png', type: 'image/png', size: 4, kind: 'png', createdAt: '' };
const API = 'http://localhost:3001';

function api(overrides: Record<string, () => Response> = {}) {
  return vi.fn(async (url: string, _init?: RequestInit) => {
    for (const [suffix, respond] of Object.entries(overrides)) if (url.endsWith(suffix)) return respond();
    if (url.endsWith('/uploads/presign')) {
      return Response.json({ uploadId: 'up-9', url: 'http://localhost:9000/revion-private', fields: { key: 'quarantine/x.png' }, expiresAt: '2026-11-28T00:05:00Z' });
    }
    if (url.endsWith('/uploads/complete')) return Response.json({ uploadId: 'up-9', status: 'pending' });
    if (url === 'http://localhost:9000/revion-private') return new Response(null, { status: 204 });
    if (url.endsWith('/lead-intake')) return Response.json({ reference: 'RV-261128-ABCD', status: 'received' }, { status: 201 });
    return new Response(null, { status: 404 });
  });
}

const service = (fetch: ReturnType<typeof api>) =>
  new HttpLeadService({ apiBaseUrl: API, allowedUploadOrigins: ['http://localhost:9000'], fetch });

describe('HttpLeadService', () => {
  it('uploads files directly to storage, then submits the lead with upload ids', async () => {
    const fetch = api();
    const result = await service(fetch).submit({
      form,
      answers,
      files: [file],
      locale: 'tr',
      honeypot: '',
      getFile: async () => new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])]),
    });
    expect(result).toEqual({ reference: 'RV-261128-ABCD', status: 'sent' });
    expect(fetch.mock.calls.map((c) => c[0])).toEqual([
      `${API}/api/uploads/presign`,
      'http://localhost:9000/revion-private',
      `${API}/api/uploads/complete`,
      `${API}/api/lead-intake`,
    ]);
    const body = JSON.parse(fetch.mock.calls[3]![1]!.body as string);
    expect(body.clientFormId).toMatch(/^[0-9a-f-]{36}$/);
    expect(body.submission.answers.attachments).toEqual([{ id: 'up-9', name: 'oda.png', size: 4, type: 'image/png', kind: 'png' }]);
  });

  it('reuses the caller-provided idempotency key on retries (regression)', async () => {
    const fetch = api();
    const input = { form, answers, files: [], locale: 'tr' as const, honeypot: '', clientFormId: '11111111-2222-4333-8444-555555555555' };
    await service(fetch).submit(input);
    await service(fetch).submit(input);
    const ids = fetch.mock.calls.filter((c) => c[0].endsWith('/lead-intake')).map((c) => JSON.parse(c[1]!.body as string).clientFormId);
    expect(ids).toEqual([input.clientFormId, input.clientFormId]);
  });

  it('treats a malformed success body as an API error', async () => {
    const weird = api({ '/lead-intake': () => Response.json({ ok: true }, { status: 201 }) });
    await expect(service(weird).submit({ form, answers, files: [], locale: 'tr', honeypot: '' })).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('validates locally before any network call', async () => {
    const fetch = api();
    await expect(service(fetch).submit({ form, answers: {}, files: [], locale: 'tr', honeypot: '' })).rejects.toBeInstanceOf(LeadValidationError);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('maps API errors', async () => {
    const invalid = api({ '/lead-intake': () => Response.json({ error: 'invalid_answers', details: { fields: ['phone'] } }, { status: 422 }) });
    await expect(service(invalid).submit({ form, answers, files: [], locale: 'tr', honeypot: '' })).rejects.toMatchObject({ fields: ['phone'] });

    const limited = api({ '/lead-intake': () => Response.json({ error: 'rate_limited' }, { status: 429 }) });
    await expect(service(limited).submit({ form, answers, files: [], locale: 'tr', honeypot: '' })).rejects.toMatchObject({ code: 'rate_limited', status: 429 });

    const offline = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(service(offline as never).submit({ form, answers, files: [], locale: 'tr', honeypot: '' })).rejects.toBeInstanceOf(LeadApiError);
  });

  it('fails when a selected file is no longer available locally', async () => {
    await expect(
      service(api()).submit({ form, answers, files: [file], locale: 'tr', honeypot: '', getFile: async () => null }),
    ).rejects.toMatchObject({ code: 'not_found' });
  });
});

describe('composition', () => {
  it('uses the outbox without an API URL and HTTP with one', () => {
    expect(createLeadService({})).toBeInstanceOf(OutboxLeadService);
    expect(createLeadService({ NEXT_PUBLIC_API_URL: 'https://api.revion.test/', NEXT_PUBLIC_UPLOAD_ORIGINS: 'https://files.revion.test' })).toBeInstanceOf(HttpLeadService);
  });

  it('adds API and storage origins to connect-src', () => {
    const origins = connectOrigins({ NEXT_PUBLIC_API_URL: 'https://api.revion.test/x', NEXT_PUBLIC_UPLOAD_ORIGINS: 'https://files.revion.test, https://files.revion.test' });
    expect(origins).toEqual(['https://api.revion.test', 'https://files.revion.test']);
    expect(buildCsp([], origins)).toContain("connect-src 'self' https://api.revion.test https://files.revion.test");
    expect(connectOrigins({})).toEqual([]);
  });
});

describe('submit error mapping', () => {
  it('maps storage/network codes to user messages', async () => {
    const { submitErrorKey } = await import('@/lib/leads/errors');
    expect(submitErrorKey('unavailable')).toBe('network_error');
    expect(submitErrorKey('upload_failed')).toBe('network_error');
    expect(submitErrorKey('rate_limited')).toBe('rate_limited');
    expect(submitErrorKey('weird')).toBe('unknown');
  });
});
