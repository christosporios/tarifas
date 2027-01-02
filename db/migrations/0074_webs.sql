CREATE TABLE "webs" (
	"at" timestamp with time zone NOT NULL,
	"copy" text NOT NULL,
	"commit" text,
	"busy" real NOT NULL,
	"used" real NOT NULL,
	"mb" integer NOT NULL,
	"routes" jsonb NOT NULL,
	CONSTRAINT "webs_at_copy_pk" PRIMARY KEY("at","copy")
);
--> statement-breakpoint
CREATE INDEX "webs_copy" ON "webs" USING btree ("copy","at");