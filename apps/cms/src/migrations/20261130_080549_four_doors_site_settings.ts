import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_doors_key" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum__doors_v_version_key" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum_packages_door" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum_service_categories_door" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum_blog_posts_doors" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum__blog_posts_v_version_doors" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum_form_definitions_door" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TYPE "public"."enum_leads_door" ADD VALUE 'mechanical' BEFORE 'projects';
  ALTER TABLE "site_settings_locales" ADD COLUMN "hero_subtitle" varchar NOT NULL DEFAULT '';
  ALTER TABLE "site_settings_locales" ADD COLUMN "disclaimer" varchar NOT NULL DEFAULT '';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_doors_key";
  CREATE TYPE "public"."enum_doors_key" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE "public"."enum_doors_key" USING "key"::"public"."enum_doors_key";
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE text;
  DROP TYPE "public"."enum__doors_v_version_key";
  CREATE TYPE "public"."enum__doors_v_version_key" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE "public"."enum__doors_v_version_key" USING "version_key"::"public"."enum__doors_v_version_key";
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_packages_door";
  CREATE TYPE "public"."enum_packages_door" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE "public"."enum_packages_door" USING "door"::"public"."enum_packages_door";
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_service_categories_door";
  CREATE TYPE "public"."enum_service_categories_door" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE "public"."enum_service_categories_door" USING "door"::"public"."enum_service_categories_door";
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_blog_posts_doors";
  CREATE TYPE "public"."enum_blog_posts_doors" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_blog_posts_doors" USING "value"::"public"."enum_blog_posts_doors";
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum__blog_posts_v_version_doors";
  CREATE TYPE "public"."enum__blog_posts_v_version_doors" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__blog_posts_v_version_doors" USING "value"::"public"."enum__blog_posts_v_version_doors";
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_form_definitions_door";
  CREATE TYPE "public"."enum_form_definitions_door" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE "public"."enum_form_definitions_door" USING "door"::"public"."enum_form_definitions_door";
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_leads_door";
  CREATE TYPE "public"."enum_leads_door" AS ENUM('homeowners', 'projects', 'engineering');
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE "public"."enum_leads_door" USING "door"::"public"."enum_leads_door";
  ALTER TABLE "site_settings_locales" DROP COLUMN "hero_subtitle";
  ALTER TABLE "site_settings_locales" DROP COLUMN "disclaimer";`)
}
