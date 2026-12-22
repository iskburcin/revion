/**
 * Z7 — payment-link register (ADR-0024): access, status rules, frozen fields, no card data.
 * End-to-end behaviour against Postgres was checked with the local API (changelog Z7).
 */
import { describe, expect, it } from 'vitest';
import {
  PAYMENT_AMOUNT_MAX,
  PAYMENT_DESCRIPTION_MAX,
  PAYMENT_NOTES_MAX,
  PAYMENT_QUOTE_REF_MAX,
  PROVIDER_URL_MAX_LENGTH,
} from '@zarf/schemas';
import {
  PaymentLinks,
  paymentLinkIssues,
  paymentLinkServerFields,
  uniquePaymentLinkReference,
} from '../src/collections/PaymentLinks';
import { auditAfterChangeStrict } from '../src/hooks/audit';

type AccessFn = (args: { req: { user?: unknown } }) => unknown;
const user = (roles: string[], extra: Record<string, unknown> = {}) => ({ id: 7, roles, isActive: true, ...extra });
const call = (fn: unknown, u: unknown) => (fn as AccessFn)({ req: { user: u } });

const draft = {
  quoteReference: 'T-12',
  description: 'Teklif T-12 avans',
  amount: 1500.5,
  currency: 'TRY',
  provider: 'paytr',
  providerUrl: 'https://www.paytr.com/link/abc',
  status: 'draft' as const,
};

