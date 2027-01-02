CREATE TABLE "left_behind" (
	"pass_id" text PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "left_player" ON "left_behind" USING btree ("player_id");