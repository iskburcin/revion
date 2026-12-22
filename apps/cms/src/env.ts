import { z } from 'zod';

/**
 * Server configuration, validated once at startup (fail fast on misconfiguration).
 * Defaults are for local development only; production must set every secret.
 */
// Dev defaults apply ONLY when NODE_ENV is explicitly development/test (unset = strict).
const isProd = !['development', 'test'].includes(process.env.NODE_ENV ?? '');
const devDefault = <T extends z.ZodType>(schema: T, value: string | number) => (isProd ? schema : schema.default(value as never));

const hex32 = z.string().regex(/^[0-9a-f]{64}$/i, 'must be 32 bytes as 64 hex chars');

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PAYLOAD_SECRET: devDefault(z.string().min(32), 'dev-only-payload-secret-change-me-0123456789'),
  DATABASE_URL: devDefault(z.string().startsWith('postgres'), 'postgres://zarf:zarf_dev_password@localhost:5432/zarf'),
  SERVER_URL: z.url().default('http://localhost:3501'),
  /** Comma-separated origins allowed to call the public API (the website). */
  ALLOWED_ORIGINS: z.string().default('http://localhost:3500'),

  S3_ENDPOINT: z.url().default('http://localhost:9000'),
  /** Endpoint the BROWSER uses for presigned uploads (may differ from the internal one in Docker). */
  S3_PUBLIC_ENDPOINT: z.url().default('http://localhost:9000'),
  S3_REGION: z.string().default('tr-ist-1'),
  S3_ACCESS_KEY: devDefault(z.string().min(3), 'zarf'),
  S3_SECRET_KEY: devDefault(z.string().min(8), 'zarf_dev_minio'),
  S3_PUBLIC_BUCKET: z.string().default('zarf-public'),
  S3_PRIVATE_BUCKET: z.string().default('zarf-private'),

  /** AES-256-GCM key for lead PII columns. */
  LEAD_ENCRYPTION_KEY: devDefault(hex32, '0'.repeat(64)),
  /** HMAC key for duplicate detection on phone/e-mail without storing them in clear. */
  LEAD_HMAC_KEY: devDefault(hex32, '1'.repeat(64)),

  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().int().default(1026),
  SMTP_FROM: z.email().default('noreply@zarf.local'),
  LEAD_NOTIFY_TO: z.email().default('leads@zarf.local'),

  CLAMAV_HOST: z.string().default('localhost'),
  CLAMAV_PORT: z.coerce.number().int().default(3310),

  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(10),
  /** Number of reverse proxies in front of the API that append to X-Forwarded-For (prod: 1). Required in
   *  production: with 0 behind a proxy, all visitors share one rate-limit bucket. */
  TRUSTED_PROXY_HOPS: devDefault(z.coerce.number().int().min(0).max(5), 0),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

export function getEnv(source: NodeJS.ProcessEnv = process.env): Env {
  if (cached && source === process.env) return cached;
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Invalid server environment: ${fields}`);
  }
  if (source === process.env) cached = parsed.data;
  return parsed.data;
}

export const allowedOrigins = (env: Env): string[] =>
  env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean);
