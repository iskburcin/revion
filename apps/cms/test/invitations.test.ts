import { createLogger, createMemoryTransport } from '@revion/logger';
import { describe, expect, it, vi } from 'vitest';
import { HttpError } from '../src/lib/http';
import {
  INVITE_TTL_MS,
  InvitationService,
  inviteEmail,
  type InviteDirectory,
  type InvitedUser,
  type InviteMailer,
} from '../src/services/invitations';

const NOW = new Date('2026-12-01T10:00:00Z');
const owner = { id: 1, displayName: 'Burçin' };

function setup(existing: InvitedUser | null = null, mailerFails = false) {
  const memory = createMemoryTransport();
  const logger = createLogger({ module: 'test', level: 'debug', transports: [memory] });
  const directory: InviteDirectory = {
    findByEmail: vi.fn(async () => existing),
    findById: vi.fn(async () => existing),
    create: vi.fn(async (data) => ({
      id: 7,
      email: data.email,
      isActive: true,
      inviteStatus: 'pending' as const,
    })),
    issueToken: vi.fn(async () => 'tok_SECRET_123'),
    setStatus: vi.fn(async () => undefined),
  };
  const mailer: InviteMailer = {
    send: vi.fn(async () => {
      if (mailerFails) throw new Error('smtp down');
    }),
  };
  const audit = vi.fn(async () => undefined);
  const service = new InvitationService({
    directory,
    mailer,
    serverUrl: 'https://cms.example/',
    logger,
    audit,
    now: () => NOW,
  });
  return { service, directory, mailer, audit, memory };
}

const expectHttp = async (promise: Promise<unknown>, status: number, code: string) => {
  const err = await promise.catch((e: unknown) => e);
  expect(err).toBeInstanceOf(HttpError);
  expect(err).toMatchObject({ status, message: code });
};

describe('InvitationService.invite', () => {
  it('creates the user with a random password, e-mails a 72 h link and audits', async () => {
    const { service, directory, mailer, audit, memory } = setup();
    const result = await service.invite(
      { email: 'New.Person@Example.com', roles: ['editor'] },
      owner,
    );

    expect(result).toEqual({ id: 7, status: 'pending' });
    const created = vi.mocked(directory.create).mock.calls[0]![0];
    expect(created.email).toBe('new.person@example.com');
    expect(created.password.length).toBeGreaterThanOrEqual(40);
    expect(created.invitedBy).toBe(1);
    expect(directory.issueToken).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7 }),
      new Date(NOW.getTime() + INVITE_TTL_MS),
    );
    expect(mailer.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'new.person@example.com',
        link: 'https://cms.example/admin/reset/tok_SECRET_123',
        inviterName: 'Burçin',
      }),
    );
    expect(directory.setStatus).toHaveBeenCalledWith(7, 'pending', {
      invitedAt: NOW.toISOString(),
    });
    expect(audit).toHaveBeenCalledWith('user.invited', '7', 1);
    // Neither the token, the password nor the e-mail reaches the logs.
    const logged = JSON.stringify(memory.records);
    expect(logged).not.toContain('tok_SECRET_123');
    expect(logged).not.toContain(created.password);
    expect(logged).not.toContain('example.com');
  });

  it('rejects invalid input and duplicate e-mails', async () => {
    const { service, directory } = setup({
      id: 3,
      email: 'a@b.co',
      isActive: true,
      inviteStatus: 'accepted',
    });
    await expectHttp(
      service.invite({ email: 'not-an-email', roles: ['editor'] }, owner),
      400,
      'invalid_request',
    );
    await expectHttp(service.invite({ email: 'a@b.co', roles: [] }, owner), 400, 'invalid_request');
    await expectHttp(
      service.invite({ email: 'a@b.co', roles: ['admin'] }, owner),
      400,
      'invalid_request',
    );
    await expectHttp(
      service.invite({ email: 'A@b.co', roles: ['sales'] }, owner),
      409,
      'user_exists',
    );
    expect(directory.create).not.toHaveBeenCalled();
  });

  it('marks send_failed when the e-mail cannot be sent', async () => {
    const { service, directory } = setup(null, true);
    expect(await service.invite({ email: 'x@y.co', roles: ['field'] }, owner)).toEqual({
      id: 7,
      status: 'send_failed',
    });
    expect(directory.setStatus).toHaveBeenCalledWith(7, 'send_failed');
  });
});

describe('InvitationService.resend', () => {
  it('issues a fresh token for a pending or expired invite', async () => {
    const { service, directory, audit } = setup({
      id: 9,
      email: 'p@q.co',
      isActive: true,
      inviteStatus: 'expired',
    });
    expect(await service.resend('9', owner)).toEqual({ id: 9, status: 'pending' });
    expect(directory.issueToken).toHaveBeenCalledTimes(1);
    expect(audit).toHaveBeenCalledWith('user.invite_resent', '9', 1);
  });

  it('refuses unknown, inactive and already-accepted accounts', async () => {
    await expectHttp(setup(null).service.resend('1', owner), 404, 'user_not_found');
    await expectHttp(
      setup({ id: 2, email: 'a@b.co', isActive: false, inviteStatus: 'pending' }).service.resend(
        '2',
        owner,
      ),
      409,
      'user_inactive',
    );
    await expectHttp(
      setup({ id: 2, email: 'a@b.co', isActive: true, inviteStatus: 'accepted' }).service.resend(
        '2',
        owner,
      ),
      409,
      'invite_not_pending',
    );
  });
});

describe('inviteEmail', () => {
  it('escapes the inviter name and includes the link', () => {
    const mail = inviteEmail({
      link: 'https://cms.example/admin/reset/t',
      inviterName: '<b>x</b>',
      expiresAt: NOW,
    });
    expect(mail.html).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(mail.html).not.toContain('<b>x</b>');
    expect(mail.text).toContain('https://cms.example/admin/reset/t');
  });
});
