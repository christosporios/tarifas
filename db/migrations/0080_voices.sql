CREATE TABLE "voices" (
	"at" timestamp with time zone PRIMARY KEY NOT NULL,
	"n" integer NOT NULL,
	"slow" integer NOT NULL,
	"silent" integer NOT NULL,
	"broke" integer NOT NULL,
	"ms" integer NOT NULL,
	"open" integer NOT NULL,
	"refused" integer NOT NULL,
	"heard" integer NOT NULL,
	"behind" integer NOT NULL,
	"torn" integer NOT NULL,
	"lag" integer NOT NULL
);
