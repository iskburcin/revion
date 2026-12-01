import { createServer, type AddressInfo } from 'node:net';
import { afterAll, describe, expect, it, vi } from 'vitest';
import {
  anyone,
  canReadLeads,
  canUpdateLeads,
  hasRole,
  isContentEditor,
  isOwner,
  isStaff,
  nobody,
  ownerOnlyField,
  ownerOrFirstUserField,
  publishedOrEditor,
  selfOrOwner,
} from '../src/access/roles';
import { allowedOrigins, envSchema, getEnv } from '../src/env';
import { changedFieldNames } from '../src/hooks/audit';
import { ClamdScanner, encodeInstream, parseClamdReply } from '../src/lib/clamav';
import { blindIndex, CryptoError, decrypt, encrypt, isEncrypted } from '../src/lib/crypto';
import {
  assertAllowedOrigin,
  errorResponse,
  HttpError,
  jsonResponse,
  readJson,
} from '../src/lib/http';
import { clientKey, InMemoryRateLimiter } from '../src/lib/rate-limit';

const KEY = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

describe('crypto (lead PII at rest)', () => {
  it('round-trips with random IVs', () => {
    const a = encrypt('Ayşe Yılmaz', KEY);
    const b = encrypt('Ayşe Yılmaz', KEY);
    expect(a).not.toBe(b);
    expect(isEncrypted(a)).toBe(true);
    expect(decrypt(a, KEY)).toBe('Ayşe Yılmaz');
  });

  it('detects tampering and wrong keys', () => {
    const value = encrypt('0532 123 45 67', KEY);
    expect(() => decrypt(value, OTHER)).toThrow(CryptoError);
    const tampered = value.slice(0, -4) + (value.endsWith('AAAA') ? 'BBBB' : 'AAAA');
    expect(() => decrypt(tampered, KEY)).toThrow(CryptoError);
    expect(() => decrypt('plain', KEY)).toThrow('not encrypted');
    expect(() => decrypt('enc:v1:onlyiv', KEY)).toThrow('Malformed');
    expect(() => encrypt('x', 'short')).toThrow('32 bytes');
  });

  it('blind index normalises Turkish phone formats and e-mail case', () => {
    expect(blindIndex('+90 532 123 45 67', KEY)).toBe(blindIndex('0532-123-4567', KEY));
    expect(blindIndex('Ali@Example.com', KEY)).toBe(blindIndex('ali@example.com', KEY));
    expect(blindIndex('x', KEY)).not.toBe(blindIndex('x', OTHER));
  });
});

describe('encrypted JSON envelope (regression: must stay valid JSON)', () => {
  it('seals into { enc } and opens back', async () => {
    const { sealJson, openJson } = await import('../src/fields/encrypted');
    const sealed = sealJson({ details: 'gece 2' }, KEY) as { enc: string };
    expect(Object.keys(sealed)).toEqual(['enc']);
    expect(JSON.parse(JSON.stringify(sealed))).toEqual(sealed);
    expect(openJson(sealed, KEY)).toEqual({ details: 'gece 2' });
    expect(sealJson(sealed, KEY)).toBe(sealed);
    expect(sealJson(null, KEY)).toBeNull();
    expect(openJson({ enc: encrypt('{}', OTHER) }, KEY)).toBeNull();
    expect(openJson({ plain: 1 }, KEY)).toEqual({ plain: 1 });
  });
});