describe('payment-links access (owner + sales only)', () => {
  const access = PaymentLinks.access!;

  it.each(['read', 'create', 'update'] as const)('%s: owner and sales yes; editor, field, anonymous, inactive no', (op) => {
    expect(call(access[op], user(['owner']))).toBe(true);
    expect(call(access[op], user(['sales']))).toBe(true);
    expect(call(access[op], user(['editor']))).toBe(false);
    expect(call(access[op], user(['field']))).toBe(false);
    expect(call(access[op], null)).toBe(false);
    expect(call(access[op], user(['owner'], { isActive: false }))).toBe(false);
  });

  it('nobody deletes a payment record (corrections are cancelled, VUK retention)', () => {
    expect(call(access.delete, user(['owner']))).toBe(false);
  });

  it('audits create/update/delete and every read and list', () => {
    const hooks = PaymentLinks.hooks!;
    expect(hooks.afterChange).toHaveLength(1);
    expect(hooks.afterDelete).toHaveLength(1);
    expect(hooks.afterRead).toHaveLength(1);
    expect(hooks.afterOperation).toHaveLength(1);
  });

  it('never populates the lead (no decrypted contact data in a payment-link read)', () => {
    const fields = JSON.stringify(PaymentLinks.fields);
    expect(fields).toMatch(/"name":"lead","type":"relationship","relationTo":"leads","index":true,"maxDepth":0/);
  });

  it('has no field that could hold card data', () => {
    expect(JSON.stringify(PaymentLinks.fields)).not.toMatch(/"name":"(card|pan|cvv|cvc|expiry|cardNumber)/i);
  });
});

describe('payment-link rules', () => {
  const issues = (args: Parameters<typeof paymentLinkIssues>[0]) => paymentLinkIssues(args);

  it('accepts a valid draft from sales', () => {
    expect(issues({ operation: 'create', isOwner: false, data: draft })).toEqual([]);
  });

  it.each([
    ['http', 'http://www.paytr.com/link/abc'],
    ['a look-alike host', 'https://paytr.com.evil.example/link'],
    ['a sub-domain trick', 'https://evil.www.paytr.com.example/'],
    ['credentials', 'https://user:pw@www.paytr.com/link'],
    ['a port', 'https://www.paytr.com:8443/link'],
    ['the other provider host', 'https://www.paynkolay.com.tr/link'],
    ['javascript', 'javascript:alert(1)'],
  ])('rejects a provider URL with %s', (_, providerUrl) => {
    expect(issues({ operation: 'create', isOwner: true, data: { ...draft, providerUrl } }).join(' ')).toMatch(/Ödeme linki geçersiz/);
  });

  it.each([0, -5, 10.005, 20_000_000, Number.NaN])('rejects amount %s', (amount) => {
    expect(issues({ operation: 'create', isOwner: true, data: { ...draft, amount } }).join(' ')).toMatch(/Tutar geçersiz/);
  });

  it('rejects card numbers in free text (Luhn), but not phone numbers or quote numbers', () => {
    expect(issues({ operation: 'create', isOwner: true, data: { ...draft, notes: 'kart: 4111-1111-1111-1111' } }).join(' ')).toMatch(/kart numarası/);
    expect(issues({ operation: 'create', isOwner: true, data: { ...draft, description: '5555 5555 5555 4444 avans' } })).not.toEqual([]);
    expect(issues({ operation: 'create', isOwner: true, data: { ...draft, notes: 'Arandı: +90 532 000 00 00, teklif 2026-0012' } })).toEqual([]);
  });

  it('starts only as draft or sent', () => {
    expect(issues({ operation: 'create', isOwner: true, data: { ...draft, status: 'paid' } }).join(' ')).toMatch(/Durum/);
    expect(issues({ operation: 'create', isOwner: false, data: { ...draft, status: 'sent' } })).toEqual([]);
  });

  it('lets only the owner confirm a payment or cancel a sent link', () => {
    const sent = { ...draft, status: 'sent' as const };
    expect(issues({ operation: 'update', isOwner: false, data: { status: 'paid' }, originalDoc: sent }).join(' ')).toMatch(/only the owner/);
    expect(issues({ operation: 'update', isOwner: false, data: { status: 'cancelled' }, originalDoc: sent }).join(' ')).toMatch(/only the owner/);
    expect(issues({ operation: 'update', isOwner: false, data: { status: 'expired' }, originalDoc: sent })).toEqual([]);
    expect(issues({ operation: 'update', isOwner: true, data: { status: 'paid' }, originalDoc: sent })).toEqual([]);
    expect(issues({ operation: 'update', isOwner: false, data: { status: 'cancelled' }, originalDoc: draft })).toEqual([]);
  });

  it('keeps paid and cancelled final', () => {
    for (const from of ['paid', 'cancelled'] as const)
      for (const to of ['draft', 'sent', 'expired'] as const)
        expect(issues({ operation: 'update', isOwner: true, data: { status: to }, originalDoc: { ...draft, status: from } })).not.toEqual([]);
  });

  it('freezes provider, URL, amount and currency once the link left draft', () => {
    const sent = { ...draft, status: 'sent' as const };
    expect(issues({ operation: 'update', isOwner: true, data: { amount: 1 }, originalDoc: sent }).join(' ')).toMatch(/değiştirilemez: amount/);
    expect(
      issues({ operation: 'update', isOwner: true, data: { providerUrl: 'https://www.paytr.com/link/other' }, originalDoc: sent }).join(' '),
    ).toMatch(/providerUrl/);
    expect(issues({ operation: 'update', isOwner: false, data: { amount: 99 }, originalDoc: draft })).toEqual([]);
    expect(issues({ operation: 'update', isOwner: false, data: { notes: 'Müşteri aradı' }, originalDoc: sent })).toEqual([]);
  });
});

describe('payment-link server fields', () => {
  const now = new Date('2026-12-20T10:00:00.000Z');

  it('sets reference and creator on create and ignores client values', () => {
    const next = paymentLinkServerFields({
      operation: 'create',
      data: { ...draft, reference: 'HACK', createdBy: 99, paidAt: '2020-01-01' },
      userId: 7,
      now,
      reference: () => 'ODM-261220-TEST',
    });
    expect(next).toMatchObject({ reference: 'ODM-261220-TEST', createdBy: 7, paidAt: null });
  });

  it('never lets an update change reference or creator', () => {
    const next = paymentLinkServerFields({ operation: 'update', data: { reference: 'X', createdBy: 1 }, originalDoc: draft, now });
    expect(next).not.toHaveProperty('reference');
    expect(next).not.toHaveProperty('createdBy');
  });

  it('stamps sentAt and paidAt once, on the status change', () => {
    expect(paymentLinkServerFields({ operation: 'update', data: { status: 'sent' }, originalDoc: draft, now }).sentAt).toBe(now.toISOString());
    const earlier = '2026-12-01T00:00:00.000Z';
    expect(
      paymentLinkServerFields({ operation: 'update', data: { status: 'paid' }, originalDoc: { ...draft, status: 'sent', sentAt: earlier }, now }),
    ).toMatchObject({ paidAt: now.toISOString() });
    expect(paymentLinkServerFields({ operation: 'update', data: { notes: 'x' }, originalDoc: { ...draft, status: 'sent', sentAt: earlier }, now }).sentAt).toBeUndefined();
  });

  it('drops client sentAt/paidAt: no backdating, no clearing, no paidAt on an unpaid link', () => {
    const earlier = '2026-12-01T00:00:00.000Z';
    const sent = { ...draft, status: 'sent' as const, sentAt: earlier };
    const backdate = paymentLinkServerFields({ operation: 'update', data: { sentAt: '2020-01-01', paidAt: '2020-01-01' }, originalDoc: sent, now });
    expect(backdate).not.toHaveProperty('sentAt');
    expect(backdate).not.toHaveProperty('paidAt');
    const clear = paymentLinkServerFields({ operation: 'update', data: { sentAt: null }, originalDoc: sent, now });
    expect(clear).not.toHaveProperty('sentAt');
    const createSent = paymentLinkServerFields({ operation: 'create', data: { ...draft, status: 'sent', sentAt: earlier }, now, reference: () => 'R' });
    expect(createSent).toMatchObject({ sentAt: now.toISOString(), paidAt: null });
    const createDraft = paymentLinkServerFields({ operation: 'create', data: { ...draft, sentAt: earlier }, now, reference: () => 'R' });
    expect(createDraft.sentAt).toBeNull();
  });
});

describe('payment-link reference', () => {
  it('retries a taken reference and fails after the attempts are used up', async () => {
    const seq = ['A', 'B', 'C'];
    const taken = new Set(['A', 'B']);
    await expect(uniquePaymentLinkReference(async (r) => taken.has(r), () => seq.shift()!)).resolves.toBe('C');
    await expect(uniquePaymentLinkReference(async () => true, () => 'X', 3)).rejects.toThrow(/Referans/);
  });
});

describe('payment-link field limits follow the shared schema', () => {
  const flat = (fields: unknown[]): Record<string, Record<string, unknown>> =>
    Object.fromEntries(
      (fields as Record<string, unknown>[]).flatMap((field) =>
        field.type === 'row' ? Object.entries(flat(field.fields as unknown[])) : [[field.name as string, field]],
      ),
    );
  const fields = flat(PaymentLinks.fields);

  it('uses the schema constants', () => {
    expect(fields.quoteReference!.maxLength).toBe(PAYMENT_QUOTE_REF_MAX);
    expect(fields.description!.maxLength).toBe(PAYMENT_DESCRIPTION_MAX);
    expect(fields.notes!.maxLength).toBe(PAYMENT_NOTES_MAX);
    expect(fields.providerUrl!.maxLength).toBe(PROVIDER_URL_MAX_LENGTH);
    expect(fields.amount!.max).toBe(PAYMENT_AMOUNT_MAX);
  });

  it('sentAt and paidAt are read-only in the admin (server-stamped)', () => {
    expect((fields.sentAt!.admin as { readOnly?: boolean }).readOnly).toBe(true);
    expect((fields.paidAt!.admin as { readOnly?: boolean }).readOnly).toBe(true);
  });
});

describe('payment-link audit is strict', () => {
  it('uses the strict audit hook', () => {
    expect(PaymentLinks.hooks!.afterChange).toEqual([auditAfterChangeStrict]);
  });

  it('a failed audit write fails the change (so the transaction rolls back)', async () => {
    const req = { user: { id: 1 }, payload: { create: async () => { throw new Error('db down'); } } };
    await expect(
      (auditAfterChangeStrict as unknown as (a: unknown) => Promise<unknown>)({
        doc: { id: 5 },
        previousDoc: {},
        operation: 'create',
        req,
        collection: { slug: 'payment-links' },
      }),
    ).rejects.toThrow('db down');
  });
});
