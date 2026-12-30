CREATE TABLE "meetings" (
	"ride" uuid NOT NULL,
	"pack_id" text NOT NULL,
	"guest" text NOT NULL,
	"player_id" uuid NOT NULL,
	"city" text DEFAULT 'athens' NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"done" boolean DEFAULT false NOT NULL,
	"opened" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "meetings_pack_id_guest_player_id_pk" PRIMARY KEY("pack_id","guest","player_id")
);
--> statement-breakpoint
CREATE TABLE "pack_guests" (
	"guest" text PRIMARY KEY NOT NULL,
	"pack_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "packs" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"link" text DEFAULT '' NOT NULL,
	"small" text DEFAULT '' NOT NULL,
	"adults" boolean DEFAULT false NOT NULL,
	"running" boolean DEFAULT false NOT NULL,
	"starts" timestamp with time zone,
	"ends" timestamp with time zone,
	"share" integer,
	"key" text NOT NULL,
	"shared" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ads" ADD COLUMN "pack_id" text;--> statement-breakpoint
ALTER TABLE "airings" ADD COLUMN "pack_id" text;--> statement-breakpoint
ALTER TABLE "radio_ads" ADD COLUMN "pack_id" text;--> statement-breakpoint
ALTER TABLE "meetings" ADD CONSTRAINT "meetings_pack_id_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."packs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meetings" ADD CONSTRAINT "meetings_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pack_guests" ADD CONSTRAINT "pack_guests_pack_id_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."packs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meetings_ride" ON "meetings" USING btree ("ride");--> statement-breakpoint
CREATE INDEX "meetings_player" ON "meetings" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "pack_guests_pack" ON "pack_guests" USING btree ("pack_id");--> statement-breakpoint
CREATE UNIQUE INDEX "packs_key" ON "packs" USING btree ("key");--> statement-breakpoint
ALTER TABLE "ads" ADD CONSTRAINT "ads_pack_id_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."packs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "airings" ADD CONSTRAINT "airings_pack_id_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."packs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radio_ads" ADD CONSTRAINT "radio_ads_pack_id_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."packs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "airings_pack" ON "airings" USING btree ("pack_id");