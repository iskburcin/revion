import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildingForm } from '@zarf/content';
import { buildLeadAnswersSchema, formDefinitionSchema } from '@zarf/schemas';
import { describe, expect, it } from 'vitest';

/**
 * Regression (CI run 50637654856): `scripts/smoke-api.mjs` kept posting the old
 * form version and old field ids, so the API answered `form_outdated` and the
 * deploy was skipped. Keep the smoke payload in step with the shared form.
 */
const script = readFileSync(resolve(__dirname, '../../../scripts/smoke-api.mjs'), 'utf8');

function smokeSubmission(): { formId: string; formVersion: number; answers: Record<string, unknown> } {
  const formId = /formId: '([^']+)'/.exec(script)?.[1] ?? '';
  const formVersion = Number(/formVersion: (\d+)/.exec(script)?.[1]);
  const block = /answers: \{([\s\S]*?)\n {2}\},\n\};/.exec(script)?.[1] ?? '';
  const answers: Record<string, unknown> = {};
  for (const [, key, raw] of block.matchAll(/^\s{4}(\w+): (.+),$/gm)) {
    if (key === 'attachments') continue; // needs a live upload id
    if (raw === 'true') answers[key!] = true;
    else if (raw!.startsWith('[')) answers[key!] = JSON.parse(raw!.replace(/'/g, '"'));
    else if (/^\d+$/.test(raw!)) answers[key!] = Number(raw);
    else answers[key!] = raw!.replace(/^'(.*)'$/, '$1');
  }
  return { formId, formVersion, answers };
}

describe('API smoke script', () => {
  it('submits the current building form with answers the server accepts', () => {
    const form = formDefinitionSchema.parse(buildingForm);
    const { formId, formVersion, answers } = smokeSubmission();
    expect(formId).toBe(form.id);
    expect(formVersion).toBe(form.version);
    const result = buildLeadAnswersSchema(form).safeParse(answers);
    expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
  });
});
