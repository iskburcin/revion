import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * ZARF Akustik rebrand (ADR-0019): new column defaults, and existing rows that still
 * carry the old brand name or the banned "Mühendislik" author are moved to the new name.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "blog_posts" ALTER COLUMN "author" SET DEFAULT 'ZARF Akustik';
  ALTER TABLE "_blog_posts_v" ALTER COLUMN "version_author" SET DEFAULT 'ZARF Akustik';
  ALTER TABLE "site_settings" ALTER COLUMN "name" SET DEFAULT 'ZARF Akustik';
  UPDATE "blog_posts" SET "author" = 'ZARF Akustik' WHERE "author" = 'Revion Mühendislik';
  UPDATE "_blog_posts_v" SET "version_author" = 'ZARF Akustik' WHERE "version_author" = 'Revion Mühendislik';
  UPDATE "site_settings" SET "name" = 'ZARF Akustik' WHERE "name" = 'Revion';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Defaults only: renamed rows are not reverted (the old name must not reappear on the site).
  await db.execute(sql`
   ALTER TABLE "blog_posts" ALTER COLUMN "author" SET DEFAULT 'Revion Mühendislik';
  ALTER TABLE "_blog_posts_v" ALTER COLUMN "version_author" SET DEFAULT 'Revion Mühendislik';
  ALTER TABLE "site_settings" ALTER COLUMN "name" SET DEFAULT 'Revion';`)
}
