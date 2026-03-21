-- AlterTable
ALTER TABLE "channels" ADD COLUMN "slowmode" INTEGER,
ADD COLUMN "slowmode_exempt" TEXT[] DEFAULT ARRAY[]::TEXT[];
