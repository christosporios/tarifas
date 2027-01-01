CREATE TABLE "front" (
	"at" timestamp with time zone PRIMARY KEY NOT NULL,
	"cpu" real NOT NULL,
	"lent" real,
	"memory" integer NOT NULL,
	"swap" integer NOT NULL,
	"disk" integer NOT NULL,
	"busy" real NOT NULL,
	"used" real NOT NULL,
	"connections" integer NOT NULL,
	"connections_of" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "box" ADD COLUMN "whole" jsonb;