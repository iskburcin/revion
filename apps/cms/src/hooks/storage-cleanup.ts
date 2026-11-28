import type { CollectionAfterDeleteHook, CollectionBeforeDeleteHook } from 'payload';
import { createCmsLogger } from '../lib/logger';
import { getServices } from '../services/container';

const log = createCmsLogger('storage-cleanup');

/** Deleting a lead deletes its files first (records + objects) — KVKK right to erasure. */
export const deleteLeadFiles: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const result = await req.payload.delete({
    collection: 'lead-files',
    where: { lead: { equals: id } },
    overrideAccess: true,
    req,
  });
  log.info('lead files deleted', { leadId: String(id), files: result.docs.length });
};

/** Removing a lead-file record also removes the object from the private bucket. */
export const deleteFileObject: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const file = doc as { bucket?: string; objectKey?: string; id: unknown };
  if (!file.bucket || !file.objectKey) return doc;
  try {
    await getServices(req.payload).storage.delete(file.bucket, file.objectKey);
  } catch (err) {
    // Object may already be gone (quarantine lifecycle); never block the delete.
    log.warn('object delete failed', { fileId: String(file.id), err });
  }
  return doc;
};
