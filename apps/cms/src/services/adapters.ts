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
import type { LeadNotifier, LeadStore, NewLead } from './lead-intake';
import type { ObjectStorage, UploadRecord, UploadStore } from './uploads';

/** Adapters binding the service ports to Payload (Postgres) and S3 (MinIO). */

const LEAD_RETENTION_DAYS = 180; // TODO(client/lawyer): data-model.md §3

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
    return doc ? { id: doc.id, definition: doc.definition } : null;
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
    const doc = await this.payload.create({
      collection: 'leads',
      data: { ...lead, status: 'new', purgeAfter } as never,
      overrideAccess: true,
    });
    return { id: doc.id };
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
      const doc = (await this.payload.findByID({ collection: 'lead-files', id, depth: 0, overrideAccess: true })) as unknown as {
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
    await this.payload.update({ collection: 'lead-files', id, data: patch as never, overrideAccess: true });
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
    await this.internal.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
  }

  async delete(bucket: string, key: string) {
    await this.internal.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  }
}

/** Staff e-mail: reference + door only (no PII in mailboxes or SMTP logs). */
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
