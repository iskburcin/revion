import { randomBytes } from 'node:crypto';
import type { Logger } from '@zarf/logger';
import { inviteUserSchema, type InviteUserRequest } from '@zarf/schemas';
import { HttpError } from '../lib/http';

/**
 * Invite-only staff onboarding (ADR-0009, security review R1–R18):
 * the owner never sets or sees a password; the invitee receives a single-use
 * link (72 h) and chooses their own. Normal password resets keep their 1 h TTL.
 */
export const INVITE_TTL_MS = 72 * 60 * 60 * 1000;

export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'send_failed';

export interface InvitedUser {
  readonly id: string | number;
  readonly email: string;
  readonly isActive: boolean;
  readonly inviteStatus?: InviteStatus | null;
}

/** Port: user persistence + Payload's reset-token issuing. */
export interface InviteDirectory {
  findByEmail(email: string): Promise<InvitedUser | null>;
  findById(id: string): Promise<InvitedUser | null>;
  create(
    data: InviteUserRequest & { password: string; invitedBy: string | number },
  ): Promise<InvitedUser>;
  /** Issues a fresh single-use reset token (invalidates any previous one) and sets its expiry. */
  issueToken(user: InvitedUser, expiresAt: Date): Promise<string>;
  setStatus(
    id: string | number,
    status: InviteStatus,
    extra?: { invitedAt?: string },
  ): Promise<void>;
}

/** Port: sends the invitation e-mail. Must not log the link. */
export interface InviteMailer {
  send(input: { to: string; link: string; inviterName: string; expiresAt: Date }): Promise<void>;
}

export interface InvitationDeps {
  readonly directory: InviteDirectory;
  readonly mailer: InviteMailer;
  readonly serverUrl: string;
  readonly logger: Logger;
  readonly audit: (action: string, entityId: string, actorId: string | number) => Promise<void>;
  readonly now?: () => Date;
}

export interface Inviter {
  readonly id: string | number;
  readonly displayName?: string | null;
}

export class InvitationService {
  constructor(private readonly deps: InvitationDeps) {}

  async invite(
    body: unknown,
    inviter: Inviter,
  ): Promise<{ id: string | number; status: InviteStatus }> {
    const parsed = inviteUserSchema.safeParse(body);
    if (!parsed.success) throw new HttpError(400, 'invalid_request');
    const email = parsed.data.email.toLowerCase();
    if (await this.deps.directory.findByEmail(email)) throw new HttpError(409, 'user_exists');

    const user = await this.deps.directory.create({
      ...parsed.data,
      email,
      // R1: random, never shown/logged; unusable until the invitee resets it.
      password: randomBytes(32).toString('base64url'),
      invitedBy: inviter.id,
    });
    await this.deps.audit('user.invited', String(user.id), inviter.id);
    const status = await this.deliver(user, inviter);
    return { id: user.id, status };
  }

  async resend(
    id: string,
    inviter: Inviter,
  ): Promise<{ id: string | number; status: InviteStatus }> {
    const user = await this.deps.directory.findById(id);
    if (!user) throw new HttpError(404, 'user_not_found');
    if (!user.isActive) throw new HttpError(409, 'user_inactive');
    if (user.inviteStatus === 'accepted' || !user.inviteStatus)
      throw new HttpError(409, 'invite_not_pending');
    await this.deps.audit('user.invite_resent', String(user.id), inviter.id);
    return { id: user.id, status: await this.deliver(user, inviter) };
  }

  /** Issues a token (R2), builds the link from SERVER_URL only (R3) and e-mails it. */
  private async deliver(user: InvitedUser, inviter: Inviter): Promise<InviteStatus> {
    const now = (this.deps.now ?? (() => new Date()))();
    const expiresAt = new Date(now.getTime() + INVITE_TTL_MS);
    const token = await this.deps.directory.issueToken(user, expiresAt);
    const link = `${this.deps.serverUrl.replace(/\/$/, '')}/admin/reset/${token}`;
    try {
      await this.deps.mailer.send({
        to: user.email,
        link,
        inviterName: inviter.displayName || 'ZARF Akustik yöneticisi',
        expiresAt,
      });
      await this.deps.directory.setStatus(user.id, 'pending', { invitedAt: now.toISOString() });
      this.deps.logger.info('invite sent', { userId: String(user.id) });
      return 'pending';
    } catch (err) {
      await this.deps.directory.setStatus(user.id, 'send_failed');
      this.deps.logger.error('invite e-mail failed', { userId: String(user.id), err });
      return 'send_failed';
    }
  }
}

/** Invite e-mail body (TR). Contains no role details and no PII beyond the inviter's display name. */
export function inviteEmail(input: { link: string; inviterName: string; expiresAt: Date }) {
  const until = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' }).format(
    input.expiresAt,
  );
  const subject = 'ZARF Akustik yönetim paneline davet edildiniz';
  const text = `Merhaba,\n\n${input.inviterName} sizi ZARF Akustik yönetim paneline davet etti.\n\nŞifrenizi belirlemek için bağlantı (tek kullanımlık, ${until} tarihine kadar geçerli):\n${input.link}\n\nBu daveti beklemiyorsanız e-postayı yok sayabilirsiniz.`;
  const html = `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;color:#19191b">
<h1 style="font-family:Georgia,serif;font-weight:500">ZARF Akustik yönetim paneline davet</h1>
<p><strong>${escapeHtml(input.inviterName)}</strong> sizi ZARF Akustik yönetim paneline davet etti.</p>
<p><a href="${escapeHtml(input.link)}" style="display:inline-block;background:#8e1b2e;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none">Şifremi belirle</a></p>
<p style="color:#56565c;font-size:13px">Bağlantı tek kullanımlıktır ve ${until} tarihine kadar geçerlidir. Bu daveti beklemiyorsanız e-postayı yok sayabilirsiniz.</p>
</div>`;
  return { subject, text, html };
}

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
