import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Z2 — content model (ADR-0021). Generated with `payload migrate:create`, then edited by hand:
 *  - Doors 5 → 3: every door enum is turned into text, rows are mapped (homeowners/projects →
 *    building, engineering → commercial; duplicates in hasMany door lists removed), then the
 *    enum is recreated with the three values. Same transaction, so a failure changes nothing.
 *  - New collections `legal-pages` and `cases`, door `scope`, site-settings company fields,
 *    slogan placements and content flags. NOT NULL columns are backfilled before the constraint.
 * Down is lossy for doors (`building` → `homeowners`) and drops the new tables; it refuses to run
 * while a lawyer-approved legal page exists. After down, the old app needs the old seed.
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  -- Fail fast instead of queueing every query behind a long-held lock (dba review); retry the deploy.
  SET LOCAL lock_timeout = '5s';
   CREATE TYPE "public"."enum_cases_kind" AS ENUM('illustrative', 'real');
  CREATE TYPE "public"."enum_cases_door" AS ENUM('mechanical', 'building', 'commercial');
  CREATE TYPE "public"."enum__cases_v_version_kind" AS ENUM('illustrative', 'real');
  CREATE TYPE "public"."enum__cases_v_version_door" AS ENUM('mechanical', 'building', 'commercial');
  CREATE TYPE "public"."enum_legal_pages_slug" AS ENUM('hakkimizda', 'iletisim', 'hizmet-ve-odeme-sureci', 'mesafeli-hizmet-sozlesmesi', 'on-bilgilendirme-formu', 'iptal-iade-cayma', 'kvkk', 'gizlilik', 'cerez-politikasi');
  CREATE TYPE "public"."enum_legal_pages_kind" AS ENUM('corporate', 'legal');
  CREATE TYPE "public"."enum_legal_pages_review_status" AS ENUM('draft', 'lawyer-approved');
  CREATE TYPE "public"."enum__legal_pages_v_version_slug" AS ENUM('hakkimizda', 'iletisim', 'hizmet-ve-odeme-sureci', 'mesafeli-hizmet-sozlesmesi', 'on-bilgilendirme-formu', 'iptal-iade-cayma', 'kvkk', 'gizlilik', 'cerez-politikasi');
  CREATE TYPE "public"."enum__legal_pages_v_version_kind" AS ENUM('corporate', 'legal');
  CREATE TYPE "public"."enum__legal_pages_v_version_review_status" AS ENUM('draft', 'lawyer-approved');
  CREATE TYPE "public"."enum_site_settings_slogan_placements" AS ENUM('hero', 'footer', 'social', 'about');
  CREATE TABLE "doors_scope" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL
  );
  
  CREATE TABLE "_doors_v_version_scope" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"is_published" boolean DEFAULT false,
  	"kind" "enum_cases_kind" DEFAULT 'illustrative' NOT NULL,
  	"door" "enum_cases_door" NOT NULL,
  	"permission_confirmed" boolean DEFAULT false,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cases_locales" (
  	"title" varchar NOT NULL,
  	"problem" varchar NOT NULL,
  	"application" varchar NOT NULL,
  	"result" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_cases_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar NOT NULL,
  	"version_order" numeric DEFAULT 0,
  	"version_is_published" boolean DEFAULT false,
  	"version_kind" "enum__cases_v_version_kind" DEFAULT 'illustrative' NOT NULL,
  	"version_door" "enum__cases_v_version_door" NOT NULL,
  	"version_permission_confirmed" boolean DEFAULT false,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_cases_v_locales" (
  	"version_title" varchar NOT NULL,
  	"version_problem" varchar NOT NULL,
  	"version_application" varchar NOT NULL,
  	"version_result" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "legal_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" "enum_legal_pages_slug" NOT NULL,
  	"kind" "enum_legal_pages_kind" NOT NULL,
  	"order" numeric DEFAULT 0,
  	"version" varchar DEFAULT '0.1' NOT NULL,
  	"effective_date" timestamp(3) with time zone,
  	"review_status" "enum_legal_pages_review_status" DEFAULT 'draft' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "legal_pages_locales" (
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_legal_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" "enum__legal_pages_v_version_slug" NOT NULL,
  	"version_kind" "enum__legal_pages_v_version_kind" NOT NULL,
  	"version_order" numeric DEFAULT 0,
  	"version_version" varchar DEFAULT '0.1' NOT NULL,
  	"version_effective_date" timestamp(3) with time zone,
  	"version_review_status" "enum__legal_pages_v_version_review_status" DEFAULT 'draft' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_legal_pages_v_locales" (
  	"version_title" varchar NOT NULL,
  	"version_body" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_settings_slogan_placements" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_site_settings_slogan_placements",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE text;
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE text;
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE text;
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE text;
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "projects_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "_projects_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "fd_files" ALTER COLUMN "policy_id" SET DATA TYPE text;
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE text;
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE text;
  -- Z2 (ADR-0021): retired door ids → the three service doors, before the enums shrink.
  -- doors.key is unique: Ev & Konut becomes "building"; the İnşaat and Stüdyo rows are removed
  -- (their copy was merged into the new doors; the seed rewrites door content, version history stays).
  -- Keep one row per new door even if a database lacks Ev & Konut (or Ticari): rename the best
  -- candidate first, then remove the rest (production deploys do not run the seed).
  UPDATE "doors" SET "key" = 'building', "slug" = 'yapi-akustigi' WHERE "id" = (SELECT "id" FROM "doors" WHERE "key" IN ('homeowners', 'projects') ORDER BY ("key" = 'homeowners') DESC LIMIT 1);
  UPDATE "doors" SET "key" = 'commercial', "slug" = 'ticari-ozel-mekan' WHERE "key" = 'engineering' AND NOT EXISTS (SELECT 1 FROM "doors" WHERE "key" = 'commercial');
  DELETE FROM "doors" WHERE "key" IN ('homeowners', 'projects', 'engineering');
  -- A raw delete skips Payload's version clean-up: drop the now parentless version rows
  -- (their locales and arrays cascade) so they do not linger invisible and unpruned.
  DELETE FROM "_doors_v" WHERE "parent_id" IS NULL;
  UPDATE "doors" SET "slug" = 'ticari-ozel-mekan' WHERE "key" = 'commercial' AND "slug" = 'ticari-mekanlar';
  UPDATE "_doors_v" SET "version_key" = CASE "version_key" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "version_key" END WHERE "version_key" IN ('homeowners', 'projects', 'engineering');
  -- Restoring an old version must not bring back a retired slug.
  UPDATE "_doors_v" SET "version_slug" = CASE "version_key" WHEN 'building' THEN 'yapi-akustigi' WHEN 'commercial' THEN 'ticari-ozel-mekan' ELSE "version_slug" END WHERE "version_slug" IN ('ev-konut', 'insaat-projeler', 'studyo-sinema', 'ticari-mekanlar');
  UPDATE "packages" SET "door" = CASE "door" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "door" END WHERE "door" IN ('homeowners', 'projects', 'engineering');
  UPDATE "service_categories" SET "door" = CASE "door" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "door" END WHERE "door" IN ('homeowners', 'projects', 'engineering');
  UPDATE "blog_posts_doors" SET "value" = CASE "value" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "value" END WHERE "value" IN ('homeowners', 'projects', 'engineering');
  DELETE FROM "blog_posts_doors" a USING "blog_posts_doors" b WHERE a."parent_id" = b."parent_id" AND a."value" = b."value" AND a."id" > b."id";
  UPDATE "_blog_posts_v_version_doors" SET "value" = CASE "value" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "value" END WHERE "value" IN ('homeowners', 'projects', 'engineering');
  DELETE FROM "_blog_posts_v_version_doors" a USING "_blog_posts_v_version_doors" b WHERE a."parent_id" = b."parent_id" AND a."value" = b."value" AND a."id" > b."id";
  UPDATE "projects_doors" SET "value" = CASE "value" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "value" END WHERE "value" IN ('homeowners', 'projects', 'engineering');
  DELETE FROM "projects_doors" a USING "projects_doors" b WHERE a."parent_id" = b."parent_id" AND a."value" = b."value" AND a."id" > b."id";
  UPDATE "_projects_v_version_doors" SET "value" = CASE "value" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "value" END WHERE "value" IN ('homeowners', 'projects', 'engineering');
  DELETE FROM "_projects_v_version_doors" a USING "_projects_v_version_doors" b WHERE a."parent_id" = b."parent_id" AND a."value" = b."value" AND a."id" > b."id";
  UPDATE "fd_files" SET "policy_id" = CASE "policy_id" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "policy_id" END WHERE "policy_id" IN ('homeowners', 'projects', 'engineering');
  UPDATE "form_definitions" SET "door" = CASE "door" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "door" END WHERE "door" IN ('homeowners', 'projects', 'engineering');
  -- KVKK accountability: one audit row per remapped lead (no personal data; the old door is kept
  -- in the action name for analytics), written before the lead rows change.
  INSERT INTO "audit_logs" ("occurred_at", "actor_id", "action", "entity_type", "entity_id") SELECT now(), NULL, 'migration:z2-door-map:' || "door" || '-to-' || CASE "door" WHEN 'engineering' THEN 'commercial' ELSE 'building' END, 'leads', "id"::text FROM "leads" WHERE "door" IN ('homeowners', 'projects', 'engineering');
  UPDATE "leads" SET "door" = CASE "door" WHEN 'homeowners' THEN 'building' WHEN 'projects' THEN 'building' WHEN 'engineering' THEN 'commercial' ELSE "door" END WHERE "door" IN ('homeowners', 'projects', 'engineering');
  DROP TYPE "public"."enum_doors_key";
  CREATE TYPE "public"."enum_doors_key" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE "public"."enum_doors_key" USING "key"::"public"."enum_doors_key";
  DROP TYPE "public"."enum__doors_v_version_key";
  CREATE TYPE "public"."enum__doors_v_version_key" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE "public"."enum__doors_v_version_key" USING "version_key"::"public"."enum__doors_v_version_key";
  DROP TYPE "public"."enum_packages_door";
  CREATE TYPE "public"."enum_packages_door" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE "public"."enum_packages_door" USING "door"::"public"."enum_packages_door";
  DROP TYPE "public"."enum_service_categories_door";
  CREATE TYPE "public"."enum_service_categories_door" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE "public"."enum_service_categories_door" USING "door"::"public"."enum_service_categories_door";
  DROP TYPE "public"."enum_blog_posts_doors";
  CREATE TYPE "public"."enum_blog_posts_doors" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_blog_posts_doors" USING "value"::"public"."enum_blog_posts_doors";
  DROP TYPE "public"."enum__blog_posts_v_version_doors";
  CREATE TYPE "public"."enum__blog_posts_v_version_doors" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__blog_posts_v_version_doors" USING "value"::"public"."enum__blog_posts_v_version_doors";
  DROP TYPE "public"."enum_projects_doors";
  CREATE TYPE "public"."enum_projects_doors" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "projects_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_projects_doors" USING "value"::"public"."enum_projects_doors";
  DROP TYPE "public"."enum__projects_v_version_doors";
  CREATE TYPE "public"."enum__projects_v_version_doors" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "_projects_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__projects_v_version_doors" USING "value"::"public"."enum__projects_v_version_doors";
  DROP TYPE "public"."enum_fd_files_policy_id";
  CREATE TYPE "public"."enum_fd_files_policy_id" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "fd_files" ALTER COLUMN "policy_id" SET DATA TYPE "public"."enum_fd_files_policy_id" USING "policy_id"::"public"."enum_fd_files_policy_id";
  DROP TYPE "public"."enum_form_definitions_door";
  CREATE TYPE "public"."enum_form_definitions_door" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE "public"."enum_form_definitions_door" USING "door"::"public"."enum_form_definitions_door";
  DROP TYPE "public"."enum_leads_door";
  CREATE TYPE "public"."enum_leads_door" AS ENUM('mechanical', 'building', 'commercial');
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE "public"."enum_leads_door" USING "door"::"public"."enum_leads_door";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "cases_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "legal_pages_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "tax_office" varchar;
  UPDATE "site_settings" SET "tax_office" = 'Karacabey' WHERE "tax_office" IS NULL;
  ALTER TABLE "site_settings" ALTER COLUMN "tax_office" SET NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "tax_number" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "domain" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "flags_payment_badges" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "flags_installments" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "flags_accredited_partner_enabled" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "flags_accredited_partner_name" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "flags_accredited_partner_accreditation_number" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "flags_accredited_partner_verified_at" timestamp(3) with time zone;
  ALTER TABLE "site_settings" ADD COLUMN "flags_accredited_partner_url" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "activity" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "activity_short" varchar;
  UPDATE "site_settings_locales" SET
    "activity" = CASE WHEN "_locale" = 'en' THEN 'Mechanical and Building Acoustics | Sound and Vibration Isolation Design and Installation' ELSE 'Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama' END,
    "activity_short" = CASE WHEN "_locale" = 'en' THEN 'Mechanical and Building Acoustics Systems' ELSE 'Mekanik ve Yapı Akustiği Sistemleri' END
  WHERE "activity" IS NULL;
  ALTER TABLE "site_settings_locales" ALTER COLUMN "activity" SET NOT NULL;
  ALTER TABLE "site_settings_locales" ALTER COLUMN "activity_short" SET NOT NULL;
  ALTER TABLE "site_settings_locales" ADD COLUMN "flags_accredited_partner_scope" varchar;
  ALTER TABLE "doors_scope" ADD CONSTRAINT "doors_scope_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."doors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_version_scope" ADD CONSTRAINT "_doors_v_version_scope_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_doors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cases" ADD CONSTRAINT "cases_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cases_locales" ADD CONSTRAINT "cases_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cases_v" ADD CONSTRAINT "_cases_v_parent_id_cases_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cases_v" ADD CONSTRAINT "_cases_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cases_v_locales" ADD CONSTRAINT "_cases_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_pages_locales" ADD CONSTRAINT "legal_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_legal_pages_v" ADD CONSTRAINT "_legal_pages_v_parent_id_legal_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_legal_pages_v_locales" ADD CONSTRAINT "_legal_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_legal_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_slogan_placements" ADD CONSTRAINT "site_settings_slogan_placements_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "doors_scope_order_idx" ON "doors_scope" USING btree ("_order");
  CREATE INDEX "doors_scope_parent_id_idx" ON "doors_scope" USING btree ("_parent_id");
  CREATE INDEX "doors_scope_locale_idx" ON "doors_scope" USING btree ("_locale");
  CREATE INDEX "_doors_v_version_scope_order_idx" ON "_doors_v_version_scope" USING btree ("_order");
  CREATE INDEX "_doors_v_version_scope_parent_id_idx" ON "_doors_v_version_scope" USING btree ("_parent_id");
  CREATE INDEX "_doors_v_version_scope_locale_idx" ON "_doors_v_version_scope" USING btree ("_locale");
  CREATE UNIQUE INDEX "cases_slug_idx" ON "cases" USING btree ("slug");
  CREATE INDEX "cases_is_published_idx" ON "cases" USING btree ("is_published");
  CREATE INDEX "cases_image_idx" ON "cases" USING btree ("image_id");
  CREATE INDEX "cases_updated_at_idx" ON "cases" USING btree ("updated_at");
  CREATE INDEX "cases_created_at_idx" ON "cases" USING btree ("created_at");
  CREATE UNIQUE INDEX "cases_locales_locale_parent_id_unique" ON "cases_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cases_locales_parent_id_idx" ON "cases_locales" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_parent_idx" ON "_cases_v" USING btree ("parent_id");
  CREATE INDEX "_cases_v_version_version_slug_idx" ON "_cases_v" USING btree ("version_slug");
  CREATE INDEX "_cases_v_version_version_is_published_idx" ON "_cases_v" USING btree ("version_is_published");
  CREATE INDEX "_cases_v_version_version_image_idx" ON "_cases_v" USING btree ("version_image_id");
  CREATE INDEX "_cases_v_version_version_updated_at_idx" ON "_cases_v" USING btree ("version_updated_at");
  CREATE INDEX "_cases_v_version_version_created_at_idx" ON "_cases_v" USING btree ("version_created_at");
  CREATE INDEX "_cases_v_created_at_idx" ON "_cases_v" USING btree ("created_at");
  CREATE INDEX "_cases_v_updated_at_idx" ON "_cases_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_cases_v_locales_locale_parent_id_unique" ON "_cases_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_cases_v_locales_parent_id_idx" ON "_cases_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "legal_pages_slug_idx" ON "legal_pages" USING btree ("slug");
  CREATE INDEX "legal_pages_updated_at_idx" ON "legal_pages" USING btree ("updated_at");
  CREATE INDEX "legal_pages_created_at_idx" ON "legal_pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "legal_pages_locales_locale_parent_id_unique" ON "legal_pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "legal_pages_locales_parent_id_idx" ON "legal_pages_locales" USING btree ("_parent_id");
  CREATE INDEX "_legal_pages_v_parent_idx" ON "_legal_pages_v" USING btree ("parent_id");
  CREATE INDEX "_legal_pages_v_version_version_slug_idx" ON "_legal_pages_v" USING btree ("version_slug");
  CREATE INDEX "_legal_pages_v_version_version_updated_at_idx" ON "_legal_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_legal_pages_v_version_version_created_at_idx" ON "_legal_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_legal_pages_v_created_at_idx" ON "_legal_pages_v" USING btree ("created_at");
  CREATE INDEX "_legal_pages_v_updated_at_idx" ON "_legal_pages_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_legal_pages_v_locales_locale_parent_id_unique" ON "_legal_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_legal_pages_v_locales_parent_id_idx" ON "_legal_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_slogan_placements_order_idx" ON "site_settings_slogan_placements" USING btree ("order");
  CREATE INDEX "site_settings_slogan_placements_parent_idx" ON "site_settings_slogan_placements" USING btree ("parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cases_fk" FOREIGN KEY ("cases_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_pages_fk" FOREIGN KEY ("legal_pages_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_cases_id_idx" ON "payload_locked_documents_rels" USING btree ("cases_id");
  CREATE INDEX "payload_locked_documents_rels_legal_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_pages_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  -- Legal texts are contract evidence: refuse to drop approved ones (dba review). Back them up
  -- first (pg_dump -t 'legal_pages*' -t '_legal_pages_v*' -t 'cases*'), then remove or demote them.
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM "legal_pages" WHERE "review_status" = 'lawyer-approved') THEN
      RAISE EXCEPTION 'Z2 down: lawyer-approved legal pages exist; back up legal_pages before rolling back';
    END IF;
  END $$;
  SET LOCAL lock_timeout = '5s';
   ALTER TABLE "doors_scope" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_doors_v_version_scope" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cases_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cases_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cases_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "legal_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "legal_pages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_legal_pages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_legal_pages_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_slogan_placements" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "doors_scope" CASCADE;
  DROP TABLE "_doors_v_version_scope" CASCADE;
  DROP TABLE "cases" CASCADE;
  DROP TABLE "cases_locales" CASCADE;
  DROP TABLE "_cases_v" CASCADE;
  DROP TABLE "_cases_v_locales" CASCADE;
  DROP TABLE "legal_pages" CASCADE;
  DROP TABLE "legal_pages_locales" CASCADE;
  DROP TABLE "_legal_pages_v" CASCADE;
  DROP TABLE "_legal_pages_v_locales" CASCADE;
  DROP TABLE "site_settings_slogan_placements" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_cases_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_legal_pages_fk";
  
  ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE text;
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE text;
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE text;
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE text;
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "projects_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "_projects_v_version_doors" ALTER COLUMN "value" SET DATA TYPE text;
  ALTER TABLE "fd_files" ALTER COLUMN "policy_id" SET DATA TYPE text;
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE text;
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE text;
  -- Reverse of the Z2 door map (lossy: "building" → "homeowners"; the removed İnşaat and Stüdyo
  -- door rows are not recreated, run the old seed for them).
  UPDATE "doors" SET "key" = 'homeowners', "slug" = 'ev-konut' WHERE "key" = 'building';
  UPDATE "doors" SET "slug" = 'ticari-mekanlar' WHERE "key" = 'commercial' AND "slug" = 'ticari-ozel-mekan';
  UPDATE "_doors_v" SET "version_key" = CASE "version_key" WHEN 'building' THEN 'homeowners' ELSE "version_key" END WHERE "version_key" IN ('building');
  UPDATE "packages" SET "door" = CASE "door" WHEN 'building' THEN 'homeowners' ELSE "door" END WHERE "door" IN ('building');
  UPDATE "service_categories" SET "door" = CASE "door" WHEN 'building' THEN 'homeowners' ELSE "door" END WHERE "door" IN ('building');
  UPDATE "blog_posts_doors" SET "value" = CASE "value" WHEN 'building' THEN 'homeowners' ELSE "value" END WHERE "value" IN ('building');
  UPDATE "_blog_posts_v_version_doors" SET "value" = CASE "value" WHEN 'building' THEN 'homeowners' ELSE "value" END WHERE "value" IN ('building');
  UPDATE "projects_doors" SET "value" = CASE "value" WHEN 'building' THEN 'homeowners' ELSE "value" END WHERE "value" IN ('building');
  UPDATE "_projects_v_version_doors" SET "value" = CASE "value" WHEN 'building' THEN 'homeowners' ELSE "value" END WHERE "value" IN ('building');
  UPDATE "fd_files" SET "policy_id" = CASE "policy_id" WHEN 'building' THEN 'homeowners' ELSE "policy_id" END WHERE "policy_id" IN ('building');
  UPDATE "form_definitions" SET "door" = CASE "door" WHEN 'building' THEN 'homeowners' ELSE "door" END WHERE "door" IN ('building');
  UPDATE "leads" SET "door" = CASE "door" WHEN 'building' THEN 'homeowners' ELSE "door" END WHERE "door" IN ('building');
  DROP TYPE "public"."enum_doors_key";
  CREATE TYPE "public"."enum_doors_key" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "doors" ALTER COLUMN "key" SET DATA TYPE "public"."enum_doors_key" USING "key"::"public"."enum_doors_key";
  DROP TYPE "public"."enum__doors_v_version_key";
  CREATE TYPE "public"."enum__doors_v_version_key" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "_doors_v" ALTER COLUMN "version_key" SET DATA TYPE "public"."enum__doors_v_version_key" USING "version_key"::"public"."enum__doors_v_version_key";
  DROP TYPE "public"."enum_packages_door";
  CREATE TYPE "public"."enum_packages_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "packages" ALTER COLUMN "door" SET DATA TYPE "public"."enum_packages_door" USING "door"::"public"."enum_packages_door";
  DROP TYPE "public"."enum_service_categories_door";
  CREATE TYPE "public"."enum_service_categories_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "service_categories" ALTER COLUMN "door" SET DATA TYPE "public"."enum_service_categories_door" USING "door"::"public"."enum_service_categories_door";
  DROP TYPE "public"."enum_blog_posts_doors";
  CREATE TYPE "public"."enum_blog_posts_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "blog_posts_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_blog_posts_doors" USING "value"::"public"."enum_blog_posts_doors";
  DROP TYPE "public"."enum__blog_posts_v_version_doors";
  CREATE TYPE "public"."enum__blog_posts_v_version_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "_blog_posts_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__blog_posts_v_version_doors" USING "value"::"public"."enum__blog_posts_v_version_doors";
  DROP TYPE "public"."enum_projects_doors";
  CREATE TYPE "public"."enum_projects_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "projects_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum_projects_doors" USING "value"::"public"."enum_projects_doors";
  DROP TYPE "public"."enum__projects_v_version_doors";
  CREATE TYPE "public"."enum__projects_v_version_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "_projects_v_version_doors" ALTER COLUMN "value" SET DATA TYPE "public"."enum__projects_v_version_doors" USING "value"::"public"."enum__projects_v_version_doors";
  DROP TYPE "public"."enum_fd_files_policy_id";
  CREATE TYPE "public"."enum_fd_files_policy_id" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "fd_files" ALTER COLUMN "policy_id" SET DATA TYPE "public"."enum_fd_files_policy_id" USING "policy_id"::"public"."enum_fd_files_policy_id";
  DROP TYPE "public"."enum_form_definitions_door";
  CREATE TYPE "public"."enum_form_definitions_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "form_definitions" ALTER COLUMN "door" SET DATA TYPE "public"."enum_form_definitions_door" USING "door"::"public"."enum_form_definitions_door";
  DROP TYPE "public"."enum_leads_door";
  CREATE TYPE "public"."enum_leads_door" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering', 'commercial');
  ALTER TABLE "leads" ALTER COLUMN "door" SET DATA TYPE "public"."enum_leads_door" USING "door"::"public"."enum_leads_door";
  DROP INDEX "payload_locked_documents_rels_cases_id_idx";
  DROP INDEX "payload_locked_documents_rels_legal_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "cases_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "legal_pages_id";
  ALTER TABLE "site_settings" DROP COLUMN "tax_office";
  ALTER TABLE "site_settings" DROP COLUMN "tax_number";
  ALTER TABLE "site_settings" DROP COLUMN "domain";
  ALTER TABLE "site_settings" DROP COLUMN "flags_payment_badges";
  ALTER TABLE "site_settings" DROP COLUMN "flags_installments";
  ALTER TABLE "site_settings" DROP COLUMN "flags_accredited_partner_enabled";
  ALTER TABLE "site_settings" DROP COLUMN "flags_accredited_partner_name";
  ALTER TABLE "site_settings" DROP COLUMN "flags_accredited_partner_accreditation_number";
  ALTER TABLE "site_settings" DROP COLUMN "flags_accredited_partner_verified_at";
  ALTER TABLE "site_settings" DROP COLUMN "flags_accredited_partner_url";
  ALTER TABLE "site_settings_locales" DROP COLUMN "activity";
  ALTER TABLE "site_settings_locales" DROP COLUMN "activity_short";
  ALTER TABLE "site_settings_locales" DROP COLUMN "flags_accredited_partner_scope";
  DROP TYPE "public"."enum_cases_kind";
  DROP TYPE "public"."enum_cases_door";
  DROP TYPE "public"."enum__cases_v_version_kind";
  DROP TYPE "public"."enum__cases_v_version_door";
  DROP TYPE "public"."enum_legal_pages_slug";
  DROP TYPE "public"."enum_legal_pages_kind";
  DROP TYPE "public"."enum_legal_pages_review_status";
  DROP TYPE "public"."enum__legal_pages_v_version_slug";
  DROP TYPE "public"."enum__legal_pages_v_version_kind";
  DROP TYPE "public"."enum__legal_pages_v_version_review_status";
  DROP TYPE "public"."enum_site_settings_slogan_placements";`)
}
