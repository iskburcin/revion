import type { TaskConfig } from 'payload';
import { leadIdsWithPayments } from '../lib/lead-retention';
import { createCmsLogger } from '../lib/logger';

const log = createCmsLogger('jobs/purge');
const UNCLAIMED_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Daily retention job (data-model.md §3):
 *  - leads past `purgeAfter` are deleted (their files + objects via hooks),
 *    except leads with a sent or paid payment link (contract record),
 *  - uploads never attached to a lead are deleted after 24 h,
 *  - pending invites whose link expired are marked `expired` (ADR-0009).
 */
export const purgeExpiredTask: TaskConfig<{
  input: Record<string, never>;
  output: { leads: number; files: number; invites: number };
}> = {
  slug: 'purgeExpired',
  retries: 2,
  schedule: [{ cron: '0 3 * * *', queue: 'default' }],
  handler: async ({ req }) => {
    const now = new Date();
    const keep = await leadIdsWithPayments(req.payload, req);
    const leads = await req.payload.delete({
      collection: 'leads',
      where: {
        and: [
          { purgeAfter: { less_than: now.toISOString() } },
          ...(keep.length ? [{ id: { not_in: keep } }] : []),
        ],
      },
      overrideAccess: true,
      req,
    });
    const files = await req.payload.delete({
      collection: 'lead-files',
      where: {
        and: [
          { lead: { exists: false } },
          { createdAt: { less_than: new Date(now.getTime() - UNCLAIMED_TTL_MS).toISOString() } },
        ],
      },
      overrideAccess: true,
      req,
    });
    const invites = await req.payload.update({
      collection: 'users',
      where: {
        and: [
          { inviteStatus: { equals: 'pending' } },
          { resetPasswordExpiration: { less_than: now.toISOString() } },
        ],
      },
      data: { inviteStatus: 'expired' } as never,
      overrideAccess: true,
      context: { system: true },
      req,
    });
    log.info('retention purge finished', {
      leads: leads.docs.length,
      files: files.docs.length,
      invites: invites.docs.length,
    });
    return {
      output: { leads: leads.docs.length, files: files.docs.length, invites: invites.docs.length },
    };
  },
};
