CREATE TABLE "counts" (
	"key" text NOT NULL,
	"version" text NOT NULL,
	"value" jsonb,
	"at" timestamp with time zone,
	"took" real DEFAULT 0 NOT NULL,
	"asked" timestamp with time zone DEFAULT now() NOT NULL,
	"begun" timestamp with time zone DEFAULT now() NOT NULL,
	"busy" boolean DEFAULT false NOT NULL,
	CONSTRAINT "counts_key_version_pk" PRIMARY KEY("key","version")
);
