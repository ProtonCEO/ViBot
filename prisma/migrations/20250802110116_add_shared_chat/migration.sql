/*
  Warnings:

  - You are about to drop the `SharedChatLink` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `chatId` to the `Message` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Message" ADD COLUMN "chatId" TEXT;

UPDATE "Message" SET "chatId" = gen_random_uuid(); -- or set a default value

ALTER TABLE "Message" ALTER COLUMN "chatId" SET NOT NULL;


-- DropTable
DROP TABLE "SharedChatLink";

-- CreateTable
CREATE TABLE "SharedChat" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SharedChat_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SharedChat" ADD CONSTRAINT "SharedChat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
