import type { CollectionBeforeChangeHook, Payload, PayloadRequest } from 'payload';

/**
 * Lead retention (data-model.md §3; lawyer to confirm): open and lost leads 6 months (client
 * answer v1 Q46), won leads 2 years after they are won.
 */
export const LEAD_RETENTION_DAYS = 180;
export const WON_LEAD_RETENTION_DAYS = 730;

const addDays = (from: Date, days: number) => new Date(from.getTime() + days * 86_400_000).toISOString();

/** `purgeAfter` for a lead whose status is (or just became) `status`. */
export function purgeAfterFor(status: unknown, now: Date): string {
  return addDays(now, status === 'won' ? WON_LEAD_RETENTION_DAYS : LEAD_RETENTION_DAYS);
}

/** Server-owned: the date moves only when a lead is won, or stops being won. */
export const leadRetentionHook: CollectionBeforeChangeHook = ({ data, originalDoc, operation }) => {
  if (operation !== 'update' || !data?.status || data.status === originalDoc?.status) return data;
  if (data.status !== 'won' && originalDoc?.status !== 'won') return data;
  return { ...data, purgeAfter: purgeAfterFor(data.status, new Date()) };
};

/**
 * Leads with a sent or paid payment link belong to a contract record, which must outlive the
 * lead retention period: the daily purge skips them.
 */
export async function leadIdsWithPayments(payload: Pick<Payload, 'find'>, req?: PayloadRequest): Promise<(string | number)[]> {
  const { docs } = await payload.find({
    collection: 'payment-links',
    where: { and: [{ status: { in: ['sent', 'paid'] } }, { lead: { exists: true } }] },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    ...(req ? { req } : {}),
  });
  const ids = docs.map((doc) => {
    const lead = (doc as { lead?: unknown }).lead;
    return (typeof lead === 'object' && lead !== null ? (lead as { id?: unknown }).id : lead) as string | number | undefined;
  });
  return [...new Set(ids.filter((id): id is string | number => id !== undefined && id !== null))];
}
