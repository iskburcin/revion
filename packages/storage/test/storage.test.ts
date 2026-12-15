import { createLogger, createMemoryTransport } from '@revion/logger';
import { describe, expect, it, vi } from 'vitest';
import {
  acceptAttribute,
  createObjectKey,
  extensionOf,
  FILE_KINDS,
  getUploadPolicy,
  InMemoryStorageProvider,
  PresignedUploadClient,
  sanitizeFileName,
  sniffKind,
  StorageError,
  UPLOAD_POLICIES,
  validateFiles,
  type FileKindId,
  type UploadPolicy,
} from '../src';

const enc = (s: string) => [...s].map((c) => c.charCodeAt(0));
const ftyp = (brand: string) => [0, 0, 0, 0x18, ...enc('ftyp'), ...enc(brand), 0, 0, 0, 0];

const SIGNATURES: Record<FileKindId, number[]> = {
  jpeg: [0xff, 0xd8, 0xff, 0xe0],
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  webp: [...enc('RIFF'), 0, 0, 0, 0, ...enc('WEBP')],
  heic: ftyp('heic'),
  pdf: enc('%PDF-1.7'),
  mp4: ftyp('isom'),
  mov: ftyp('qt  '),
  m4a: ftyp('M4A '),
  mp3: enc('ID3'),
  wav: [...enc('RIFF'), 0, 0, 0, 0, ...enc('WAVE')],
  dwg: enc('AC1032'),
};

function fakeFile(name: string, type: string, head: number[], size = 1024) {
  const content = new Uint8Array(Math.max(size, head.length));
  content.set(head);
  return Object.assign(new Blob([content.slice(0, size)], { type }), { name });
}

const policy: UploadPolicy = {
  id: 'test',
  allowedKinds: ['jpeg', 'png', 'pdf'],
  maxFiles: 2,
  maxFileBytes: 2000,
  maxTotalBytes: 3000,
};

describe('file kinds', () => {
  it.each(Object.keys(SIGNATURES) as FileKindId[])('sniffs %s', (kind) => {
    const head = new Uint8Array(32);
    head.set(SIGNATURES[kind]);
    expect(sniffKind(head, Object.keys(FILE_KINDS) as FileKindId[])).toBe(kind);
  });

  it('returns null for unknown content (e.g. SVG/HTML)', () => {
    expect(sniffKind(new Uint8Array(enc('<svg xmlns=')), ['jpeg', 'png'])).toBeNull();
  });

  it('extracts lowercase extensions', () => {
    expect(extensionOf('Foto.JPG')).toBe('jpg');
    expect(extensionOf('.env')).toBe('');
    expect(extensionOf('noext')).toBe('');
  });
});

describe('validateFiles', () => {
  it('accepts files whose extension, MIME and magic bytes agree', async () => {
    const result = await validateFiles(
      [fakeFile('a.jpg', 'image/jpeg', SIGNATURES.jpeg), fakeFile('b.pdf', 'application/pdf', SIGNATURES.pdf)],
      policy,
    );
    expect(result.accepted.map((a) => a.kind)).toEqual(['jpeg', 'pdf']);
    expect(result.rejected).toEqual([]);
  });

  it('rejects disguised files and disallowed types', async () => {
    const memory = createMemoryTransport();
    const logger = createLogger({ module: 't', level: 'debug', transports: [memory] });
    const result = await validateFiles(
      [
        fakeFile('evil.jpg', 'image/jpeg', enc('<html><script>')),
        fakeFile('photo.png', 'image/png', SIGNATURES.jpeg),
        fakeFile('icon.svg', 'image/svg+xml', enc('<svg')),
        fakeFile('lie.jpg', 'application/pdf', SIGNATURES.jpeg),
      ],
      policy,
      { logger },
    );
    expect(result.rejected.map((r) => r.code)).toEqual([
      'content_not_allowed',
      'type_mismatch',
      'extension_not_allowed',
      'type_mismatch',
    ]);
    expect(memory.records.filter((r) => r.level === 'warn')).toHaveLength(4);
    // File names are never logged.
    expect(JSON.stringify(memory.records)).not.toContain('evil');
  });

  it('enforces count, size, total and empty-file limits', async () => {
    const result = await validateFiles(
      [
        fakeFile('empty.jpg', 'image/jpeg', [], 0),
        fakeFile('big.jpg', 'image/jpeg', SIGNATURES.jpeg, 2500),
        fakeFile('ok.jpg', 'image/jpeg', SIGNATURES.jpeg, 1500),
        fakeFile('over-total.jpg', 'image/jpeg', SIGNATURES.jpeg, 1600),
        fakeFile('ok2.jpg', 'image/jpeg', SIGNATURES.jpeg, 100),
        fakeFile('third.jpg', 'image/jpeg', SIGNATURES.jpeg, 100),
      ],
      policy,
    );
    expect(result.rejected.map((r) => r.code)).toEqual([
      'empty_file',
      'file_too_large',
      'total_too_large',
      'too_many_files',
    ]);
    expect(result.accepted).toHaveLength(2);
  });

  it('counts files already attached to the draft', async () => {
    const result = await validateFiles([fakeFile('a.jpg', 'image/jpeg', SIGNATURES.jpeg)], policy, {
      existing: { count: 2, bytes: 0 },
    });
    expect(result.rejected[0]?.code).toBe('too_many_files');
  });

  it('accepts an empty declared MIME type (common for DWG/HEIC)', async () => {
    const result = await validateFiles(
      [fakeFile('plan.dwg', '', SIGNATURES.dwg)],
      UPLOAD_POLICIES.projects,
    );
    expect(result.accepted[0]?.kind).toBe('dwg');
  });
});

