CREATE TABLE "digests" (
	"start" text PRIMARY KEY NOT NULL,
	"text" text,
	"of" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"pin" text,
	"made_at" timestamp with time zone,
	"tried_at" timestamp with time zone DEFAULT now() NOT NULL
);
