-- AlterTable
ALTER TABLE "Bot" ADD COLUMN     "tags" TEXT[],
ADD COLUMN     "usageCount" INTEGER NOT NULL DEFAULT 0;
