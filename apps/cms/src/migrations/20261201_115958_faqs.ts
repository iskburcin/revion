import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "doors_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "_doors_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "site_settings_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  ALTER TABLE "doors_faqs" ADD CONSTRAINT "doors_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."doors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doors_v_version_faqs" ADD CONSTRAINT "_doors_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_doors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_faqs" ADD CONSTRAINT "site_settings_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "doors_faqs_order_idx" ON "doors_faqs" USING btree ("_order");
  CREATE INDEX "doors_faqs_parent_id_idx" ON "doors_faqs" USING btree ("_parent_id");
  CREATE INDEX "doors_faqs_locale_idx" ON "doors_faqs" USING btree ("_locale");
  CREATE INDEX "_doors_v_version_faqs_order_idx" ON "_doors_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_doors_v_version_faqs_parent_id_idx" ON "_doors_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_doors_v_version_faqs_locale_idx" ON "_doors_v_version_faqs" USING btree ("_locale");
  CREATE INDEX "site_settings_faqs_order_idx" ON "site_settings_faqs" USING btree ("_order");
  CREATE INDEX "site_settings_faqs_parent_id_idx" ON "site_settings_faqs" USING btree ("_parent_id");
  CREATE INDEX "site_settings_faqs_locale_idx" ON "site_settings_faqs" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "doors_faqs" CASCADE;
  DROP TABLE "_doors_v_version_faqs" CASCADE;
  DROP TABLE "site_settings_faqs" CASCADE;`)
}
