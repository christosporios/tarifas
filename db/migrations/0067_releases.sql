CREATE TABLE "releases" (
	"id" serial PRIMARY KEY NOT NULL,
	"app" text NOT NULL,
	"version" text NOT NULL,
	"url" text NOT NULL,
	"news" text DEFAULT '' NOT NULL,
	"lowest" text,
	"unchecked" boolean DEFAULT false NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
