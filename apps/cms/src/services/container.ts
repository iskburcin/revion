import type { Payload } from 'payload';
import sharp from 'sharp';
import { getEnv } from '../env';
import { ClamdScanner } from '../lib/clamav';
import { createCmsLogger } from '../lib/logger';
import { InMemoryRateLimiter, type RateLimiter } from '../lib/rate-limit';
import {
  EmailInviteMailer,
  PayloadInviteDirectory,
  PayloadLeadStore,
  PayloadUploadStore,
  S3ObjectStorage,
} from './adapters';
import { InvitationService } from './invitations';
import { LeadIntakeService } from './lead-intake';
import { LoggingLeadNotifier } from './lead-notifier';
import { ScanService, type ImageSanitizer } from './scan';
import { UploadService, type ObjectStorage } from './uploads';

/**
 * Server composition root: the only place that wires concrete adapters into
 * services (DIP). Endpoints and jobs ask the container for services.
 */
export interface Services {
  readonly leads: LeadIntakeService;
  readonly uploads: UploadService;
  readonly scan: ScanService;
  readonly rateLimiter: RateLimiter;
  readonly storage: ObjectStorage;
  readonly invitations: InvitationService;
}

/** Re-encode → drops EXIF/GPS/ICC metadata (sharp keeps none unless asked). */
export const sharpSanitizer: ImageSanitizer = async (input, kind) => {
  const image = sharp(input, { failOn: 'error' }).rotate();
  if (kind === 'png') return image.png().toBuffer();
  if (kind === 'webp') return image.webp({ quality: 90 }).toBuffer();
  return image.jpeg({ quality: 90, mozjpeg: true }).toBuffer();
};

let services: Services | undefined;

export function getServices(payload: Payload): Services {
  if (services) return services;
  const env = getEnv();
  const storage = new S3ObjectStorage(env);
  const uploadStore = new PayloadUploadStore(payload);
  services = {
    leads: new LeadIntakeService({
      store: new PayloadLeadStore(payload),
      // S24: no notification channel yet; M6 swaps in EmailLeadNotifier (ADR-0018).
      notifier: new LoggingLeadNotifier(createCmsLogger('lead-notifier')),
      logger: createCmsLogger('lead-intake'),
    }),
    uploads: new UploadService({
      storage,
      store: uploadStore,
      bucket: env.S3_PRIVATE_BUCKET,
      logger: createCmsLogger('uploads'),
      enqueueScan: async (uploadId) => {
        await payload.jobs.queue({ task: 'scanUpload', input: { uploadId } });
      },
    }),
    scan: new ScanService({
      storage,
      store: uploadStore,
      scanner: new ClamdScanner(env.CLAMAV_HOST, env.CLAMAV_PORT),
      sanitizeImage: sharpSanitizer,
      logger: createCmsLogger('scan'),
    }),
    rateLimiter: new InMemoryRateLimiter(env.RATE_LIMIT_PER_MINUTE),
    storage,
    invitations: new InvitationService({
      directory: new PayloadInviteDirectory(payload),
      mailer: new EmailInviteMailer(payload),
      serverUrl: env.SERVER_URL,
      logger: createCmsLogger('invitations'),
      audit: async (action, entityId, actorId) => {
        await payload.create({
          collection: 'audit-logs',
          data: {
            occurredAt: new Date().toISOString(),
            action,
            entityType: 'users',
            entityId,
            actor: actorId,
          } as never,
          overrideAccess: true,
        });
      },
    }),
  };
  return services;
}
