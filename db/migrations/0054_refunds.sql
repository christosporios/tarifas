CREATE TABLE "refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pass_id" text NOT NULL,
	"why" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"least" timestamp with time zone NOT NULL,
	"due" timestamp with time zone NOT NULL,
	"cents" integer NOT NULL,
	"state" text DEFAULT 'waits' NOT NULL,
	"told" timestamp with time zone,
	"tries" integer DEFAULT 0 NOT NULL,
	"trouble" text,
	CONSTRAINT "refunds_pass_id_unique" UNIQUE("pass_id")
);
--> statement-breakpoint
CREATE INDEX "refunds_state" ON "refunds" USING btree ("state");