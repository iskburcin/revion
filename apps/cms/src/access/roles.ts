import type { Access, FieldAccess, Where } from 'payload';
import { STAFF_ROLES, type StaffRole } from '@zarf/schemas';

/**
 * Staff roles (data-model.md §2.2; final list TODO(client) Q47/Q48):
 *  - owner:  everything, user management
 *  - editor: site content (doors, packages, blog, media, settings, forms)
 *  - sales:  leads + lead files (read/update), no content/users
 *  - field:  only leads assigned to them (read)
 */
// Single source of truth for role names lives in @zarf/schemas.
export const ROLES = STAFF_ROLES;
export type Role = StaffRole;

type MaybeUser =
  { id?: string | number; roles?: Role[] | null; isActive?: boolean | null } | null | undefined;

/** A deactivated account has no permissions at all (central check for every rule). */
export const isActiveUser = (user: MaybeUser): boolean => Boolean(user) && user?.isActive !== false;

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  isActiveUser(user) && Boolean(user?.roles?.some((r) => roles.includes(r)));

const userOf = (args: { req: { user?: unknown } }) => args.req.user as MaybeUser;

export const isOwner: Access = (args) => hasRole(userOf(args), 'owner');
export const isContentEditor: Access = (args) => hasRole(userOf(args), 'owner', 'editor');
export const isStaff: Access = (args) => isActiveUser(userOf(args));
export const anyone: Access = () => true;
export const nobody: Access = () => false;

/** Public site may read published content; staff may read drafts. */
export const publishedOrEditor: Access = (args) => {
  if (hasRole(userOf(args), 'owner', 'editor')) return true;
  return { isPublished: { equals: true } } satisfies Where;
};

/** Leads: owner/sales see all, field team only their assignments. */
export const canReadLeads: Access = (args) => {
  const user = userOf(args);
  if (hasRole(user, 'owner', 'sales')) return true;
  if (hasRole(user, 'field') && user?.id !== undefined)
    return { assignedTo: { equals: user.id } } satisfies Where;
  return false;
};

export const canUpdateLeads: Access = (args) => hasRole(userOf(args), 'owner', 'sales');

/** Payment-link records (Z7, ADR-0024): owner and sales only; never public, never the field team. */
export const canManagePaymentLinks: Access = (args) => hasRole(userOf(args), 'owner', 'sales');

/** Owner-only field (e.g. confirming a payment). */
export const ownerOnlyFieldAccess: FieldAccess = ({ req }) => hasRole(req.user as MaybeUser, 'owner');

/** Users: owner manages everyone; others may read/update only themselves. */
export const selfOrOwner: Access = (args) => {
  const user = userOf(args);
  if (hasRole(user, 'owner')) return true;
  if (isActiveUser(user) && user?.id !== undefined)
    return { id: { equals: user.id } } satisfies Where;
  return false;
};

/** Only owners can change roles (prevents privilege escalation via self-update). */
export const ownerOnlyField: FieldAccess = ({ req }) => hasRole(req.user as MaybeUser, 'owner');

/**
 * Roles on CREATE: owners, or an anonymous visitor on /admin/create-first-user.
 * Payload rebuilds that form with the visitor's field permissions; denying the
 * field there made the client schema lack `roles` and crashed the form
 * ("Cannot use 'in' operator to search for 'hidden' in undefined").
 * Safe because: collection `create` is owner-only, Payload's first-register
 * route only works while no user exists, and Users.beforeChange forces the
 * first account to ['owner'] whatever is submitted.
 */
export const ownerOrFirstUserField: FieldAccess = ({ req }) =>
  !req.user || hasRole(req.user as MaybeUser, 'owner');
