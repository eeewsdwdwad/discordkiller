-- AlterTable
ALTER TABLE "servers" ADD COLUMN "vanity_url" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "servers_vanity_url_key" ON "servers"("vanity_url");
