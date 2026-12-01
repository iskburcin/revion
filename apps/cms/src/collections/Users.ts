import type { CollectionConfig, PayloadRequest } from 'payload';
import {
  hasRole,
  isOwner,
  ownerOnlyField,
  ownerOrFirstUserField,
  ROLES,
  selfOrOwner,
  type Role,
} from '../access/roles';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { errorResponse, HttpError, jsonResponse, readJson } from '../lib/http';
import { createCmsLogger } from '../lib/logger';
import { getServices } from '../services/container';
import { userError } from '../lib/user-error';

/**
 * Staff accounts only — customers never log in (data-model.md §2.2).
 * Accounts are created ONLY by invitation (ADR-0009): the owner never sets a
 * password; the invitee sets it through a single-use 72 h link.
 */

const log = createCmsLogger('users');
type U = {
  id: string | number;
  roles?: Role[] | null;
  isActive?: boolean | null;
  displayName?: string | null;
};

const ROLE_LABELS: Record<Role, { tr: string; en: string }> = {
  owner: { tr: 'Yönetici', en: 'Owner' },
  editor: { tr: 'İçerik editörü', en: 'Editor' },
  sales: { tr: 'Satış', en: 'Sales' },
  field: { tr: 'Saha / keşif ekibi', en: 'Field team' },
};

/** R11: at least one active owner must always remain. */
async function assertOwnerRemains(req: PayloadRequest, excludeId: string | number) {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: {
      and: [
        { roles: { contains: 'owner' } },
        { isActive: { not_equals: false } },
        { id: { not_equals: excludeId } },
      ],
    },
    overrideAccess: true,
    req,
  });
  if (totalDocs === 0) throw userError('En az bir aktif yönetici kalmalı.');
}

