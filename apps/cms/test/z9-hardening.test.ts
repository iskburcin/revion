/** Z9 hardening: lead retention, frozen payment-link context, encrypted notes, audited files, env. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LeadFiles } from '../src/collections/LeadFiles';
import { Leads } from '../src/collections/Leads';
import { paymentLinkIssues } from '../src/collections/PaymentLinks';
import { purgeExpiredTask } from '../src/jobs/purge-expired';
import { isEncrypted } from '../src/lib/crypto';
import { leadIdsWithPayments, leadRetentionHook, purgeAfterFor } from '../src/lib/lead-retention';

const DAY = 86_400_000;
const now = new Date('2026-12-22T10:00:00Z');

describe('lead retention', () => {
  it('keeps open leads 180 days and won leads two years', () => {
    expect(purgeAfterFor('new', now)).toBe(new Date(now.getTime() + 180 * DAY).toISOString());
    expect(purgeAfterFor('won', now)).toBe(new Date(now.getTime() + 730 * DAY).toISOString());
  });

  const run = (status: string, before: string) =>
    leadRetentionHook({ data: { status }, originalDoc: { status: before }, operation: 'update' } as never) as { purgeAfter?: string };

  it('moves the date only when a lead is won or stops being won', () => {
    expect(new Date(run('won', 'quoted').purgeAfter!).getTime()).toBeGreaterThan(Date.now() + 700 * DAY);
    expect(new Date(run('lost', 'won').purgeAfter!).getTime()).toBeLessThan(Date.now() + 181 * DAY);
    expect(run('contacted', 'new').purgeAfter).toBeUndefined();
    expect(run('won', 'won').purgeAfter).toBeUndefined();
  });

  it('finds the leads behind sent or paid links, populated or not', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [{ lead: 4 }, { lead: { id: 5 } }, { lead: 4 }, { lead: null }] });
    expect(await leadIdsWithPayments({ find } as never)).toEqual([4, 5]);
    expect(JSON.stringify(find.mock.calls[0]![0].where)).toContain('["sent","paid"]');
  });

  it('the purge job skips them', async () => {
    const payload = {
      find: vi.fn().mockResolvedValue({ docs: [{ lead: 4 }] }),
      delete: vi.fn().mockResolvedValue({ docs: [] }),
      update: vi.fn().mockResolvedValue({ docs: [] }),
    };
    await (purgeExpiredTask.handler as (a: unknown) => Promise<unknown>)({ req: { payload } });
    const leads = payload.delete.mock.calls.map(([a]) => a).find((a) => a.collection === 'leads');
    expect(leads.where.and).toContainEqual({ id: { not_in: [4] } });
  });
});

describe('payment links after sending', () => {
  const sent = {
    quoteReference: 'T-12', description: 'Avans', amount: 100, currency: 'TRY', provider: 'paytr',
    providerUrl: 'https://www.paytr.com/link/abc', status: 'sent' as const, lead: { id: 4 },
  };
  const issues = (data: object) => paymentLinkIssues({ operation: 'update', isOwner: false, data, originalDoc: sent as never });

  it.each([['quoteReference', 'T-99'], ['description', 'x'], ['lead', 9]])('freezes %s', (field, value) => {
    expect(issues({ [field]: value }).join()).toContain(field);
  });

  it('accepts the same lead as an id and still allows notes', () => {
    expect(issues({ lead: '4', notes: 'arandı' })).toEqual([]);
  });
});

describe('lead data at rest and in the audit log', () => {
  it('encrypts staff notes and still reads older plain notes', () => {
    const notes = Leads.fields.find((f) => 'name' in f && f.name === 'notes') as {
      hooks: { beforeChange: ((a: unknown) => unknown)[]; afterRead: ((a: unknown) => unknown)[] };
    };
    const stored = notes.hooks.beforeChange[0]!({ value: 'Ayşe Hanım akşam aransın' });
    expect(isEncrypted(stored)).toBe(true);
    expect(notes.hooks.afterRead[0]!({ value: stored })).toBe('Ayşe Hanım akşam aransın');
    expect(notes.hooks.afterRead[0]!({ value: 'eski not' })).toBe('eski not');
  });

  it('audits reads and lists of customer files', () => {
    expect(LeadFiles.hooks!.afterRead).toHaveLength(1);
    expect(LeadFiles.hooks!.afterOperation).toHaveLength(1);
  });
});

describe('production environment', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('refuses to start without TRUSTED_PROXY_HOPS', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    const { getEnv } = await import('../src/env');
    expect(() => getEnv({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)).toThrow('TRUSTED_PROXY_HOPS');
  });
});