describe('recording length (S30: video ≤ 2 min, audio ≤ 60 s)', () => {
  const media: UploadPolicy = { ...policy, maxFiles: 5, maxTotalBytes: 10_000, allowedKinds: ['mp4', 'm4a', 'jpeg'], maxDurationSeconds: { video: 120, audio: 60 } };

  it('rejects recordings longer than the policy allows', async () => {
    const probe = vi.fn(async (_file: unknown, category: string) => (category === 'video' ? 121 : 61));
    const result = await validateFiles(
      [fakeFile('a.mp4', 'video/mp4', SIGNATURES.mp4), fakeFile('b.m4a', 'audio/mp4', SIGNATURES.m4a)],
      media,
      { probeDuration: probe },
    );
    expect(result.rejected.map((r) => r.code)).toEqual(['too_long', 'too_long']);
  });

  it('accepts recordings within the limit, unreadable durations and non-media files', async () => {
    const probe = vi.fn(async (file: { name: string }) => (file.name === 'a.mp4' ? 120.3 : null));
    const result = await validateFiles(
      [fakeFile('a.mp4', 'video/mp4', SIGNATURES.mp4), fakeFile('b.m4a', 'audio/mp4', SIGNATURES.m4a), fakeFile('c.jpg', 'image/jpeg', SIGNATURES.jpeg)],
      media,
      { probeDuration: probe },
    );
    expect(result.accepted).toHaveLength(3);
    expect(probe).toHaveBeenCalledTimes(2);
  });

  it('treats a failing probe as unreadable', async () => {
    const result = await validateFiles([fakeFile('a.mp4', 'video/mp4', SIGNATURES.mp4)], media, {
      probeDuration: () => Promise.reject(new Error('decode')),
    });
    expect(result.accepted).toHaveLength(1);
  });
});

describe('policies & keys', () => {
  it('looks up policies and builds accept attributes', () => {
    expect(getUploadPolicy('homeowners').maxFiles).toBe(10);
    expect(() => getUploadPolicy('nope')).toThrow('Unknown upload policy');
    for (const door of Object.values(UPLOAD_POLICIES)) {
      expect(door).toMatchObject({ maxFiles: 10, maxFileBytes: 200 * 1024 * 1024, maxDurationSeconds: { video: 120, audio: 60 } });
    }
    expect(acceptAttribute(policy, FILE_KINDS)).toBe('.jpg,.jpeg,.png,.pdf');
  });

  it('creates random, name-free object keys', () => {
    const key = createObjectKey('quarantine', 'jpeg', new Date('2026-03-05T00:00:00Z'), 'abc');
    expect(key).toBe('quarantine/2026/03/abc.jpg');
    expect(createObjectKey('clean', 'pdf')).toMatch(/^clean\/\d{4}\/\d{2}\/.+\.pdf$/);
  });

  it('sanitizes display file names', () => {
    expect(sanitizeFileName('..\\..\\windows/sys<tem>.jpg')).toBe('system.jpg');
    expect(sanitizeFileName('')).toBe('file');
    expect(sanitizeFileName(`${'a'.repeat(200)}.pdf`, 20)).toBe(`${'a'.repeat(16)}.pdf`);
  });
});

describe('InMemoryStorageProvider', () => {
  it('stores, lists and deletes objects by owner', async () => {
    const storage = new InMemoryStorageProvider(() => new Date('2026-01-01T00:00:00Z'));
    const base = { name: 'a.jpg', type: 'image/jpeg', size: 3, kind: 'jpeg' };
    await storage.put({ ...base, key: 'k1', owner: 'draft-1' }, new Blob(['abc']));
    await storage.put({ ...base, key: 'k2', owner: 'draft-1' }, new Blob(['abc']));
    await storage.put({ ...base, key: 'k3', owner: 'draft-2' }, new Blob(['abc']));

    expect((await storage.get('k1'))?.meta.createdAt).toBe('2026-01-01T00:00:00.000Z');
    expect(await storage.list('draft-1')).toHaveLength(2);
    await storage.delete('k1');
    expect(await storage.get('k1')).toBeNull();
    expect(await storage.deleteByOwner('draft-1')).toBe(1);
    expect(await storage.list('draft-2')).toHaveLength(1);
  });
});

