CREATE TABLE "maps" (
	"city" text NOT NULL,
	"hash" text NOT NULL,
	"n" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "maps_city_hash_pk" PRIMARY KEY("city","hash")
);
