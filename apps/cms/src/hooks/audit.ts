import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionAfterOperationHook,
  CollectionAfterReadHook,
  PayloadRequest,
} from 'payload';
import { createCmsLogger } from '../lib/logger';
import { sameJson } from '../lib/stable-json';

const log = createCmsLogger('audit');

/** Fields whose values changed between two documents (names only, never values). */
export function changedFieldNames(
  before: Record<string, unknown> | undefined,
  after: Record<string, unknown>,
): string[] {
  const ignore = new Set([
    'updatedAt',
    'createdAt',
    // Auth internals: never recorded, not even as names (security review R14).
    'hash',
    'salt',
    'resetPasswordToken',
    'resetPasswordExpiration',
    'sessions',
    'loginAttempts',
    'lockUntil',
  ]);
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after)]);
  return [...keys].filter((k) => !ignore.has(k) && !sameJson(before?.[k], after[k])).sort();
}

async function write(
  req: PayloadRequest,
  entry: { action: string; entityType: string; entityId?: string; changedFields?: string[] },
  strict = false,
) {
  try {
    await req.payload.create({
      collection: 'audit-logs',
      data: {
        occurredAt: new Date().toISOString(),
        actor: ((req.user as { id?: number } | null)?.id ?? null) as never,
        ...entry,
      },
      overrideAccess: true,
      req,
    });
  } catch (err) {
    // Auditing must never break the user's action, but it must be visible.
    log.error('audit write failed', { action: entry.action, err });
    // Strict collections (payment links): the change runs in the same transaction, so rethrowing
    // rolls it back: no money-relevant change without its audit row (security review Z7).
    if (strict) throw err;
  }
}

function auditChange(strict: boolean): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, operation, req, collection }) => {
    if (!req.user) return doc; // public intake / seed: logged by the service itself
    await write(
      req,
      {
        action: `${collection.slug}.${operation}`,
        entityType: collection.slug,
        entityId: String(doc.id),
        changedFields: operation === 'update' ? changedFieldNames(previousDoc, doc) : [],
      },
      strict,
    );
    return doc;
  };
}

export const auditAfterChange: CollectionAfterChangeHook = auditChange(false);
/** Like auditAfterChange, but a failed audit write fails (and rolls back) the change itself. */
export const auditAfterChangeStrict: CollectionAfterChangeHook = auditChange(true);

export const auditAfterDelete: CollectionAfterDeleteHook = async ({ doc, req, collection }) => {
  if (req.user)
    await write(req, {
      action: `${collection.slug}.delete`,
      entityType: collection.slug,
      entityId: String(doc.id),
    });
  return doc;
};

/** One audit row per list/bulk read (how many records, never their contents): leads, payment links. */
export const auditList: CollectionAfterOperationHook = async ({ operation, req, result, collection }) => {
  if (operation === 'find' && req.user) {
    const docs = (result as { docs?: { id: unknown }[] }).docs ?? [];
    await write(req, {
      action: `${collection.slug}.list`,
      entityType: collection.slug,
      entityId: docs
        .slice(0, 50)
        .map((d) => String(d.id))
        .join(','),
      changedFields: [`count:${docs.length}`],
    });
  }
  return result;
};

/** Logs single-document reads (list views are audited by auditList). */
export const auditRead: CollectionAfterReadHook = async ({ doc, req, findMany, collection }) => {
  if (req.user && !findMany)
    await write(req, { action: `${collection.slug}.read`, entityType: collection.slug, entityId: String(doc.id) });
  return doc;
};

/** Lead aliases (kept for existing imports). */
export const auditLeadList = auditList;
export const auditLeadRead = auditRead;