describe('stable JSON comparison (regression: jsonb key order)', () => {
  it('treats objects with reordered keys as equal, real changes as different', async () => {
    const { sameJson, stableStringify } = await import('../src/lib/stable-json');
    expect(
      sameJson({ a: 1, b: { c: [1, { d: 2, e: 3 }] } }, { b: { c: [1, { e: 3, d: 2 }] }, a: 1 }),
    ).toBe(true);
    expect(sameJson({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameJson([1, 2], [2, 1])).toBe(false);
    expect(stableStringify({ z: 1, a: null })).toBe('{"a":null,"z":1}');
  });
});

describe('rate limiter', () => {
  it('allows N requests per window per key', () => {
    let now = 0;
    const limiter = new InMemoryRateLimiter(2, 1000, () => now);
    expect([limiter.hit('a'), limiter.hit('a'), limiter.hit('a')]).toEqual([true, true, false]);
    expect(limiter.hit('b')).toBe(true);
    now = 1000;
    expect(limiter.hit('a')).toBe(true);
  });

  it('uses only the address appended by the trusted proxy (spoof-resistant)', () => {
    const spoofed = new Headers({ 'x-forwarded-for': 'forged-by-client, 9.9.9.9' });
    expect(clientKey(spoofed, 1)).toBe('9.9.9.9');
    expect(clientKey(new Headers({ 'x-forwarded-for': 'a, 1.1.1.1, 10.0.0.2' }), 2)).toBe(
      '1.1.1.1',
    );
    expect(clientKey(spoofed, 0)).toBe('direct');
    expect(clientKey(new Headers(), 1)).toBe('unknown');
  });
});

describe('http helpers', () => {
  it('enforces the Origin allow-list (CSRF)', () => {
    expect(
      assertAllowedOrigin(new Headers({ origin: 'http://localhost:3000' }), [
        'http://localhost:3000',
      ]),
    ).toBe('http://localhost:3000');
    expect(() =>
      assertAllowedOrigin(new Headers({ origin: 'https://evil.example' }), [
        'http://localhost:3000',
      ]),
    ).toThrow(HttpError);
    expect(() => assertAllowedOrigin(new Headers(), ['http://localhost:3000'])).toThrow(
      'origin_not_allowed',
    );
  });

  it('never leaks internals in error responses', async () => {
    const internal = errorResponse(new Error('db password is hunter2'));
    expect(internal.status).toBe(500);
    expect(await internal.json()).toEqual({ error: 'internal_error' });
    const known = errorResponse(new HttpError(422, 'invalid_answers', { fields: ['phone'] }));
    expect(await known.json()).toEqual({
      error: 'invalid_answers',
      details: { fields: ['phone'] },
    });
    expect(jsonResponse({ ok: 1 }).headers.get('cache-control')).toBe('no-store');
  });

  it('parses JSON bodies with size limits', async () => {
    await expect(readJson({ json: async () => ({ a: 1 }) })).resolves.toEqual({ a: 1 });
    await expect(
      readJson({
        json: async () => {
          throw new SyntaxError('bad');
        },
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      readJson({ json: async () => ({ big: 'x'.repeat(100) }) }, 50),
    ).rejects.toMatchObject({ status: 413 });
    const json = vi.fn();
    await expect(
      readJson({ json, headers: new Headers({ 'content-length': '999999' }) }),
    ).rejects.toMatchObject({ status: 413 });
    expect(json).not.toHaveBeenCalled(); // rejected before buffering the body
  });
});

describe('ClamAV client', () => {
  it('encodes INSTREAM frames and parses replies', () => {
    const frames = encodeInstream(Buffer.alloc(70_000));
    expect(frames[0]!.toString()).toBe('zINSTREAM\0');
    expect(frames[1]!.readUInt32BE()).toBe(65_536);
    expect(frames.at(-1)).toEqual(Buffer.alloc(4));
    expect(parseClamdReply('stream: OK\0')).toEqual({ clean: true });
    expect(parseClamdReply('stream: Eicar-Signature FOUND\0')).toEqual({
      clean: false,
      reason: 'infected',
      signature: 'Eicar-Signature',
    });
    expect(parseClamdReply('INSTREAM size limit exceeded. ERROR\0')).toEqual({
      clean: false,
      reason: 'error',
    });
  });

  const server = createServer((socket) => {
    let received = Buffer.alloc(0);
    socket.on('data', (chunk) => {
      received = Buffer.concat([received, chunk]);
      if (received.subarray(-4).equals(Buffer.alloc(4))) {
        socket.end(
          received.includes(Buffer.from('EICAR'))
            ? 'stream: Eicar-Test-Signature FOUND\0'
            : 'stream: OK\0',
        );
      }
    });
  });
  const ready = new Promise<number>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve((server.address() as AddressInfo).port)),
  );
  afterAll(() => server.close());

  it('talks to a clamd-compatible server', async () => {
    const scanner = new ClamdScanner('127.0.0.1', await ready);
    await expect(scanner.scan(Buffer.from('hello'))).resolves.toEqual({ clean: true });
    await expect(scanner.scan(Buffer.from('X5O...EICAR...'))).resolves.toMatchObject({
      clean: false,
      reason: 'infected',
    });
  });

  it('fails closed when clamd is unreachable', async () => {
    const scanner = new ClamdScanner('127.0.0.1', 1, 2000);
    await expect(scanner.scan(Buffer.from('x'))).resolves.toEqual({
      clean: false,
      reason: 'error',
    });
  });
});

describe('access control', () => {
  const req = (user: unknown) => ({ req: { user } }) as never;

  it('checks roles', () => {
    expect(hasRole({ roles: ['sales'] }, 'owner', 'sales')).toBe(true);
    expect(hasRole(null, 'owner')).toBe(false);
  });

  it('scopes leads by role', () => {
    expect(canReadLeads(req({ id: 1, roles: ['owner'] }))).toBe(true);
    expect(canReadLeads(req({ id: 7, roles: ['field'] }))).toEqual({ assignedTo: { equals: 7 } });
    expect(canReadLeads(req({ id: 2, roles: ['editor'] }))).toBe(false);
    expect(canReadLeads(req(null))).toBe(false);
  });

  it('shows only published content to the public', () => {
    expect(publishedOrEditor(req(null))).toEqual({ isPublished: { equals: true } });
    expect(publishedOrEditor(req({ roles: ['editor'] }))).toBe(true);
  });

  it('maps simple role guards', () => {
    expect(isOwner(req({ roles: ['owner'] }))).toBe(true);
    expect(isOwner(req({ roles: ['editor'] }))).toBe(false);
    expect(isContentEditor(req({ roles: ['editor'] }))).toBe(true);
    expect(isContentEditor(req({ roles: ['sales'] }))).toBe(false);
    expect(canUpdateLeads(req({ roles: ['sales'] }))).toBe(true);
    expect(canUpdateLeads(req({ roles: ['field'] }))).toBe(false);
    expect(isStaff(req({ id: 1 }))).toBe(true);
    expect(isStaff(req(null))).toBe(false);
    expect(anyone(req(null))).toBe(true);
    expect(nobody(req({ roles: ['owner'] }))).toBe(false);
  });

  it('allows roles on the anonymous create-first-user form (regression: form crash)', () => {
    expect(ownerOrFirstUserField({ req: { user: null } } as never)).toBe(true);
    expect(ownerOrFirstUserField({ req: { user: { roles: ['owner'] } } } as never)).toBe(true);
    expect(ownerOrFirstUserField({ req: { user: { roles: ['sales'] } } } as never)).toBe(false);
  });

  it('prevents privilege escalation', () => {
    expect(selfOrOwner(req({ id: 3, roles: ['sales'] }))).toEqual({ id: { equals: 3 } });
    expect(selfOrOwner(req(null))).toBe(false);
    expect(ownerOnlyField({ req: { user: { roles: ['sales'] } } } as never)).toBe(false);
    expect(ownerOnlyField({ req: { user: { roles: ['owner'] } } } as never)).toBe(true);
  });
});

describe('env & audit helpers', () => {
  it('validates configuration and splits origins', () => {
    const env = getEnv({
      NODE_ENV: 'test',
      ALLOWED_ORIGINS: 'http://a.test, https://b.test',
    } as NodeJS.ProcessEnv);
    expect(allowedOrigins(env)).toEqual(['http://a.test', 'https://b.test']);
    expect(() =>
      getEnv({ NODE_ENV: 'test', LEAD_ENCRYPTION_KEY: 'nope' } as NodeJS.ProcessEnv),
    ).toThrow('LEAD_ENCRYPTION_KEY');
    expect(envSchema.shape.RATE_LIMIT_PER_MINUTE).toBeDefined();
  });

  it('lists changed field names only', () => {
    expect(
      changedFieldNames(
        { status: 'new', phone: 'x', updatedAt: 1 },
        { status: 'won', phone: 'x', updatedAt: 2 },
      ),
    ).toEqual(['status']);
    expect(changedFieldNames(undefined, { a: 1 })).toEqual(['a']);
    // Auth internals never appear, not even as names.
    expect(
      changedFieldNames(
        { hash: 'a', salt: 'b', sessions: [] },
        { hash: 'c', salt: 'd', sessions: [{ id: 1 }], isActive: false },
      ),
    ).toEqual(['isActive']);
  });
});
