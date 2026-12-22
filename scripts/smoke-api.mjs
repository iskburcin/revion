#!/usr/bin/env node
/**
 * End-to-end smoke test against a running stack (`pnpm dev`):
 * presign → direct upload to MinIO → complete → (scan job) → lead submit →
 * idempotent resubmit → CSRF/validation rejections.
 *
 *   node scripts/smoke-api.mjs [apiBase] [webOrigin]
 */
import { randomUUID } from 'node:crypto';

const API = process.argv[2] ?? 'http://localhost:3501';
const ORIGIN = process.argv[3] ?? 'http://localhost:3500';
const headers = { 'content-type': 'application/json', origin: ORIGIN };
let failures = 0;

const check = (name, ok, extra = '') => {
  console.log(`${ok ? '\x1b[32m✔' : '\x1b[31m✘'}\x1b[0m ${name}${extra ? ` — ${extra}` : ''}`);
  if (!ok) failures += 1;
};
const post = async (path, body, h = headers) => {
  const res = await fetch(`${API}/api${path}`, { method: 'POST', headers: h, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => ({})) };
};

// Valid 1x1 PNG (decodable by sharp for the metadata-stripping step)
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

const clientFormId = randomUUID();
const presign = await post('/uploads/presign', { policyId: 'building', kind: 'png', size: png.length, type: 'image/png', draftId: clientFormId });
check('presign returns a quarantine upload', presign.status === 201 && presign.body.fields?.key?.startsWith('quarantine/'), `status ${presign.status}`);

const form = new FormData();
for (const [k, v] of Object.entries(presign.body.fields ?? {})) form.append(k, v);
form.append('file', new Blob([png], { type: 'image/png' }), 'upload');
const upload = await fetch(presign.body.url, { method: 'POST', body: form });
check('browser-style direct upload to object storage', upload.status === 204 || upload.status === 201, `status ${upload.status}`);

const complete = await post('/uploads/complete', { uploadId: presign.body.uploadId });
check('complete queues the virus scan', complete.status === 200 && complete.body.status === 'pending', JSON.stringify(complete.body));

const submission = {
  formId: 'building-v1',
  formVersion: 3,
  door: 'building',
  locale: 'tr',
  submittedAt: new Date().toISOString(),
  website: '',
  // Shared pre-assessment form v3 (ADR-0023): field ids from @zarf/content forms/pre-analysis.ts.
  answers: {
    spaceType: 'residential',
    noiseType: 'impact',
    symptom: ['impact-above', 'neighbour-speech'],
    fullName: 'Smoke Test',
    phone: '0532 000 00 00',
    email: 'smoke@example.com',
    city: 'Bursa / Karacabey',
    area: 120,
    description: 'Smoke test — gece ayak sesi',
    attachments: [{ id: presign.body.uploadId, name: 'oda.png', size: png.length, type: 'image/png', kind: 'png' }],
    kvkkConsent: true,
  },
};
const lead = await post('/lead-intake', { submission, clientFormId });
check('lead accepted with a reference', lead.status === 201 && /^ZA-\d{6}-[A-Z2-9]{4}$/.test(lead.body.reference ?? ''), JSON.stringify(lead.body));

// `neighbour-speech` is not offered for an impact source (option condition, ADR-0023):
// the server drops it, as the browser does. Not observable from the public response;
// covered by apps/cms/test/services.test.ts.

const again = await post('/lead-intake', { submission, clientFormId });
check('resubmit is idempotent', again.status === 200 && again.body.reference === lead.body.reference);

const evil = await post('/lead-intake', { submission, clientFormId: randomUUID() }, { ...headers, origin: 'https://evil.example' });
check('foreign origin is rejected (CSRF)', evil.status === 403);

const bad = await post('/lead-intake', { submission: { ...submission, answers: { ...submission.answers, phone: '1' } }, clientFormId: randomUUID() });
check('server re-validates answers', bad.status === 422 && bad.body.details?.fields?.includes('phone'), JSON.stringify(bad.body));

const spam = await post('/lead-intake', { submission: { ...submission, website: 'http://spam' }, clientFormId: randomUUID() });
check('honeypot rejected', spam.status === 400);

// Someone else's upload id must not be claimable from another draft (file hijacking).
const victim = await post('/uploads/presign', { policyId: 'building', kind: 'png', size: png.length, type: 'image/png', draftId: randomUUID() });
const hijack = await post('/lead-intake', {
  clientFormId: randomUUID(),
  submission: { ...submission, answers: { ...submission.answers, attachments: [{ id: victim.body.uploadId, name: 'x.png', size: png.length, type: 'image/png', kind: 'png' }] } },
});
check('foreign upload ids are refused', hijack.status === 422 && hijack.body.error === 'invalid_uploads', JSON.stringify(hijack.body));

const html = await post('/uploads/presign', { policyId: 'building', kind: 'png', size: 10, type: 'text/html', draftId: clientFormId });
check('MIME mismatch rejected at presign', html.status === 415);

// The scan job runs every minute (Payload jobs autoRun); poll the scan result via the
// authenticated REST API is out of scope here — check the CMS log for "upload clean".
console.log(failures ? `\n${failures} check(s) failed` : '\nAll smoke checks passed');
process.exit(failures ? 1 : 0);
