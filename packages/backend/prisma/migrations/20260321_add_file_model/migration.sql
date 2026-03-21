-- CreateTable
CREATE TABLE IF NOT EXISTS "files" (
    "id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "original_name" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "path" TEXT NOT NULL,
    "uploader_id" TEXT NOT NULL,
    "channel_id" TEXT,
    "message_id" TEXT,
    "is_image" BOOLEAN NOT NULL DEFAULT false,
    "image_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "files_channel_id_idx" ON "files"("channel_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "files_uploader_id_idx" ON "files"("uploader_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "files_message_id_idx" ON "files"("message_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "files_is_image_idx" ON "files"("is_image");

-- AddForeignKey
ALTER TABLE "files" ADD CONSTRAINT "files_uploader_id_fkey" FOREIGN KEY ("uploader_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "files" ADD CONSTRAINT "files_channel_id_fkey" FOREIGN KEY ("channel_id") REFERENCES "channels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "files" ADD CONSTRAINT "files_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "messages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
