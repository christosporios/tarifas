CREATE TABLE "rammings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"city" text NOT NULL,
	"player_id" uuid NOT NULL,
	"licence" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"kind" text NOT NULL,
	"hits" jsonb NOT NULL,
	"until" timestamp with time zone,
	"counts" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE INDEX "rammings_player" ON "rammings" USING btree ("player_id","at");--> statement-breakpoint
CREATE INDEX "rammings_at" ON "rammings" USING btree ("at");