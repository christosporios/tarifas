CREATE TABLE "deeds" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"plate" text NOT NULL,
	"city" text DEFAULT 'athens' NOT NULL,
	"text" text DEFAULT '' NOT NULL,
	"shut" boolean DEFAULT false NOT NULL,
	"tries" integer DEFAULT 0 NOT NULL,
	"tries_at" timestamp with time zone,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "deeds_plate_unique" UNIQUE("plate")
);
--> statement-breakpoint
ALTER TABLE "deeds" ADD CONSTRAINT "deeds_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;