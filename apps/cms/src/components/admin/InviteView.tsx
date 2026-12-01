import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { hasRole } from '../../access/roles';
import { InviteForm, type PendingInvite } from './InviteForm';

/**
 * /admin/davet — invite a staff member (owner only) and manage pending invites.
 * Custom views are not wrapped by Payload, so we render the default template.
 */
export async function InviteView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, visibleEntities, permissions, locale } = initPageResult;
  const isOwner = hasRole(req.user as never, 'owner');

  let pending: PendingInvite[] = [];
  if (isOwner) {
    const { docs } = await req.payload.find({
      collection: 'users',
      where: { inviteStatus: { in: ['pending', 'expired', 'send_failed'] } },
      sort: '-invitedAt',
      limit: 50,
      depth: 0,
      user: req.user,
      overrideAccess: false,
    });
    pending = docs.map((d) => {
      const doc = d as unknown as {
        id: string | number;
        email: string;
        displayName?: string;
        inviteStatus: string;
        invitedAt?: string;
        isActive?: boolean;
      };
      return {
        id: String(doc.id),
        email: doc.email,
        displayName: doc.displayName ?? '',
        status: doc.inviteStatus,
        invitedAt: doc.invitedAt ?? '',
        isActive: doc.isActive !== false,
      };
    });
  }

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <div className="rv-page">
        <header className="rv-hero">
          <div>
            <p className="rv-eyebrow">Kullanıcılar</p>
            <h1 className="rv-title">Kullanıcı davet et</h1>
          </div>
          <a className="rv-action" href="/admin/collections/users">
            Tüm kullanıcılar
          </a>
        </header>
        {isOwner ? (
          <InviteForm pending={pending} />
        ) : (
          <div className="rv-card">
            <p className="rv-empty">Kullanıcı davet etmek yalnızca yöneticilere açıktır.</p>
          </div>
        )}
      </div>
    </DefaultTemplate>
  );
}
