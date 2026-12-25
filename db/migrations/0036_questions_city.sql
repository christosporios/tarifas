ALTER TABLE "prompts" ADD COLUMN "city" text;--> statement-breakpoint
UPDATE "prompts" SET "city" = 'athens' WHERE "source" IN ('ai', 'own') OR "id" IN ('metro', 'pigeons', 'scared', 'climate', 'under', 'cave', 'love', 'cats2', 'moon', 'water', 'house', 'e1', 'e2', 'e6');
