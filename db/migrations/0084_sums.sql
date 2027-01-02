CREATE TABLE "driven" (
	"player_id" uuid NOT NULL,
	"day" date NOT NULL,
	"city" text NOT NULL,
	CONSTRAINT "driven_player_id_day_city_pk" PRIMARY KEY("player_id","day","city")
);
--> statement-breakpoint
CREATE TABLE "sum_marks" (
	"what" text NOT NULL,
	"quarter" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sum_state" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"lo" integer NOT NULL,
	"hi" integer NOT NULL,
	"full" boolean DEFAULT false NOT NULL,
	"looked" timestamp with time zone DEFAULT now() NOT NULL,
	"next" timestamp with time zone DEFAULT now() NOT NULL,
	"compared" timestamp with time zone,
	"agreed" integer,
	"differs" jsonb,
	"wrong" smallint DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sums" (
	"level" smallint NOT NULL,
	"quarter" integer NOT NULL,
	"kind" text NOT NULL,
	"city" text NOT NULL,
	"n" double precision NOT NULL,
	CONSTRAINT "sums_level_quarter_kind_city_pk" PRIMARY KEY("level","quarter","kind","city")
);
--> statement-breakpoint
ALTER TABLE "driven" ADD CONSTRAINT "driven_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "driven_day" ON "driven" USING btree ("day","player_id","city");--> statement-breakpoint
-- drizzle-kit would make the index answers_created here. tools/db.mjs does it, without holding up who is writing.
-- By hand from here on, because drizzle-kit knows no triggers. They note what changes in a quarter of an hour that is over and may have been counted.
-- Triggers and not our own code, because the version before goes on writing while a new one starts and after `up.sh back`, rows also go by the cascade from `players`, and some are put right by hand.
-- Shifts that grow are not noted, for that is every shift every few seconds: lib/sums.ts finds them by seen_at.
CREATE FUNCTION "sum_mark_started"() RETURNS trigger LANGUAGE plpgsql AS $$ begin insert into sum_marks (what, quarter) values (tg_table_name, floor(extract(epoch from old.started_at) / 900)::int); return null; end $$;
--> statement-breakpoint
CREATE FUNCTION "sum_mark_created"() RETURNS trigger LANGUAGE plpgsql AS $$ begin insert into sum_marks (what, quarter) values (tg_table_name, floor(extract(epoch from old.created_at) / 900)::int); return null; end $$;
--> statement-breakpoint
CREATE FUNCTION "sum_gone_started"() RETURNS trigger LANGUAGE plpgsql AS $$ begin insert into sum_marks (what, quarter) select distinct tg_table_name, floor(extract(epoch from started_at) / 900)::int from gone; return null; end $$;
--> statement-breakpoint
CREATE FUNCTION "sum_gone_created"() RETURNS trigger LANGUAGE plpgsql AS $$ begin insert into sum_marks (what, quarter) select distinct tg_table_name, floor(extract(epoch from created_at) / 900)::int from gone; return null; end $$;
--> statement-breakpoint
-- Somebody has taken their game to another device, and their shifts go on under another number.
CREATE FUNCTION "driven_moved"() RETURNS trigger LANGUAGE plpgsql AS $$ begin
  delete from driven where player_id = old.player_id and not exists (select 1 from sessions where player_id = old.player_id);
  insert into driven (player_id, day, city) select new.player_id, d::date, new.city from generate_series((new.started_at at time zone 'Europe/Athens')::date, (coalesce(new.drove_at, new.started_at) at time zone 'Europe/Athens')::date, interval '1 day') d on conflict do nothing;
  return null;
end $$;
--> statement-breakpoint
CREATE TRIGGER "driven_moved" AFTER UPDATE OF "player_id" ON "sessions" FOR EACH ROW WHEN (old.player_id <> new.player_id) EXECUTE FUNCTION "driven_moved"();
--> statement-breakpoint
CREATE TRIGGER "sums_changed" AFTER UPDATE OF "outcome", "fare", "tip", "story", "cut", "ended_at" ON "rides" FOR EACH ROW WHEN (old.started_at < to_timestamp(floor(extract(epoch from now()) / 900)::float8 * 900) and (old.outcome, old.fare, old.tip, old.story, old.cut, old.ended_at) is distinct from (new.outcome, new.fare, new.tip, new.story, new.cut, new.ended_at)) EXECUTE FUNCTION "sum_mark_started"();
--> statement-breakpoint
CREATE TRIGGER "sums_changed" AFTER UPDATE OF "theme" ON "answers" FOR EACH ROW WHEN (old.created_at < to_timestamp(floor(extract(epoch from now()) / 900)::float8 * 900) and (old.theme is not distinct from 'way') <> (new.theme is not distinct from 'way')) EXECUTE FUNCTION "sum_mark_created"();
--> statement-breakpoint
CREATE TRIGGER "sums_changed" AFTER UPDATE OF "kind", "cents", "back", "refunded_at" ON "passes" FOR EACH ROW WHEN ((old.kind, old.cents, old.back, old.refunded_at) is distinct from (new.kind, new.cents, new.back, new.refunded_at)) EXECUTE FUNCTION "sum_mark_created"();
--> statement-breakpoint
CREATE TRIGGER "sums_gone" AFTER DELETE ON "sessions" REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION "sum_gone_started"();
--> statement-breakpoint
CREATE TRIGGER "sums_gone" AFTER DELETE ON "rides" REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION "sum_gone_started"();
--> statement-breakpoint
CREATE TRIGGER "sums_gone" AFTER DELETE ON "answers" REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION "sum_gone_created"();
--> statement-breakpoint
CREATE TRIGGER "sums_gone" AFTER DELETE ON "passes" REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION "sum_gone_created"();
