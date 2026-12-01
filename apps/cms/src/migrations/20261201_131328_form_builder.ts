import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { formDefinitionSchema } from '@revion/schemas'
import { saveBuilderDoc } from '../forms/persist'
import { fromFormDefinition, stripBlogSlugs } from '../forms/to-form-definition'
import { sameJson } from '../lib/stable-json'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_fd_text_variant" AS ENUM('text', 'textarea');
  CREATE TYPE "public"."enum_fd_contact_variant" AS ENUM('email', 'tel');
  CREATE TYPE "public"."enum_fd_files_policy_id" AS ENUM('homeowners', 'mechanical', 'projects', 'engineering');
  CREATE TABLE "fd_choice_opts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"icon" varchar
  );
  
  CREATE TABLE "fd_choice_opts_locales" (
  	"label" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_choice" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"required" boolean DEFAULT false,
  	"pii" boolean DEFAULT false,
  	"guide_enabled" boolean,
  	"guide_blog_id" integer,
  	"multiple" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "fd_choice_locales" (
  	"label" varchar NOT NULL,
  	"help" varchar,
  	"guide_title" varchar,
  	"guide_body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"required" boolean DEFAULT false,
  	"pii" boolean DEFAULT true,
  	"guide_enabled" boolean,
  	"guide_blog_id" integer,
  	"variant" "enum_fd_text_variant" DEFAULT 'text',
  	"max_length" numeric DEFAULT 500,
  	"block_name" varchar
  );
  
  CREATE TABLE "fd_text_locales" (
  	"label" varchar NOT NULL,
  	"help" varchar,
  	"guide_title" varchar,
  	"guide_body" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_number" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"required" boolean DEFAULT false,
  	"pii" boolean DEFAULT false,
  	"guide_enabled" boolean,
  	"guide_blog_id" integer,
  	"min" numeric DEFAULT 0,
  	"max" numeric DEFAULT 1000000,
  	"unit" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "fd_number_locales" (
  	"label" varchar NOT NULL,
  	"help" varchar,
  	"guide_title" varchar,
  	"guide_body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"required" boolean DEFAULT false,
  	"pii" boolean DEFAULT true,
  	"guide_enabled" boolean,
  	"guide_blog_id" integer,
  	"variant" "enum_fd_contact_variant" DEFAULT 'email',
  	"block_name" varchar
  );
  
  CREATE TABLE "fd_contact_locales" (
  	"label" varchar NOT NULL,
  	"help" varchar,
  	"guide_title" varchar,
  	"guide_body" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_files" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"required" boolean DEFAULT false,
  	"pii" boolean DEFAULT false,
  	"guide_enabled" boolean,
  	"guide_blog_id" integer,
  	"policy_id" "enum_fd_files_policy_id" NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "fd_files_locales" (
  	"label" varchar NOT NULL,
  	"help" varchar,
  	"guide_title" varchar,
  	"guide_body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_consent" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"required" boolean DEFAULT false,
  	"pii" boolean DEFAULT false,
  	"guide_enabled" boolean,
  	"guide_blog_id" integer,
  	"document_href" varchar DEFAULT '/kvkk' NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "fd_consent_locales" (
  	"label" varchar NOT NULL,
  	"help" varchar,
  	"guide_title" varchar,
  	"guide_body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "fd_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL
  );
  
  CREATE TABLE "fd_steps_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  ALTER TABLE "form_definitions" ALTER COLUMN "is_active" SET DEFAULT false;
  ALTER TABLE "form_definitions" ALTER COLUMN "definition" DROP NOT NULL;
  ALTER TABLE "form_definitions" ADD COLUMN "locked_at" timestamp(3) with time zone;
  ALTER TABLE "form_definitions" ADD COLUMN "definition_hash" varchar;
  ALTER TABLE "form_definitions" ADD COLUMN "compile_errors" jsonb;
  ALTER TABLE "fd_choice_opts" ADD CONSTRAINT "fd_choice_opts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_choice"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_choice_opts_locales" ADD CONSTRAINT "fd_choice_opts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_choice_opts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_choice" ADD CONSTRAINT "fd_choice_guide_blog_id_blog_posts_id_fk" FOREIGN KEY ("guide_blog_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fd_choice" ADD CONSTRAINT "fd_choice_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_choice_locales" ADD CONSTRAINT "fd_choice_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_choice"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_text" ADD CONSTRAINT "fd_text_guide_blog_id_blog_posts_id_fk" FOREIGN KEY ("guide_blog_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fd_text" ADD CONSTRAINT "fd_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_text_locales" ADD CONSTRAINT "fd_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_number" ADD CONSTRAINT "fd_number_guide_blog_id_blog_posts_id_fk" FOREIGN KEY ("guide_blog_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fd_number" ADD CONSTRAINT "fd_number_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_number_locales" ADD CONSTRAINT "fd_number_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_number"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_contact" ADD CONSTRAINT "fd_contact_guide_blog_id_blog_posts_id_fk" FOREIGN KEY ("guide_blog_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fd_contact" ADD CONSTRAINT "fd_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_contact_locales" ADD CONSTRAINT "fd_contact_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_files" ADD CONSTRAINT "fd_files_guide_blog_id_blog_posts_id_fk" FOREIGN KEY ("guide_blog_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fd_files" ADD CONSTRAINT "fd_files_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_files_locales" ADD CONSTRAINT "fd_files_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_consent" ADD CONSTRAINT "fd_consent_guide_blog_id_blog_posts_id_fk" FOREIGN KEY ("guide_blog_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fd_consent" ADD CONSTRAINT "fd_consent_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_consent_locales" ADD CONSTRAINT "fd_consent_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_consent"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_steps" ADD CONSTRAINT "fd_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fd_steps_locales" ADD CONSTRAINT "fd_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fd_steps"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "fd_choice_opts_order_idx" ON "fd_choice_opts" USING btree ("_order");
  CREATE INDEX "fd_choice_opts_parent_id_idx" ON "fd_choice_opts" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "fd_choice_opts_locales_locale_parent_id_unique" ON "fd_choice_opts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_choice_opts_locales_parent_id_idx" ON "fd_choice_opts_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_choice_order_idx" ON "fd_choice" USING btree ("_order");
  CREATE INDEX "fd_choice_parent_id_idx" ON "fd_choice" USING btree ("_parent_id");
  CREATE INDEX "fd_choice_path_idx" ON "fd_choice" USING btree ("_path");
  CREATE INDEX "fd_choice_guide_guide_blog_idx" ON "fd_choice" USING btree ("guide_blog_id");
  CREATE UNIQUE INDEX "fd_choice_locales_locale_parent_id_unique" ON "fd_choice_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_choice_locales_parent_id_idx" ON "fd_choice_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_text_order_idx" ON "fd_text" USING btree ("_order");
  CREATE INDEX "fd_text_parent_id_idx" ON "fd_text" USING btree ("_parent_id");
  CREATE INDEX "fd_text_path_idx" ON "fd_text" USING btree ("_path");
  CREATE INDEX "fd_text_guide_guide_blog_idx" ON "fd_text" USING btree ("guide_blog_id");
  CREATE UNIQUE INDEX "fd_text_locales_locale_parent_id_unique" ON "fd_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_text_locales_parent_id_idx" ON "fd_text_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_number_order_idx" ON "fd_number" USING btree ("_order");
  CREATE INDEX "fd_number_parent_id_idx" ON "fd_number" USING btree ("_parent_id");
  CREATE INDEX "fd_number_path_idx" ON "fd_number" USING btree ("_path");
  CREATE INDEX "fd_number_guide_guide_blog_idx" ON "fd_number" USING btree ("guide_blog_id");
  CREATE UNIQUE INDEX "fd_number_locales_locale_parent_id_unique" ON "fd_number_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_number_locales_parent_id_idx" ON "fd_number_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_contact_order_idx" ON "fd_contact" USING btree ("_order");
  CREATE INDEX "fd_contact_parent_id_idx" ON "fd_contact" USING btree ("_parent_id");
  CREATE INDEX "fd_contact_path_idx" ON "fd_contact" USING btree ("_path");
  CREATE INDEX "fd_contact_guide_guide_blog_idx" ON "fd_contact" USING btree ("guide_blog_id");
  CREATE UNIQUE INDEX "fd_contact_locales_locale_parent_id_unique" ON "fd_contact_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_contact_locales_parent_id_idx" ON "fd_contact_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_files_order_idx" ON "fd_files" USING btree ("_order");
  CREATE INDEX "fd_files_parent_id_idx" ON "fd_files" USING btree ("_parent_id");
  CREATE INDEX "fd_files_path_idx" ON "fd_files" USING btree ("_path");
  CREATE INDEX "fd_files_guide_guide_blog_idx" ON "fd_files" USING btree ("guide_blog_id");
  CREATE UNIQUE INDEX "fd_files_locales_locale_parent_id_unique" ON "fd_files_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_files_locales_parent_id_idx" ON "fd_files_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_consent_order_idx" ON "fd_consent" USING btree ("_order");
  CREATE INDEX "fd_consent_parent_id_idx" ON "fd_consent" USING btree ("_parent_id");
  CREATE INDEX "fd_consent_path_idx" ON "fd_consent" USING btree ("_path");
  CREATE INDEX "fd_consent_guide_guide_blog_idx" ON "fd_consent" USING btree ("guide_blog_id");
  CREATE UNIQUE INDEX "fd_consent_locales_locale_parent_id_unique" ON "fd_consent_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_consent_locales_parent_id_idx" ON "fd_consent_locales" USING btree ("_parent_id");
  CREATE INDEX "fd_steps_order_idx" ON "fd_steps" USING btree ("_order");
  CREATE INDEX "fd_steps_parent_id_idx" ON "fd_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "fd_steps_locales_locale_parent_id_unique" ON "fd_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fd_steps_locales_parent_id_idx" ON "fd_steps_locales" USING btree ("_parent_id");`)

  await convertJsonForms({ db, payload, req })
}

/**
 * Data step (08-cms-content-model.md §8.6): every JSON definition becomes builder
 * rows; the recompiled snapshot must equal the original (minus blog links) or the
 * whole migration rolls back. Then forms that already have leads are locked.
 */
export async function convertJsonForms({ db, payload, req }: Pick<MigrateUpArgs, 'db' | 'payload' | 'req'>): Promise<void> {
  const posts = await payload.find({ collection: 'blog-posts', limit: 500, depth: 0, overrideAccess: true, req })
  const postIdBySlug = new Map(posts.docs.map((p) => [String((p as { slug: string }).slug), (p as { id: number }).id]))
  const forms = await payload.find({ collection: 'form-definitions', limit: 500, depth: 0, overrideAccess: true, req })
  for (const doc of forms.docs as unknown as { id: number; formKey: string; definition: unknown }[]) {
    const original = formDefinitionSchema.parse(doc.definition)
    const builder = fromFormDefinition(original, {
      blogIdBySlug: (slug) => {
        const id = postIdBySlug.get(slug)
        if (id === undefined) payload.logger.warn({ msg: 'form migration: blog slug not found', formKey: doc.formKey })
        return id
      },
    })
    await saveBuilderDoc(payload, builder, { id: doc.id, req, context: { formMigration: true } })
    const after = (await payload.findByID({ collection: 'form-definitions', id: doc.id, depth: 0, overrideAccess: true, req })) as unknown as { definition: unknown }
    if (!sameJson(after.definition, stripBlogSlugs(original))) {
      throw new Error(`form migration mismatch for ${doc.formKey}`)
    }
  }
  await db.execute(sql`
    UPDATE form_definitions f SET locked_at = l.first
    FROM (SELECT form_definition_id AS id, MIN(created_at) AS first FROM leads GROUP BY form_definition_id) l
    WHERE l.id = f.id AND f.locked_at IS NULL`)
}



export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fd_choice_opts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_choice_opts_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_choice" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_choice_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_number" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_number_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_contact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_contact_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_files" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_files_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_consent" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_consent_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fd_steps_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "fd_choice_opts" CASCADE;
  DROP TABLE "fd_choice_opts_locales" CASCADE;
  DROP TABLE "fd_choice" CASCADE;
  DROP TABLE "fd_choice_locales" CASCADE;
  DROP TABLE "fd_text" CASCADE;
  DROP TABLE "fd_text_locales" CASCADE;
  DROP TABLE "fd_number" CASCADE;
  DROP TABLE "fd_number_locales" CASCADE;
  DROP TABLE "fd_contact" CASCADE;
  DROP TABLE "fd_contact_locales" CASCADE;
  DROP TABLE "fd_files" CASCADE;
  DROP TABLE "fd_files_locales" CASCADE;
  DROP TABLE "fd_consent" CASCADE;
  DROP TABLE "fd_consent_locales" CASCADE;
  DROP TABLE "fd_steps" CASCADE;
  DROP TABLE "fd_steps_locales" CASCADE;
  ALTER TABLE "form_definitions" ALTER COLUMN "is_active" SET DEFAULT true;
  ALTER TABLE "form_definitions" ALTER COLUMN "definition" SET NOT NULL;
  ALTER TABLE "form_definitions" DROP COLUMN "locked_at";
  ALTER TABLE "form_definitions" DROP COLUMN "definition_hash";
  ALTER TABLE "form_definitions" DROP COLUMN "compile_errors";
  DROP TYPE "public"."enum_fd_text_variant";
  DROP TYPE "public"."enum_fd_contact_variant";
  DROP TYPE "public"."enum_fd_files_policy_id";`)
}
