import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { planBlogCategories, type PostCategoryRow } from '../lib/category-backfill'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_doors_featured_show_in" AS ENUM('tr', 'en');
  CREATE TYPE "public"."enum__doors_v_version_featured_show_in" AS ENUM('tr', 'en');
  CREATE TYPE "public"."enum_categories_scope" AS ENUM('blog', 'project', 'both');
  CREATE TYPE "public"."enum_blog_posts_template" AS ENUM('standard', 'guide');
  CREATE TYPE "public"."enum__blog_posts_v_version_template" AS ENUM('standard', 'guide');
  CREATE TYPE "public"."enum_projects_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  CREATE TYPE "public"."enum_projects_location_city" AS ENUM('tr-01', 'tr-02', 'tr-03', 'tr-04', 'tr-05', 'tr-06', 'tr-07', 'tr-08', 'tr-09', 'tr-10', 'tr-11', 'tr-12', 'tr-13', 'tr-14', 'tr-15', 'tr-16', 'tr-17', 'tr-18', 'tr-19', 'tr-20', 'tr-21', 'tr-22', 'tr-23', 'tr-24', 'tr-25', 'tr-26', 'tr-27', 'tr-28', 'tr-29', 'tr-30', 'tr-31', 'tr-32', 'tr-33', 'tr-34', 'tr-35', 'tr-36', 'tr-37', 'tr-38', 'tr-39', 'tr-40', 'tr-41', 'tr-42', 'tr-43', 'tr-44', 'tr-45', 'tr-46', 'tr-47', 'tr-48', 'tr-49', 'tr-50', 'tr-51', 'tr-52', 'tr-53', 'tr-54', 'tr-55', 'tr-56', 'tr-57', 'tr-58', 'tr-59', 'tr-60', 'tr-61', 'tr-62', 'tr-63', 'tr-64', 'tr-65', 'tr-66', 'tr-67', 'tr-68', 'tr-69', 'tr-70', 'tr-71', 'tr-72', 'tr-73', 'tr-74', 'tr-75', 'tr-76', 'tr-77', 'tr-78', 'tr-79', 'tr-80', 'tr-81');
  CREATE TYPE "public"."enum_projects_consent_basis" AS ENUM('no-personal-data', 'written-consent');
  CREATE TYPE "public"."enum_projects_template" AS ENUM('gallery-first', 'story', 'before-after');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_version_doors" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  CREATE TYPE "public"."enum__projects_v_version_location_city" AS ENUM('tr-01', 'tr-02', 'tr-03', 'tr-04', 'tr-05', 'tr-06', 'tr-07', 'tr-08', 'tr-09', 'tr-10', 'tr-11', 'tr-12', 'tr-13', 'tr-14', 'tr-15', 'tr-16', 'tr-17', 'tr-18', 'tr-19', 'tr-20', 'tr-21', 'tr-22', 'tr-23', 'tr-24', 'tr-25', 'tr-26', 'tr-27', 'tr-28', 'tr-29', 'tr-30', 'tr-31', 'tr-32', 'tr-33', 'tr-34', 'tr-35', 'tr-36', 'tr-37', 'tr-38', 'tr-39', 'tr-40', 'tr-41', 'tr-42', 'tr-43', 'tr-44', 'tr-45', 'tr-46', 'tr-47', 'tr-48', 'tr-49', 'tr-50', 'tr-51', 'tr-52', 'tr-53', 'tr-54', 'tr-55', 'tr-56', 'tr-57', 'tr-58', 'tr-59', 'tr-60', 'tr-61', 'tr-62', 'tr-63', 'tr-64', 'tr-65', 'tr-66', 'tr-67', 'tr-68', 'tr-69', 'tr-70', 'tr-71', 'tr-72', 'tr-73', 'tr-74', 'tr-75', 'tr-76', 'tr-77', 'tr-78', 'tr-79', 'tr-80', 'tr-81');
  CREATE TYPE "public"."enum__projects_v_version_consent_basis" AS ENUM('no-personal-data', 'written-consent');
  CREATE TYPE "public"."enum__projects_v_version_template" AS ENUM('gallery-first', 'story', 'before-after');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_published_locale" AS ENUM('tr', 'en');
  CREATE TYPE "public"."enum_site_settings_lobby_featured_show_in" AS ENUM('tr', 'en');
  CREATE TABLE "doors_featured_show_in" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_doors_featured_show_in",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "doors_featured" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "doors_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"blog_posts_id" integer
  );
  
  CREATE TABLE "_doors_v_version_featured_show_in" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__doors_v_version_featured_show_in",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_doors_v_version_featured" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_doors_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"blog_posts_id" integer
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"scope" "enum_categories_scope" DEFAULT 'both' NOT NULL,
  	"parent_id" integer,
  	"order" numeric DEFAULT 0,
  	"is_published" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "categories_locales" (
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "blog_posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer
  );
  
  CREATE TABLE "_blog_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer
  );
  
  CREATE TABLE "projects_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "projects_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_before_after" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"before_id" integer,
  	"after_id" integer
  );
  
  CREATE TABLE "projects_before_after_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_doors" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_projects_doors",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cover_id" integer,
  	"location_city" "enum_projects_location_city",
  	"location_district" varchar,
  	"year" numeric,
  	"consent_basis" "enum_projects_consent_basis",
  	"consent_record_ref" varchar,
  	"consent_recorded_at" timestamp(3) with time zone,
  	"template" "enum_projects_template" DEFAULT 'story',
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "projects_locales" (
  	"title" varchar,
  	"summary" varchar,
  	"body" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer
  );
  
  CREATE TABLE "_projects_gallery_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_gallery_v_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_projects_before_after_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"before_id" integer,
  	"after_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_before_after_v_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_doors" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__projects_v_version_doors",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_cover_id" integer,
  	"version_location_city" "enum__projects_v_version_location_city",
  	"version_location_district" varchar,
  	"version_year" numeric,
  	"version_consent_basis" "enum__projects_v_version_consent_basis",
  	"version_consent_record_ref" varchar,
  	"version_consent_recorded_at" timestamp(3) with time zone,
  	"version_template" "enum__projects_v_version_template" DEFAULT 'story',
  	"version_published_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__projects_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_projects_v_locales" (
  	"version_title" varchar,
  	"version_summary" varchar,
  	"version_body" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer
  );
  
  CREATE TABLE "site_settings_lobby_featured_show_in" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_site_settings_lobby_featured_show_in",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_lobby_featured" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"blog_posts_id" integer
  );
  
  ALTER TABLE "blog_posts" ADD COLUMN "template" "enum_blog_posts_template" DEFAULT 'standard';
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_template" "enum__blog_posts_v_version_template" DEFAULT 'standard';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "categories_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "doors_featured_show_in" ADD CONSTRAINT "doors_featured_show_in_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."doors_featured"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "doors_featured" ADD CONSTRAINT "doors_featured_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."doors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "doors_rels" ADD CONSTRAINT "doors_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."doors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "doors_rels" ADD CONSTRAINT "doors_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "doors_rels" ADD CONSTRAINT "doors_rels_blog_posts_fk" FOREIGN KEY ("blog_posts_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_version_featured_show_in" ADD CONSTRAINT "_doors_v_version_featured_show_in_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_doors_v_version_featured"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_version_featured" ADD CONSTRAINT "_doors_v_version_featured_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_doors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_rels" ADD CONSTRAINT "_doors_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_doors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_rels" ADD CONSTRAINT "_doors_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_rels" ADD CONSTRAINT "_doors_v_rels_blog_posts_fk" FOREIGN KEY ("blog_posts_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_locales" ADD CONSTRAINT "categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_rels" ADD CONSTRAINT "_blog_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_rels" ADD CONSTRAINT "_blog_posts_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_gallery_locales" ADD CONSTRAINT "projects_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_before_after" ADD CONSTRAINT "projects_before_after_before_id_media_id_fk" FOREIGN KEY ("before_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_before_after" ADD CONSTRAINT "projects_before_after_after_id_media_id_fk" FOREIGN KEY ("after_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_before_after" ADD CONSTRAINT "projects_before_after_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_before_after_locales" ADD CONSTRAINT "projects_before_after_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_before_after"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_doors" ADD CONSTRAINT "projects_doors_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_locales" ADD CONSTRAINT "projects_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_gallery_v" ADD CONSTRAINT "_projects_gallery_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_gallery_v" ADD CONSTRAINT "_projects_gallery_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_gallery_v_locales" ADD CONSTRAINT "_projects_gallery_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_gallery_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_before_after_v" ADD CONSTRAINT "_projects_before_after_v_before_id_media_id_fk" FOREIGN KEY ("before_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_before_after_v" ADD CONSTRAINT "_projects_before_after_v_after_id_media_id_fk" FOREIGN KEY ("after_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_before_after_v" ADD CONSTRAINT "_projects_before_after_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_before_after_v_locales" ADD CONSTRAINT "_projects_before_after_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_before_after_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_doors" ADD CONSTRAINT "_projects_v_version_doors_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_locales" ADD CONSTRAINT "_projects_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_lobby_featured_show_in" ADD CONSTRAINT "site_settings_lobby_featured_show_in_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings_lobby_featured"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_lobby_featured" ADD CONSTRAINT "site_settings_lobby_featured_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_blog_posts_fk" FOREIGN KEY ("blog_posts_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "doors_featured_show_in_order_idx" ON "doors_featured_show_in" USING btree ("order");
  CREATE INDEX "doors_featured_show_in_parent_idx" ON "doors_featured_show_in" USING btree ("parent_id");
  CREATE INDEX "doors_featured_order_idx" ON "doors_featured" USING btree ("_order");
  CREATE INDEX "doors_featured_parent_id_idx" ON "doors_featured" USING btree ("_parent_id");
  CREATE INDEX "doors_rels_order_idx" ON "doors_rels" USING btree ("order");
  CREATE INDEX "doors_rels_parent_idx" ON "doors_rels" USING btree ("parent_id");
  CREATE INDEX "doors_rels_path_idx" ON "doors_rels" USING btree ("path");
  CREATE INDEX "doors_rels_projects_id_idx" ON "doors_rels" USING btree ("projects_id");
  CREATE INDEX "doors_rels_blog_posts_id_idx" ON "doors_rels" USING btree ("blog_posts_id");
  CREATE INDEX "_doors_v_version_featured_show_in_order_idx" ON "_doors_v_version_featured_show_in" USING btree ("order");
  CREATE INDEX "_doors_v_version_featured_show_in_parent_idx" ON "_doors_v_version_featured_show_in" USING btree ("parent_id");
  CREATE INDEX "_doors_v_version_featured_order_idx" ON "_doors_v_version_featured" USING btree ("_order");
  CREATE INDEX "_doors_v_version_featured_parent_id_idx" ON "_doors_v_version_featured" USING btree ("_parent_id");
  CREATE INDEX "_doors_v_rels_order_idx" ON "_doors_v_rels" USING btree ("order");
  CREATE INDEX "_doors_v_rels_parent_idx" ON "_doors_v_rels" USING btree ("parent_id");
  CREATE INDEX "_doors_v_rels_path_idx" ON "_doors_v_rels" USING btree ("path");
  CREATE INDEX "_doors_v_rels_projects_id_idx" ON "_doors_v_rels" USING btree ("projects_id");
  CREATE INDEX "_doors_v_rels_blog_posts_id_idx" ON "_doors_v_rels" USING btree ("blog_posts_id");
  CREATE INDEX "categories_scope_idx" ON "categories" USING btree ("scope");
  CREATE INDEX "categories_parent_idx" ON "categories" USING btree ("parent_id");
  CREATE INDEX "categories_is_published_idx" ON "categories" USING btree ("is_published");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE INDEX "categories_slug_idx" ON "categories_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "categories_locales_locale_parent_id_unique" ON "categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "categories_locales_parent_id_idx" ON "categories_locales" USING btree ("_parent_id");
  CREATE INDEX "blog_posts_rels_order_idx" ON "blog_posts_rels" USING btree ("order");
  CREATE INDEX "blog_posts_rels_parent_idx" ON "blog_posts_rels" USING btree ("parent_id");
  CREATE INDEX "blog_posts_rels_path_idx" ON "blog_posts_rels" USING btree ("path");
  CREATE INDEX "blog_posts_rels_categories_id_idx" ON "blog_posts_rels" USING btree ("categories_id");
  CREATE INDEX "_blog_posts_v_rels_order_idx" ON "_blog_posts_v_rels" USING btree ("order");
  CREATE INDEX "_blog_posts_v_rels_parent_idx" ON "_blog_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_blog_posts_v_rels_path_idx" ON "_blog_posts_v_rels" USING btree ("path");
  CREATE INDEX "_blog_posts_v_rels_categories_id_idx" ON "_blog_posts_v_rels" USING btree ("categories_id");
  CREATE INDEX "projects_gallery_order_idx" ON "projects_gallery" USING btree ("_order");
  CREATE INDEX "projects_gallery_parent_id_idx" ON "projects_gallery" USING btree ("_parent_id");
  CREATE INDEX "projects_gallery_image_idx" ON "projects_gallery" USING btree ("image_id");
  CREATE UNIQUE INDEX "projects_gallery_locales_locale_parent_id_unique" ON "projects_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_gallery_locales_parent_id_idx" ON "projects_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_before_after_order_idx" ON "projects_before_after" USING btree ("_order");
  CREATE INDEX "projects_before_after_parent_id_idx" ON "projects_before_after" USING btree ("_parent_id");
  CREATE INDEX "projects_before_after_before_idx" ON "projects_before_after" USING btree ("before_id");
  CREATE INDEX "projects_before_after_after_idx" ON "projects_before_after" USING btree ("after_id");
  CREATE UNIQUE INDEX "projects_before_after_locales_locale_parent_id_unique" ON "projects_before_after_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_before_after_locales_parent_id_idx" ON "projects_before_after_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_doors_order_idx" ON "projects_doors" USING btree ("order");
  CREATE INDEX "projects_doors_parent_idx" ON "projects_doors" USING btree ("parent_id");
  CREATE INDEX "projects_cover_idx" ON "projects" USING btree ("cover_id");
  CREATE INDEX "projects_published_at_idx" ON "projects" USING btree ("published_at");
  CREATE INDEX "projects_updated_at_idx" ON "projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE INDEX "projects_slug_idx" ON "projects_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "projects_locales_locale_parent_id_unique" ON "projects_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_locales_parent_id_idx" ON "projects_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_rels_order_idx" ON "projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_categories_id_idx" ON "projects_rels" USING btree ("categories_id");
  CREATE INDEX "_projects_gallery_v_order_idx" ON "_projects_gallery_v" USING btree ("_order");
  CREATE INDEX "_projects_gallery_v_parent_id_idx" ON "_projects_gallery_v" USING btree ("_parent_id");
  CREATE INDEX "_projects_gallery_v_image_idx" ON "_projects_gallery_v" USING btree ("image_id");
  CREATE UNIQUE INDEX "_projects_gallery_v_locales_locale_parent_id_unique" ON "_projects_gallery_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_gallery_v_locales_parent_id_idx" ON "_projects_gallery_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_before_after_v_order_idx" ON "_projects_before_after_v" USING btree ("_order");
  CREATE INDEX "_projects_before_after_v_parent_id_idx" ON "_projects_before_after_v" USING btree ("_parent_id");
  CREATE INDEX "_projects_before_after_v_before_idx" ON "_projects_before_after_v" USING btree ("before_id");
  CREATE INDEX "_projects_before_after_v_after_idx" ON "_projects_before_after_v" USING btree ("after_id");
  CREATE UNIQUE INDEX "_projects_before_after_v_locales_locale_parent_id_unique" ON "_projects_before_after_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_before_after_v_locales_parent_id_idx" ON "_projects_before_after_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_doors_order_idx" ON "_projects_v_version_doors" USING btree ("order");
  CREATE INDEX "_projects_v_version_doors_parent_idx" ON "_projects_v_version_doors" USING btree ("parent_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_cover_idx" ON "_projects_v" USING btree ("version_cover_id");
  CREATE INDEX "_projects_v_version_version_published_at_idx" ON "_projects_v" USING btree ("version_published_at");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_snapshot_idx" ON "_projects_v" USING btree ("snapshot");
  CREATE INDEX "_projects_v_published_locale_idx" ON "_projects_v" USING btree ("published_locale");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_autosave_idx" ON "_projects_v" USING btree ("autosave");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_projects_v_locales_locale_parent_id_unique" ON "_projects_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_locales_parent_id_idx" ON "_projects_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_rels_order_idx" ON "_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_categories_id_idx" ON "_projects_v_rels" USING btree ("categories_id");
  CREATE INDEX "site_settings_lobby_featured_show_in_order_idx" ON "site_settings_lobby_featured_show_in" USING btree ("order");
  CREATE INDEX "site_settings_lobby_featured_show_in_parent_idx" ON "site_settings_lobby_featured_show_in" USING btree ("parent_id");
  CREATE INDEX "site_settings_lobby_featured_order_idx" ON "site_settings_lobby_featured" USING btree ("_order");
  CREATE INDEX "site_settings_lobby_featured_parent_id_idx" ON "site_settings_lobby_featured" USING btree ("_parent_id");
  CREATE INDEX "site_settings_rels_order_idx" ON "site_settings_rels" USING btree ("order");
  CREATE INDEX "site_settings_rels_parent_idx" ON "site_settings_rels" USING btree ("parent_id");
  CREATE INDEX "site_settings_rels_path_idx" ON "site_settings_rels" USING btree ("path");
  CREATE INDEX "site_settings_rels_projects_id_idx" ON "site_settings_rels" USING btree ("projects_id");
  CREATE INDEX "site_settings_rels_blog_posts_id_idx" ON "site_settings_rels" USING btree ("blog_posts_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_id");`)

  // Data step (§8.4): free-text blog categories → `categories` rows + relations.
  // The legacy column is kept for one release.
  await backfillBlogCategories(db)
}

type Db = MigrateUpArgs['db']

export async function backfillBlogCategories(db: Db): Promise<void> {
  const pairs = (await db.execute(sql`
    SELECT p.id AS "postId",
           MAX(CASE WHEN l._locale = 'tr' THEN l.category END) AS tr,
           MAX(CASE WHEN l._locale = 'en' THEN l.category END) AS en
    FROM blog_posts p JOIN blog_posts_locales l ON l._parent_id = p.id
    GROUP BY p.id ORDER BY p.id`)) as unknown as { rows: PostCategoryRow[] }
  for (const cat of planBlogCategories(pairs.rows)) {
    const inserted = (await db.execute(sql`
      INSERT INTO categories (scope, "order", is_published) VALUES ('blog', 0, true) RETURNING id`)) as unknown as { rows: { id: number }[] }
    const categoryId = inserted.rows[0]!.id
    for (const locale of ['tr', 'en'] as const) {
      await db.execute(sql`
        INSERT INTO categories_locales (name, slug, _locale, _parent_id)
        VALUES (${cat.name[locale]}, ${cat.slug[locale]}, ${locale}, ${categoryId})`)
    }
    for (const postId of cat.postIds) {
      await db.execute(sql`
        INSERT INTO blog_posts_rels ("order", parent_id, path, categories_id) VALUES (1, ${postId}, 'categories', ${categoryId})`)
      // The admin edits the latest version (drafts), so link it too.
      await db.execute(sql`
        INSERT INTO _blog_posts_v_rels ("order", parent_id, path, categories_id)
        SELECT 1, v.id, 'version.categories', ${categoryId} FROM _blog_posts_v v WHERE v.parent_id = ${postId} AND v.latest = true`)
    }
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "doors_featured_show_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "doors_featured" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "doors_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_doors_v_version_featured_show_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_doors_v_version_featured" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_doors_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "categories_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog_posts_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_before_after" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_before_after_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_doors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_gallery_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_gallery_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_before_after_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_before_after_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_doors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_lobby_featured_show_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_lobby_featured" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "doors_featured_show_in" CASCADE;
  DROP TABLE "doors_featured" CASCADE;
  DROP TABLE "doors_rels" CASCADE;
  DROP TABLE "_doors_v_version_featured_show_in" CASCADE;
  DROP TABLE "_doors_v_version_featured" CASCADE;
  DROP TABLE "_doors_v_rels" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "categories_locales" CASCADE;
  DROP TABLE "blog_posts_rels" CASCADE;
  DROP TABLE "_blog_posts_v_rels" CASCADE;
  DROP TABLE "projects_gallery" CASCADE;
  DROP TABLE "projects_gallery_locales" CASCADE;
  DROP TABLE "projects_before_after" CASCADE;
  DROP TABLE "projects_before_after_locales" CASCADE;
  DROP TABLE "projects_doors" CASCADE;
  DROP TABLE "projects" CASCADE;
  DROP TABLE "projects_locales" CASCADE;
  DROP TABLE "projects_rels" CASCADE;
  DROP TABLE "_projects_gallery_v" CASCADE;
  DROP TABLE "_projects_gallery_v_locales" CASCADE;
  DROP TABLE "_projects_before_after_v" CASCADE;
  DROP TABLE "_projects_before_after_v_locales" CASCADE;
  DROP TABLE "_projects_v_version_doors" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "_projects_v_locales" CASCADE;
  DROP TABLE "_projects_v_rels" CASCADE;
  DROP TABLE "site_settings_lobby_featured_show_in" CASCADE;
  DROP TABLE "site_settings_lobby_featured" CASCADE;
  DROP TABLE "site_settings_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_categories_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_projects_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_categories_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_projects_id_idx";
  ALTER TABLE "blog_posts" DROP COLUMN "template";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_template";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "categories_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "projects_id";
  DROP TYPE "public"."enum_doors_featured_show_in";
  DROP TYPE "public"."enum__doors_v_version_featured_show_in";
  DROP TYPE "public"."enum_categories_scope";
  DROP TYPE "public"."enum_blog_posts_template";
  DROP TYPE "public"."enum__blog_posts_v_version_template";
  DROP TYPE "public"."enum_projects_doors";
  DROP TYPE "public"."enum_projects_location_city";
  DROP TYPE "public"."enum_projects_consent_basis";
  DROP TYPE "public"."enum_projects_template";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_version_doors";
  DROP TYPE "public"."enum__projects_v_version_location_city";
  DROP TYPE "public"."enum__projects_v_version_consent_basis";
  DROP TYPE "public"."enum__projects_v_version_template";
  DROP TYPE "public"."enum__projects_v_version_status";
  DROP TYPE "public"."enum__projects_v_published_locale";
  DROP TYPE "public"."enum_site_settings_lobby_featured_show_in";`)
}
