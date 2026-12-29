ALTER TABLE "addresses" ADD COLUMN "cut_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "addresses" ADD COLUMN "erased" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- who is off the air already: since their strike, and otherwise from now on, so that nobody who plays already has to wait
UPDATE "addresses" a SET "cut_at" = t.at FROM (SELECT player_id, min(at) AS at FROM "talks" WHERE strike IS NOT NULL AND counts AND back > now() GROUP BY player_id) t WHERE a.player_id = t.player_id AND a.first_at <= t.at AND a.last_at > t.at - interval '1 day';--> statement-breakpoint
UPDATE "addresses" a SET "cut_at" = now() FROM "settings" s WHERE s.key = 'quiet' AND a.cut_at IS NULL AND a.last_at > now() - interval '1 day' AND (s.value ->> a.player_id::text)::float8 > extract(epoch from now()) * 1000;
