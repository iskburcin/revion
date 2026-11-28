import type { CollectionConfig } from 'payload';
import { isOwner, ownerOnlyField, ROLES, selfOrOwner } from '../access/roles';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';

/** Staff accounts only — customers never log in (data-model.md §2.2). */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { tr: 'Kullanıcı', en: 'User' }, plural: { tr: 'Kullanıcılar', en: 'Users' } },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'displayName', 'roles'], group: { tr: 'Yönetim', en: 'Admin' } },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Strict', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // First user can sign up via /admin/create-first-user; afterwards owner only.
    create: isOwner,
    read: selfOrOwner,
    update: selfOrOwner,
    delete: isOwner,
    admin: ({ req }) => Boolean(req.user),
  },
  hooks: {
    // Only the very first account (created at /admin/create-first-user) becomes owner.
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data;
        const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req });
        if (totalDocs === 0) return { ...data, roles: ['owner'] };
        if (!Array.isArray(data.roles) || data.roles.length === 0) throw new Error('En az bir rol seçin.');
        return data;
      },
    ],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    { name: 'displayName', type: 'text', label: { tr: 'Ad soyad', en: 'Display name' } },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: [],
      saveToJWT: true,
      access: { create: ownerOnlyField, update: ownerOnlyField },
      label: { tr: 'Roller', en: 'Roles' },
      options: ROLES.map((role) => ({
        value: role,
        label: {
          owner: { tr: 'Yönetici', en: 'Owner' },
          editor: { tr: 'İçerik editörü', en: 'Editor' },
          sales: { tr: 'Satış', en: 'Sales' },
          field: { tr: 'Saha / keşif ekibi', en: 'Field team' },
        }[role],
      })),
    },
  ],
};
