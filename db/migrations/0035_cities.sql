CREATE TABLE "towns" (
	"town" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"free" integer NOT NULL,
	"paid" integer NOT NULL,
	"waiting" integer NOT NULL,
	"far" smallint[] NOT NULL,
	"city" integer,
	"busy" real,
	"queue" real,
	"late" integer,
	"stood" jsonb,
	"used" real,
	"cars" integer,
	"step" real,
	CONSTRAINT "towns_town_at_pk" PRIMARY KEY("town","at")
);
--> statement-breakpoint
ALTER TABLE "airings" ADD COLUMN "city" text DEFAULT 'athens' NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "city" text DEFAULT 'athens' NOT NULL;--> statement-breakpoint
ALTER TABLE "talks" ADD COLUMN "city" text DEFAULT 'athens' NOT NULL;--> statement-breakpoint
ALTER TABLE "waits" ADD COLUMN "city" text DEFAULT 'athens' NOT NULL;