const ownerEndpoint =
  (run: (req: PayloadRequest, inviter: U) => Promise<unknown>, status = 200) =>
  async (req: PayloadRequest) => {
    try {
      const user = req.user as unknown as U | null;
      if (!hasRole(user, 'owner')) throw new HttpError(403, 'forbidden');
      return jsonResponse(await run(req, user!), status);
    } catch (err) {
      if (!(err instanceof HttpError)) log.error('user endpoint failed', { err });
      return errorResponse(err);
    }
  };

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: { tr: 'Kullanıcı', en: 'User' },
    plural: { tr: 'Kullanıcılar', en: 'Users' },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'displayName', 'roles', 'inviteStatus', 'isActive'],
    group: { tr: 'Yönetim', en: 'Admin' },
    description: {
      tr: 'Panele yalnızca davet edilen kişiler girebilir. Yeni kişi eklemek için "Kullanıcı davet et" sayfasını kullanın.',
      en: 'Only invited people can sign in. Use "Invite user" to add someone.',
    },
    components: { beforeListTable: ['/components/admin/UsersListHeader#UsersListHeader'] },
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    useSessions: true,
    // Normal password resets: 1 h. Invites override the expiry to 72 h.
    forgotPassword: { expiration: 60 * 60 * 1000 },
    cookies: { sameSite: 'Strict', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // Only the invite endpoint (context.invite) creates users; the first user is
    // created by Payload's first-register route (which overrides access).
    create: ({ req }) => req.context?.invite === true,
    read: selfOrOwner,
    update: selfOrOwner,
    delete: isOwner,
    admin: ({ req }) => hasRole(req.user as never, ...ROLES),
  },
  endpoints: [
    {
      path: '/invite',
      method: 'post',
      handler: ownerEndpoint(
        async (req, inviter) =>
          getServices(req.payload).invitations.invite(await readJson(req), inviter),
        201,
      ),
    },
    {
      path: '/:id/resend-invite',
      method: 'post',
      handler: ownerEndpoint(async (req, inviter) =>
        getServices(req.payload).invitations.resend(String(req.routeParams?.id ?? ''), inviter),
      ),
    },
  ],
  hooks: {
    // Public forgot-password must not replace a pending invite's 72 h token (nuisance DoS).
    // Pointing the lookup at a non-existent address keeps Payload's generic "sent" response.
    beforeOperation: [
      async ({ operation, args, req }) => {
        if (operation !== 'forgotPassword' || req.context?.invite === true) return args;
        const email = String(
          (args as { data?: { email?: unknown } }).data?.email ?? '',
        ).toLowerCase();
        if (!email) return args;
        const { docs } = await req.payload.find({
          collection: 'users',
          where: { email: { equals: email } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
          req,
        });
        const status = (docs[0] as { inviteStatus?: string } | undefined)?.inviteStatus;
        if (status && status !== 'accepted') {
          log.info('forgot-password ignored for pending invite', {
            userId: String((docs[0] as { id: unknown }).id),
          });
          return {
            ...args,
            data: { ...(args as { data: object }).data, email: 'no-reply@invalid.invalid' },
          };
        }
        return args;
      },
    ],
    // R9: deactivated accounts cannot log in (also covers resetPassword, which runs beforeLogin).
    beforeLogin: [
      async ({ user, req }) => {
        if ((user as U).isActive === false) {
          await req.payload.create({
            collection: 'audit-logs',
            data: {
              occurredAt: new Date().toISOString(),
              action: 'user.login_blocked_inactive',
              entityType: 'users',
              entityId: String((user as U).id),
            } as never,
            overrideAccess: true,
            req,
          });
          throw userError('Bu hesap devre dışı.');
        }
        return user;
      },
    ],
    beforeChange: [
      async ({ data, operation, req, originalDoc, context }) => {
        if (operation === 'create') {
          // First account (first-register) becomes owner; invited accounts must carry a role.
          const { totalDocs } = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
            req,
          });
          if (totalDocs === 0)
            return { ...data, roles: ['owner'], isActive: true, inviteStatus: 'accepted' };
          if (!Array.isArray(data.roles) || data.roles.length === 0)
            throw userError('En az bir rol seçin.');
          return data;
        }
        if (context?.system) return data;
        if (Array.isArray(data.roles) && data.roles.length === 0)
          throw userError('En az bir rol seçin.');
        const before = originalDoc as U;
        const losesOwner =
          before.roles?.includes('owner') &&
          Array.isArray(data.roles) &&
          !data.roles.includes('owner');
        const deactivating = before.isActive !== false && data.isActive === false;
        if ((losesOwner || deactivating) && before.roles?.includes('owner'))
          await assertOwnerRemains(req, before.id);
        if (deactivating) {
          // R10: revoke sessions and any pending reset/invite token immediately.
          return {
            ...data,
            sessions: [],
            resetPasswordToken: null,
            resetPasswordExpiration: null,
            deactivatedAt: new Date().toISOString(),
          };
        }
        if (before.isActive === false && data.isActive === true)
          return { ...data, deactivatedAt: null };
        return data;
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const target = (await req.payload.findByID({
          collection: 'users',
          id,
          depth: 0,
          overrideAccess: true,
          req,
        })) as unknown as U;
        if (target.roles?.includes('owner')) await assertOwnerRemains(req, id);
      },
    ],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
    // R16: the invite is accepted once the invitee sets their password.
    afterOperation: [
      async ({ operation, result, req }) => {
        if (operation !== 'resetPassword') return result;
        const user = (result as { user?: U & { inviteStatus?: string } }).user;
        if (user && user.isActive !== false && user.inviteStatus !== 'accepted') {
          await req.payload.update({
            collection: 'users',
            id: user.id,
            data: { inviteStatus: 'accepted', inviteAcceptedAt: new Date().toISOString() } as never,
            overrideAccess: true,
            context: { system: true },
            req,
          });
          await req.payload.create({
            collection: 'audit-logs',
            data: {
              occurredAt: new Date().toISOString(),
              action: 'user.activated',
              entityType: 'users',
              entityId: String(user.id),
              actor: user.id,
            } as never,
            overrideAccess: true,
            req,
          });
        }
        return result;
      },
    ],
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      // R12: only owners may change an e-mail address.
      access: { update: ownerOnlyField },
      label: { tr: 'E-posta', en: 'E-mail' },
    },
    { name: 'displayName', type: 'text', label: { tr: 'Ad soyad', en: 'Display name' } },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: false,
      admin: {
        description: {
          tr: 'İlk hesap otomatik olarak yönetici olur.',
          en: 'The first account becomes owner automatically.',
        },
      },
      defaultValue: [],
      saveToJWT: true,
      access: { create: ownerOrFirstUserField, update: ownerOnlyField },
      label: { tr: 'Roller', en: 'Roles' },
      options: ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] })),
    },
    {
      type: 'collapsible',
      label: { tr: 'Hesap durumu', en: 'Account status' },
      fields: [
        {
          name: 'isActive',
          type: 'checkbox',
          defaultValue: true,
          index: true,
          saveToJWT: true,
          access: { create: ownerOnlyField, update: ownerOnlyField },
          label: { tr: 'Aktif', en: 'Active' },
          admin: {
            description: {
              tr: 'İşareti kaldırmak hesabı hemen kapatır ve oturumlarını sonlandırır.',
              en: 'Unticking closes the account and ends its sessions.',
            },
          },
        },
        {
          name: 'inviteStatus',
          type: 'select',
          index: true,
          access: { create: ownerOnlyField, update: () => false },
          admin: { readOnly: true },
          label: { tr: 'Davet durumu', en: 'Invite status' },
          options: [
            { value: 'pending', label: { tr: 'Bekliyor', en: 'Pending' } },
            { value: 'accepted', label: { tr: 'Kabul edildi', en: 'Accepted' } },
            { value: 'expired', label: { tr: 'Süresi doldu', en: 'Expired' } },
            { value: 'send_failed', label: { tr: 'Gönderilemedi', en: 'Send failed' } },
          ],
        },
        {
          name: 'invitedAt',
          type: 'date',
          admin: { readOnly: true },
          access: { update: () => false },
          label: { tr: 'Davet tarihi', en: 'Invited at' },
        },
        {
          name: 'invitedBy',
          type: 'relationship',
          relationTo: 'users',
          admin: { readOnly: true },
          access: { update: () => false },
          label: { tr: 'Davet eden', en: 'Invited by' },
        },
        {
          name: 'inviteAcceptedAt',
          type: 'date',
          admin: { readOnly: true },
          access: { update: () => false },
          label: { tr: 'Kabul tarihi', en: 'Accepted at' },
        },
        {
          name: 'deactivatedAt',
          type: 'date',
          admin: { readOnly: true },
          access: { update: () => false },
          label: { tr: 'Kapatılma tarihi', en: 'Deactivated at' },
        },
      ],
    },
  ],
};
