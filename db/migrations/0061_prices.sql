CREATE TABLE "prices" (
	"id" serial PRIMARY KEY NOT NULL,
	"sort" text NOT NULL,
	"cents" integer NOT NULL,
	"was" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"refund" boolean NOT NULL,
	"undone" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rebates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"price_id" integer NOT NULL,
	"pass_id" text NOT NULL,
	"cents" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"due" timestamp with time zone NOT NULL,
	"state" text DEFAULT 'waits' NOT NULL,
	"told" timestamp with time zone,
	"tries" integer DEFAULT 0 NOT NULL,
	"trouble" text
);
--> statement-breakpoint
ALTER TABLE "passes" ADD COLUMN "sort" text;--> statement-breakpoint
ALTER TABLE "rebates" ADD CONSTRAINT "rebates_price_id_prices_id_fk" FOREIGN KEY ("price_id") REFERENCES "public"."prices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "prices_sort" ON "prices" USING btree ("sort","at");--> statement-breakpoint
CREATE UNIQUE INDEX "rebates_once" ON "rebates" USING btree ("price_id","pass_id");--> statement-breakpoint
CREATE INDEX "rebates_pass" ON "rebates" USING btree ("pass_id");--> statement-breakpoint
CREATE INDEX "rebates_state" ON "rebates" USING btree ("state");