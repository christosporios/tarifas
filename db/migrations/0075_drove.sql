ALTER TABLE "sessions" ADD COLUMN "drove_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "sessions_drove" ON "sessions" USING btree ("drove_at");