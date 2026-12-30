CREATE TABLE "spent" (
	"account" text PRIMARY KEY NOT NULL,
	"since" timestamp with time zone NOT NULL,
	"last" timestamp with time zone NOT NULL,
	"told" timestamp with time zone,
	"over" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "talks" ADD COLUMN "doubt" real;