describe('PresignedUploadClient', () => {
  const request = { policyId: 'homeowners', kind: 'jpeg' as const, size: 3, type: 'image/jpeg', draftId: 'd1' };

  it('presigns, uploads directly to storage, then completes', async () => {
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
      if (url.endsWith('/uploads/presign')) {
        return Response.json({
          uploadId: 'u1',
          url: 'https://files.example.test/bucket',
          fields: { key: 'quarantine/2026/01/u1.jpg', policy: 'p' },
          expiresAt: '2026-01-01T00:05:00Z',
        });
      }
      if (url.endsWith('/uploads/complete')) return Response.json({ ok: true });
      return new Response(null, { status: 204 });
    });
    const client = new PresignedUploadClient({ apiBaseUrl: 'https://api.example.test', allowedUploadOrigins: ['https://files.example.test'], fetch: fetchMock });

    await expect(client.upload(new Blob(['abc']), request)).resolves.toEqual({ uploadId: 'u1' });
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      'https://api.example.test/uploads/presign',
      'https://files.example.test/bucket',
      'https://api.example.test/uploads/complete',
    ]);
    const body = fetchMock.mock.calls[1]?.[1]?.body as FormData;
    expect(body.get('key')).toBe('quarantine/2026/01/u1.jpg');
    expect((body.get('file') as File).name).toBe('upload');
    // Regression: the public API must be called without cookies (CORS + CSRF).
    expect(fetchMock.mock.calls[0]?.[1]?.credentials).toBe('omit');
  });

  it('maps network and HTTP failures to StorageError', async () => {
    const offline = new PresignedUploadClient({
      apiBaseUrl: 'https://api.example.test',
      allowedUploadOrigins: [],
      fetch: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    await expect(offline.upload(new Blob(['a']), request)).rejects.toMatchObject({ code: 'unavailable' });

    const rejected = new PresignedUploadClient({
      apiBaseUrl: 'https://api.example.test',
      allowedUploadOrigins: [],
      fetch: async () => new Response(null, { status: 413 }),
    });
    await expect(rejected.upload(new Blob(['a']), request)).rejects.toBeInstanceOf(StorageError);
  });

  it('fails when the direct upload is refused', async () => {
    const client = new PresignedUploadClient({
      apiBaseUrl: 'https://api.example.test',
      allowedUploadOrigins: ['https://s3.test'],
      fetch: async (url) =>
        url.endsWith('/presign')
          ? Response.json({ uploadId: 'u', url: 'https://s3.test', fields: {}, expiresAt: '' })
          : new Response(null, { status: 403 }),
    });
    await expect(client.upload(new Blob(['a']), request)).rejects.toMatchObject({ code: 'upload_failed' });
  });

  it('refuses upload targets outside the allow-list and malformed responses', async () => {
    const respond = (body: unknown) =>
      new PresignedUploadClient({
        apiBaseUrl: 'https://api.example.test',
        allowedUploadOrigins: ['https://files.example.test'],
        fetch: async () => Response.json(body),
      });
    await expect(
      respond({ uploadId: 'u', url: 'https://evil.example/collect', fields: {}, expiresAt: '' }).upload(new Blob(['a']), request),
    ).rejects.toThrow('Upload origin not allowed');
    await expect(respond({ uploadId: 1 }).upload(new Blob(['a']), request)).rejects.toThrow('Invalid presign response');
    await expect(
      respond({ uploadId: 'u', url: 'not a url', fields: {}, expiresAt: '' }).upload(new Blob(['a']), request),
    ).rejects.toThrow('Invalid upload URL');
  });
});

describe('security regressions', () => {
  it('strips bidi overrides and zero-width characters from names', () => {
    expect(sanitizeFileName('invoice‮gpj.exe')).toBe('invoicegpj.exe');
    expect(sanitizeFileName('a​b﻿.pdf')).toBe('ab.pdf');
  });

  it('rejects an empty declared MIME type for kinds that do not allow it', async () => {
    const result = await validateFiles([fakeFile('a.jpg', '', SIGNATURES.jpeg)], policy);
    expect(result.rejected[0]?.code).toBe('type_mismatch');
  });

  it('requires DWG version digits', () => {
    const head = new Uint8Array(32);
    head.set(enc('AC10xx'));
    expect(sniffKind(head, ['dwg'])).toBeNull();
  });
});

