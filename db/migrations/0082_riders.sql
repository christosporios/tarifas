CREATE TABLE "riders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"login" text NOT NULL,
	"twitch_id" text NOT NULL,
	"name" text NOT NULL,
	"player_id" uuid,
	"state" text DEFAULT 'wait' NOT NULL,
	"blocked" boolean DEFAULT false NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"rode_at" timestamp with time zone,
	"ride" uuid,
	"until" timestamp with time zone,
	"city" text,
	"places" jsonb,
	"place" smallint
);
--> statement-breakpoint
CREATE TABLE "streamers" (
	"login" text PRIMARY KEY NOT NULL,
	"twitch_id" text,
	"name" text,
	"player_id" uuid,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL,
	"open_at" timestamp with time zone,
	"looked_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "riders" ADD CONSTRAINT "riders_login_streamers_login_fk" FOREIGN KEY ("login") REFERENCES "public"."streamers"("login") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "streamers" ADD CONSTRAINT "streamers_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "riders_one" ON "riders" USING btree ("login","twitch_id");--> statement-breakpoint
CREATE INDEX "riders_player" ON "riders" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "riders_ride" ON "riders" USING btree ("ride");--> statement-breakpoint
CREATE INDEX "streamers_player" ON "streamers" USING btree ("player_id");