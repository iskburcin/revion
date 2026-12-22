import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { s3Storage } from '@payloadcms/storage-s3';
import { en } from '@payloadcms/translations/languages/en';
import { tr } from '@payloadcms/translations/languages/tr';
import { serializeError } from '@zarf/logger';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { AuditLogs } from './collections/AuditLogs';
import { BlogPosts } from './collections/BlogPosts';
import { Doors } from './collections/Doors';
import { Categories } from './collections/Categories';
import { Cases } from './collections/Cases';
import { LegalPages } from './collections/LegalPages';
import { Projects } from './collections/Projects';
import { FormDefinitions } from './collections/FormDefinitions';
import { LeadFiles } from './collections/LeadFiles';
import { Leads } from './collections/Leads';
import { Media } from './collections/Media';
import { Packages } from './collections/Packages';
import { PaymentLinks } from './collections/PaymentLinks';
import { ServiceCategories } from './collections/ServiceCategories';
import { Users } from './collections/Users';
import { publicEndpoints } from './endpoints/public';
import { getEnv } from './env';
import { SiteSettings } from './globals/SiteSettings';
import { purgeExpiredTask } from './jobs/purge-expired';
import { scanUploadTask } from './jobs/scan-upload';
import { migrations } from './migrations';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const env = getEnv();

export default buildConfig({
  serverURL: env.SERVER_URL,
  // Payload's own logger: same error serializer as ours, so failed queries never log bound values.
  logger: { options: { name: 'payload', serializers: { err: serializeError } } },
  secret: env.PAYLOAD_SECRET,
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '· ZARF Akustik Yönetim',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
    // ZARF Akustik design (ADR-0009): brand marks, own dashboard, theme in custom.scss.
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      views: {
        dashboard: { Component: '/components/admin/Dashboard#Dashboard' },
        invite: {
          Component: '/components/admin/InviteView#InviteView',
          path: '/davet',
          meta: { title: 'Kullanıcı davet et' },
        },
      },
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  // Admin UI language (Turkish first).
  i18n: { supportedLanguages: { tr, en }, fallbackLanguage: 'tr' },
  // Content languages: tr required, en falls back to tr (data-model.md §2.3).
  localization: {
    locales: [
      { label: 'Türkçe', code: 'tr' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'tr',
    fallback: true,
  },
  collections: [
    Doors,
    Packages,
    ServiceCategories,
    Categories,
    BlogPosts,
    Projects,
    Cases,
    LegalPages,
    Media,
    FormDefinitions,
    Leads,
    LeadFiles,
    PaymentLinks,
    Users,
    AuditLogs,
  ],
  globals: [SiteSettings],
  endpoints: publicEndpoints,
  // Staff cookies are accepted ONLY from the admin origin. The website talks to the
  // public endpoints, which set their own CORS headers without credentials.
  cors: [env.SERVER_URL],
  csrf: [env.SERVER_URL],
  graphQL: { disable: true },
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URL },
    // Dev: schema auto-push. Production: versioned migrations (`pnpm --filter @zarf/cms migrate`).
    push: env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    // Production containers apply pending migrations on boot (forward-only, data-model.md).
    prodMigrations: migrations,
  }),
  email: nodemailerAdapter({
    defaultFromAddress: env.SMTP_FROM,
    defaultFromName: 'ZARF Akustik',
    transportOptions: { host: env.SMTP_HOST, port: env.SMTP_PORT, secure: false },
  }),
  plugins: [
    s3Storage({
      collections: { media: { prefix: 'media' } },
      bucket: env.S3_PUBLIC_BUCKET,
      config: {
        endpoint: env.S3_ENDPOINT,
        region: env.S3_REGION,
        forcePathStyle: true,
        credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
      },
    }),
  ],
  jobs: {
    tasks: [scanUploadTask, purgeExpiredTask],
    // The long-running server processes the queue every minute.
    autoRun: [{ cron: '* * * * *', queue: 'default', limit: 20 }],
    shouldAutoRun: () => env.NODE_ENV !== 'test',
  },
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  telemetry: false,
});
