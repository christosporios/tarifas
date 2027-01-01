ALTER TABLE "box" ADD COLUMN "main" real;--> statement-breakpoint
ALTER TABLE "box" ADD COLUMN "worst" real;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "cpu" real;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "memory" integer;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "swap" integer;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "disk" integer;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "lent" real;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "walk" real;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "whole" jsonb;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "main" real;--> statement-breakpoint
ALTER TABLE "towns" ADD COLUMN "worst" real;