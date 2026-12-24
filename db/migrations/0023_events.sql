CREATE TABLE "events" (
	"visit" uuid NOT NULL,
	"t" real NOT NULL,
	"what" text NOT NULL,
	"how" text NOT NULL,
	"secs" integer,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_visit_what_how_t_pk" PRIMARY KEY("visit","what","how","t")
);
--> statement-breakpoint
CREATE INDEX "events_at" ON "events" USING btree ("at");
--> statement-breakpoint
-- Those of before, out of the notes that are there: as found() in lib/events.ts does it from now on. The notes come from pages, so nothing in them may stop this
INSERT INTO "events" ("visit", "t", "what", "how", "secs", "at")
SELECT l."visit", least(greatest((n ->> 0)::numeric, 0), 1000000)::real, e."what", e."how",
	CASE WHEN e."what" = 'check' AND jsonb_typeof(n #> '{2,secs}') = 'number' THEN round(least(greatest((n #>> '{2,secs}')::numeric, 0), 3600))::integer END, l."created_at"
FROM "logs" l, jsonb_array_elements(l."items") n, LATERAL (VALUES
	('kalanta', 'kalanta', CASE WHEN n #> '{2,left}' = 'true' THEN 'left' WHEN n #> '{2,yes}' IS DISTINCT FROM 'true' THEN 'no' WHEN n #> '{2,coin}' > '0' THEN 'coin' ELSE 'free' END),
	('check', 'check', CASE WHEN n #> '{2,ran}' = 'true' THEN 'ran' WHEN n #> '{2,left}' = 'true' THEN 'left' WHEN n #> '{2,again}' = 'true' THEN 'again' ELSE 'blew' END),
	('air', 'air', 'spoke'),
	('used', 'air', CASE WHEN n #> '{2,air heard}' > '0' THEN 'heard' END),
	('used', 'smoke', CASE WHEN n #> '{2,smoke}' > '0' THEN 'lit' END),
	('used', 'cross', CASE WHEN n #> '{2,cross}' > '0' THEN 'made' END)
) e("note", "what", "how")
WHERE n ->> 1 = e."note" AND e."how" IS NOT NULL
ON CONFLICT DO NOTHING;
