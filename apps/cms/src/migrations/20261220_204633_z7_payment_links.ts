import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Z7 — payment-link register (ADR-0024). Generated with `payload migrate:create` against a
 * throw-away Postgres 16 (all earlier migrations applied), then hardened by hand (dba review):
 *  - `amount` is numeric(12,2) with CHECK (amount > 0); the admin validator rejects >2 decimals
 *    first, so Postgres never rounds silently (Payload reads numeric as a JS number either way);
 *  - CHECKs: a `paid` link has a `paid_at`; `reference` is never NULL;
 *  - lead / creator FKs are ON DELETE SET NULL: the KVKK lead purge must not delete payment
 *    records (VUK 5 years) and must not fail on them.
 * Status / provider / currency are Payload select enums: adding a value later is an
 * ALTER TYPE … ADD VALUE, removing one is not possible (same cost as ADR-0021).
 * Down refuses to run while a paid record exists (financial record).
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  -- Fail fast instead of queueing behind a long-held lock (dba review); retry the deploy.
  SET LOCAL lock_timeout = '5s';
   CREATE TYPE "public"."enum_payment_links_status" AS ENUM('draft', 'sent', 'paid', 'cancelled', 'expired');
  CREATE TYPE "public"."enum_payment_links_currency" AS ENUM('TRY', 'EUR', 'USD');
  CREATE TYPE "public"."enum_payment_links_provider" AS ENUM('paytr', 'paynkolay');
  CREATE TABLE "payment_links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar,
  	"status" "enum_payment_links_status" DEFAULT 'draft' NOT NULL,
  	"quote_reference" varchar NOT NULL,
  	"lead_id" integer,
  	"amount" numeric(12, 2) NOT NULL,
  	"currency" "enum_payment_links_currency" DEFAULT 'TRY' NOT NULL,
  	"provider" "enum_payment_links_provider" NOT NULL,
  	"provider_url" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"sent_at" timestamp(3) with time zone,
  	"paid_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone,
  	"notes" varchar,
  	"created_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payment_links_id" integer;
  ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "payment_links_reference_idx" ON "payment_links" USING btree ("reference");
  CREATE INDEX "payment_links_status_idx" ON "payment_links" USING btree ("status");
  CREATE INDEX "payment_links_quote_reference_idx" ON "payment_links" USING btree ("quote_reference");
  CREATE INDEX "payment_links_lead_idx" ON "payment_links" USING btree ("lead_id");
  CREATE INDEX "payment_links_created_by_idx" ON "payment_links" USING btree ("created_by_id");
  CREATE INDEX "payment_links_updated_at_idx" ON "payment_links" USING btree ("updated_at");
  CREATE INDEX "payment_links_created_at_idx" ON "payment_links" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payment_links_fk" FOREIGN KEY ("payment_links_id") REFERENCES "public"."payment_links"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_payment_links_id_idx" ON "payload_locked_documents_rels" USING btree ("payment_links_id");
  ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_amount_positive" CHECK ("amount" > 0);
  ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_paid_has_date" CHECK ("status" <> 'paid' OR "paid_at" IS NOT NULL);
  -- The hook always sets it; NULL would slip past the UNIQUE index (dba review).
  ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_reference_present" CHECK ("reference" IS NOT NULL);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM "payment_links" WHERE "status" = 'paid') THEN
      RAISE EXCEPTION 'payment_links holds paid records (VUK retention): export them before rolling back Z7';
    END IF;
  END $$;
  -- Locked-document links first: DROP TABLE … CASCADE would remove their FK and the generated
  -- DROP CONSTRAINT would then fail (verified against Postgres 16).
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payment_links_fk";
  DROP INDEX "payload_locked_documents_rels_payment_links_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "payment_links_id";
  DROP TABLE "payment_links";
  DROP TYPE "public"."enum_payment_links_status";
  DROP TYPE "public"."enum_payment_links_currency";
  DROP TYPE "public"."enum_payment_links_provider";`)
}
