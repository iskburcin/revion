import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_invite_status" AS ENUM('pending', 'accepted', 'expired', 'send_failed');
  ALTER TABLE "users" ADD COLUMN "is_active" boolean DEFAULT true;
  ALTER TABLE "users" ADD COLUMN "invite_status" "enum_users_invite_status";
  ALTER TABLE "users" ADD COLUMN "invited_at" timestamp(3) with time zone;
  ALTER TABLE "users" ADD COLUMN "invited_by_id" integer;
  ALTER TABLE "users" ADD COLUMN "invite_accepted_at" timestamp(3) with time zone;
  ALTER TABLE "users" ADD COLUMN "deactivated_at" timestamp(3) with time zone;
  ALTER TABLE "users" ADD CONSTRAINT "users_invited_by_id_users_id_fk" FOREIGN KEY ("invited_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "users_is_active_idx" ON "users" USING btree ("is_active");
  CREATE INDEX "users_invite_status_idx" ON "users" USING btree ("invite_status");
  CREATE INDEX "users_invited_by_idx" ON "users" USING btree ("invited_by_id");
  -- Accounts that existed before invitations (ADR-0009) are already active.
  UPDATE "users" SET "is_active" = true, "invite_status" = 'accepted' WHERE "invite_status" IS NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" DROP CONSTRAINT "users_invited_by_id_users_id_fk";
  
  DROP INDEX "users_is_active_idx";
  DROP INDEX "users_invite_status_idx";
  DROP INDEX "users_invited_by_idx";
  ALTER TABLE "users" DROP COLUMN "is_active";
  ALTER TABLE "users" DROP COLUMN "invite_status";
  ALTER TABLE "users" DROP COLUMN "invited_at";
  ALTER TABLE "users" DROP COLUMN "invited_by_id";
  ALTER TABLE "users" DROP COLUMN "invite_accepted_at";
  ALTER TABLE "users" DROP COLUMN "deactivated_at";
  DROP TYPE "public"."enum_users_invite_status";`)
}
