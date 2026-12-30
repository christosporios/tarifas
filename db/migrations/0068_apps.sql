CREATE TABLE "apps" (
	"visit" uuid PRIMARY KEY NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"app" text NOT NULL,
	"version" text NOT NULL,
	"build" text,
	"web" text,
	"system" text,
	"model" text
);
--> statement-breakpoint
CREATE INDEX "apps_at" ON "apps" USING btree ("at");