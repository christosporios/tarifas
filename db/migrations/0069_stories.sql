CREATE TABLE "stories" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"notebook" text DEFAULT '' NOT NULL,
	"beats" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"rides" integer DEFAULT 0 NOT NULL,
	"read_to" timestamp with time zone,
	"busy" timestamp with time zone,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "stories" ADD CONSTRAINT "stories_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stories_at" ON "stories" USING btree ("at");