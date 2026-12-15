import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import type { Payload } from 'payload';
import type { FormDefinition } from '@revion/schemas';
import type { FileKindId } from '@revion/storage';
import type { Env } from '../env';
import { withContentConditions } from '../forms/content-conditions';
import type { LeadStore, NewLead } from './lead-intake';
import type { LeadNotifier } from './lead-notifier';
import {
  inviteEmail,
  type InviteDirectory,
  type InvitedUser,
  type InviteMailer,
} from './invitations';
import { MAX_PENDING_PER_DRAFT, type ObjectStorage, type UploadRecord, type UploadStore } from './uploads';

/** Adapters binding the service ports to Payload (Postgres) and S3 (MinIO). */

/** New and lost leads: 6 months (client answer v1 Q46, 2026-12-11; lawyer to confirm). Won leads get 2 years when the status changes (M6). */
const LEAD_RETENTION_DAYS = 180;

export class PayloadLeadStore implements LeadStore {
  constructor(private readonly payload: Payload) {}

  async findActiveForm(formKey: string) {
    const { docs } = await this.payload.find({
      collection: 'form-definitions',
      where: { and: [{ formKey: { equals: formKey } }, { isActive: { equals: true } }] },
      limit: 1,
      overrideAccess: true,
    });
    const doc = docs[0] as { id: string | number; definition: FormDefinition } | undefined;
    return doc ? { id: doc.id, definition: withContentConditions(doc.definition) } : null;
  }

  async findReferenceByClientFormId(clientFormId: string) {
    const { docs } = await this.payload.find({
      collection: 'leads',
      where: { clientFormId: { equals: clientFormId } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    return (docs[0] as { reference?: string } | undefined)?.reference ?? null;
  }

  async createLead(lead: NewLead) {
    const purgeAfter = new Date(Date.now() + LEAD_RETENTION_DAYS * 86_400_000).toISOString();
    // Lock BEFORE storing: a failure here means no lead was stored, so the visitor's retry is safe.
    await this.lockForm(lead.formDefinition);
    const doc = await this.payload.create({
      collection: 'leads',
      data: { ...lead, status: 'new', purgeAfter } as never,
      overrideAccess: true,
    });
    return { id: doc.id };
  }

  /** First lead locks its form version (ADR-0011); no hooks, so the compile step is not re-run. */
  private async lockForm(id: string | number) {
    const form = (await this.payload.findByID({
      collection: 'form-definitions',
      id,
      depth: 0,
      overrideAccess: true,
    })) as { lockedAt?: string | null };
    if (!form.lockedAt) {
      await this.payload.db.updateOne({
        collection: 'form-definitions',
        id,
        data: { lockedAt: new Date().toISOString() },
      });
    }
  }

  private claimableWhere(uploadIds: readonly string[], draftId: string) {
    return {
      and: [
        { id: { in: [...uploadIds] } },
        { draftId: { equals: draftId } },
        { lead: { exists: false } },
        { scanStatus: { in: ['pending', 'clean'] } },
      ],
    };
  }

  async countClaimableUploads(uploadIds: readonly string[], draftId: string) {
    const { totalDocs } = await this.payload.count({
      collection: 'lead-files',
      where: this.claimableWhere(uploadIds, draftId) as never,
      overrideAccess: true,
    });
    return totalDocs;
  }

  async claimUploads(uploadIds: readonly string[], leadId: string | number, draftId: string) {
    const result = await this.payload.update({
      collection: 'lead-files',
      where: this.claimableWhere(uploadIds, draftId) as never,
      data: { lead: leadId } as never,
      overrideAccess: true,
    });
    return result.docs.length;
  }
}

export class PayloadUploadStore implements UploadStore {
  constructor(private readonly payload: Payload) {}

  async countPendingForDraft(draftId: string) {
    const { totalDocs } = await this.payload.count({
      collection: 'lead-files',
      where: { and: [{ draftId: { equals: draftId } }, { lead: { exists: false } }] },
      overrideAccess: true,
    });
    return totalDocs;
  }

  async declaredBytesForDraft(draftId: string) {
    const { docs } = await this.payload.find({
      collection: 'lead-files',
      where: { and: [{ draftId: { equals: draftId } }, { lead: { exists: false } }] },
      limit: MAX_PENDING_PER_DRAFT,
      depth: 0,
      overrideAccess: true,
    });
    return docs.reduce((sum, doc) => sum + Number((doc as { declaredSize?: number }).declaredSize ?? 0), 0);
  }

  async create(record: Parameters<UploadStore['create']>[0]) {
    const doc = await this.payload.create({
      collection: 'lead-files',
      data: { ...record, scanStatus: 'awaiting_upload' } as never,
      overrideAccess: true,
    });
    return { id: String(doc.id) };
  }

  async find(id: string): Promise<UploadRecord | null> {
    try {
      const doc = (await this.payload.findByID({
        collection: 'lead-files',
        id,
        depth: 0,
        overrideAccess: true,
      })) as unknown as {
        id: string | number;
        draftId: string;
        bucket: string;
        objectKey: string;
        kind: FileKindId;
        declaredSize: number;
        mime: string;
        scanStatus: UploadRecord['scanStatus'];
      };
      return { ...doc, id: String(doc.id) };
    } catch {
      return null;
    }
  }

  async update(id: string, patch: Parameters<UploadStore['update']>[1]) {
    await this.payload.update({
      collection: 'lead-files',
      id,
      data: patch as never,
      overrideAccess: true,
    });
  }
}

export class S3ObjectStorage implements ObjectStorage {
  private readonly internal: S3Client;
  private readonly publicClient: S3Client;

  constructor(env: Env) {
    const base = {
      region: env.S3_REGION,
      forcePathStyle: true,
      credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
    };
    this.internal = new S3Client({ ...base, endpoint: env.S3_ENDPOINT });
    // Presigned URLs must point at the hostname the browser can reach.
    this.publicClient = new S3Client({ ...base, endpoint: env.S3_PUBLIC_ENDPOINT });
  }

  async presignPost(input: Parameters<ObjectStorage['presignPost']>[0]) {
    const { url, fields } = await createPresignedPost(this.publicClient, {
      Bucket: input.bucket,
      Key: input.key,
      Expires: input.expiresSeconds,
      Fields: { 'Content-Type': input.contentType },
      Conditions: [
        ['content-length-range', 1, input.maxBytes],
        ['eq', '$Content-Type', input.contentType],
        ['eq', '$key', input.key],
      ],
    });
    return { url, fields };
  }

  async head(bucket: string, key: string) {
    try {
      const res = await this.internal.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
      return { size: Number(res.ContentLength ?? 0) };
    } catch {
      return null;
    }
  }

  async get(bucket: string, key: string) {
    const res = await this.internal.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    return Buffer.from(await res.Body!.transformToByteArray());
  }

  async put(bucket: string, key: string, body: Buffer, contentType: string) {
    await this.internal.send(
      new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }),
    );
  }

  async delete(bucket: string, key: string) {
    await this.internal.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  }
}

/** Staff e-mail: reference + door only (no PII in mailboxes or SMTP logs). */
/** E-mail adapter, not wired until M6 turns notifications on (S24, ADR-0018). */
export class EmailLeadNotifier implements LeadNotifier {
  constructor(
    private readonly payload: Payload,
    private readonly to: string,
    private readonly adminUrl: string,
  ) {}

