-- Add emojis and stickers tables

CREATE TYPE "StickerFormat" AS ENUM ('PNG', 'APNG', 'LOTTIE');

CREATE TABLE "emojis" (
    "id" TEXT NOT NULL,
    "server_id" TEXT,
    "user_id" TEXT,
    "name" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "animated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "emojis_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "stickers" (
    "id" TEXT NOT NULL,
    "server_id" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "image_url" TEXT NOT NULL,
    "format" "StickerFormat" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stickers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "emojis_server_id_name_key" ON "emojis"("server_id", "name");
CREATE INDEX "emojis_server_id_idx" ON "emojis"("server_id");
CREATE INDEX "emojis_user_id_idx" ON "emojis"("user_id");
CREATE INDEX "stickers_server_id_idx" ON "stickers"("server_id");

ALTER TABLE "emojis" ADD CONSTRAINT "emojis_server_id_fkey" FOREIGN KEY ("server_id") REFERENCES "servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "emojis" ADD CONSTRAINT "emojis_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "stickers" ADD CONSTRAINT "stickers_server_id_fkey" FOREIGN KEY ("server_id") REFERENCES "servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
