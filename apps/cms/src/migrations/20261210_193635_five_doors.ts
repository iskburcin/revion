import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Brief v3: fifth lobby door `commercial` (ADR-0013). Up only adds an enum value.
 * Down rebuilds the enums without it, so it refuses to run while commercial data exists.
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_doors_key" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum__doors_v_version_key" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_packages_door" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_service_categories_door" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_blog_posts_doors" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum__blog_posts_v_version_doors" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_projects_doors" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum__projects_v_version_doors" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_fd_files_policy_id" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_form_definitions_door" ADD VALUE 'commercial';
  ALTER TYPE "public"."enum_leads_door" ADD VALUE 'commercial';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DO $$
  BEGIN
    IF EXISTS (SELECT 1 FROM "doors" WHERE "key" = 'commercial')
      OR EXISTS (SELECT 1 FROM "_doors_v" WHERE "version_key" = 'commercial')
      OR EXISTS (SELECT 1 FROM "packages" WHERE "door" = 'commercial')
      OR EXISTS (SELECT 1 FROM "service_categories" WHERE "door" = 'commercial')
      OR EXISTS (SELECT 1 FROM "blog_posts_doors" WHERE "value" = 'commercial')
      OR EXISTS (SELECT 1 FROM "_blog_posts_v_version_doors" WHERE "value" = 'commercial')
      OR EXISTS (SELECT 1 FROM "projects_doors" WHERE "value" = 'commercial')
      OR EXISTS (SELECT 1 FROM "_projects_v_version_doors" WHERE "value" = 'commercial')
      OR EXISTS (SELECT 1 FROM "fd_files" WHERE "policy_id" = 'commercial')
      OR EXISTS (SELECT 1 FROM "form_definitions" WHERE "door" = 'commercial')
      OR EXISTS (SELECT 1 FROM "leads" WHERE "door" = 'commercial') THEN
      RAISE EXCEPTION 'five_doors down: remove or reassign data for the commercial door first';
    END IF;
  END $$;`)
  await db.execute(sql`
   ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_doors_key";
  CREATE TYPE "public"."enum_doors_key" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE "public"."enum_doors_key" USING "key"::"public"."enum_doors_key";
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE text;
  DROP TYPE "public"."enum__doors_v_version_key";
  CREATE TYPE "public"."enum__doors_v_version_key" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE "public"."enum__doors_v_version_key" USING "version_key"::"public"."enum__doors_v_version_key";
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_packages_door";
  CREATE TYPE "public"."enum_packages_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE "public"."enum_packages_door" USING "door"::"public"."enum_packages_door";
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_service_categories_door";
  CREATE TYPE "public"."enum_service_categories_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE "public"."enum_service_categories_door" USING "door"::"public"."enum_service_categories_door";
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_blog_posts_doors";
  CREATE TYPE "public"."enum_blog_posts_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_blog_posts_doors" USING "value"::"public"."enum_blog_posts_doors";
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum__blog_posts_v_version_doors";
  CREATE TYPE "public"."enum__blog_posts_v_version_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__blog_posts_v_version_doors" USING "value"::"public"."enum__blog_posts_v_version_doors";
  ALTER TABLE "projects_doors" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_projects_doors";
  CREATE TYPE "public"."enum_projects_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "projects_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_projects_doors" USING "value"::"public"."enum_projects_doors";
  ALTER TABLE "_projects_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum__projects_v_version_doors";
  CREATE TYPE "public"."enum__projects_v_version_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "_projects_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__projects_v_version_doors" USING "value"::"public"."enum__projects_v_version_doors";
  ALTER TABLE "fd_files" ALTER COLUMN "policy_id" SET DATA TYPE text;
  DROP TYPE "public"."enum_fd_files_policy_id";
  CREATE TYPE "public"."enum_fd_files_policy_id" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "fd_files" ALTER COLUMN "policy_id" SET DATA TYPE "public"."enum_fd_files_policy_id" USING "policy_id"::"public"."enum_fd_files_policy_id";
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_form_definitions_door";
  CREATE TYPE "public"."enum_form_definitions_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE "public"."enum_form_definitions_door" USING "door"::"public"."enum_form_definitions_door";
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE text;
  DROP TYPE "public"."enum_leads_door";
  CREATE TYPE "public"."enum_leads_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE "public"."enum_leads_door" USING "door"::"public"."enum_leads_door";`)
}