  async leadReceived({ reference, door }: { reference: string; door: string }) {
    await this.payload.sendEmail({
      to: this.to,
      subject: `Yeni talep: ${reference} (${door})`,
      text: `Yeni bir ön analiz talebi geldi.\n\nReferans: ${reference}\nKapı: ${door}\n\nDetaylar için yönetim paneline giriş yapın: ${this.adminUrl}/admin/collections/leads`,
    });
  }
}

/** Invite directory on Payload's users collection (security review R1–R3). */
export class PayloadInviteDirectory implements InviteDirectory {
  constructor(private readonly payload: Payload) {}

  private map(doc: Record<string, unknown>): InvitedUser {
    return {
      id: doc.id as string | number,
      email: String(doc.email),
      isActive: doc.isActive !== false,
      inviteStatus: (doc.inviteStatus as InvitedUser['inviteStatus']) ?? null,
    };
  }

  async findByEmail(email: string) {
    const { docs } = await this.payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    return docs[0] ? this.map(docs[0] as never) : null;
  }

  async findById(id: string) {
    try {
      return this.map(
        (await this.payload.findByID({
          collection: 'users',
          id,
          depth: 0,
          overrideAccess: true,
        })) as never,
      );
    } catch {
      return null;
    }
  }

  async create(data: Parameters<InviteDirectory['create']>[0]) {
    const doc = await this.payload.create({
      collection: 'users',
      data: { ...data, isActive: true, inviteStatus: 'pending' } as never,
      overrideAccess: true,
      // Tells Users.access.create this is the sanctioned invite path.
      context: { invite: true },
    });
    return this.map(doc as never);
  }

  async issueToken(user: InvitedUser, expiresAt: Date) {
    const token = await this.payload.forgotPassword({
      collection: 'users',
      data: { email: user.email },
      disableEmail: true,
      // Lets the users beforeOperation hook tell invites apart from public forgot-password calls.
      context: { invite: true },
    });
    if (!token) throw new Error('reset token not issued');
    // Invites live 72 h; normal resets keep auth.forgotPassword.expiration (1 h).
    await this.payload.db.updateOne({
      collection: 'users',
      where: { id: { equals: user.id } },
      data: { resetPasswordExpiration: expiresAt.toISOString() },
    });
    return token;
  }

  async setStatus(
    id: string | number,
    status: InvitedUser['inviteStatus'] & string,
    extra: { invitedAt?: string } = {},
  ) {
    await this.payload.update({
      collection: 'users',
      id,
      data: { inviteStatus: status, ...extra } as never,
      overrideAccess: true,
      context: { system: true },
    });
  }
}

/** Invite e-mails through Payload's configured mail transport (Mailpit in dev). */
export class EmailInviteMailer implements InviteMailer {
  constructor(private readonly payload: Payload) {}

  async send(input: Parameters<InviteMailer['send']>[0]) {
    const { subject, text, html } = inviteEmail(input);
    await this.payload.sendEmail({ to: input.to, subject, text, html });
  }
}
