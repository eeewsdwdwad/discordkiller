-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ONLINE', 'IDLE', 'DND', 'OFFLINE');

-- AlterTable
ALTER TABLE "users" ADD COLUMN "bio" TEXT,
ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'OFFLINE',
ADD COLUMN "custom_status" VARCHAR(128);
