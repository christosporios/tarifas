ALTER TABLE "updates" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "updates" ADD COLUMN "past" boolean DEFAULT false NOT NULL;