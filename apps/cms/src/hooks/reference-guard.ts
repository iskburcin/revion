import type { CollectionBeforeDeleteHook, PayloadRequest } from 'payload';
import type { ReferenceTarget } from '@revion/schemas';
import { hasRole } from '../access/roles';
import { createCmsLogger } from '../lib/logger';
import { userError } from '../lib/user-error';

const log = createCmsLogger('reference-guard');

type Row = { item?: { relationTo?: string; value?: unknown } | string | number | null };
type Poly = { relationTo?: string; value?: unknown };

/** True when a featured row points at (collection, id). Handles polymorphic and single-target shapes. */
export function rowPointsAt(row: Row, collection: ReferenceTarget, id: string | number): boolean {
  const item = row.item;
  if (item == null) return false;
  if (typeof item === 'object') {
    const poly = item as Poly;
    const value =
      poly.value && typeof poly.value === 'object'
        ? (poly.value as { id?: unknown }).id
        : poly.value;
    return poly.relationTo === collection && String(value) === String(id);
  }
  return String(item) === String(id);
}

/** Lists the human-readable places that reference an item (doors, lobby). */
export async function findReferences(
  req: PayloadRequest,
  collection: ReferenceTarget,
  id: string | number,
): Promise<string[]> {
  const places: string[] = [];
  const { docs } = await req.payload.find({
    collection: 'doors',
    depth: 0,
    limit: 50,
    overrideAccess: true,
    req,
    locale: 'tr',
  });
  for (const door of docs as unknown as { label?: string; key?: string; featured?: Row[] }[]) {
    if (door.featured?.some((row) => rowPointsAt(row, collection, id)))
      places.push(`Kapı: ${door.label ?? door.key}`);
  }
  const settings = (await req.payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as { lobbyFeatured?: Row[] };
  if (settings.lobbyFeatured?.some((row) => rowPointsAt(row, collection, id)))
    places.push('Site ayarları: Ana sayfa (lobi)');
  return places;
}

/**
 * beforeDelete: an item still placed on a page cannot be deleted by an editor;
 * owners may force (the deletion is audited, the dangling row is dropped by the resolver).
 */
export const guardReferencedDelete =
  (collection: ReferenceTarget): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const places = await findReferences(req, collection, id);
    if (places.length === 0) return;
    if (hasRole(req.user as never, 'owner')) {
      log.info('owner deleted a referenced item', {
        collection,
        id: String(id),
        places: places.length,
      });
      return;
    }
    throw userError(
      `Bu içerik şu sayfalarda referans olarak kullanılıyor: ${places.join(', ')}. Önce oradan kaldırın.`,
    );
  };
