CREATE TABLE "addresses" (
	"player_id" uuid NOT NULL,
	"ip" text NOT NULL,
	"first_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "addresses_player_id_ip_pk" PRIMARY KEY("player_id","ip")
);
--> statement-breakpoint
CREATE INDEX "addresses_ip" ON "addresses" USING btree ("ip");--> statement-breakpoint
CREATE INDEX "addresses_last" ON "addresses" USING btree ("last_at");