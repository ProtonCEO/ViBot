/*
  Warnings:

  - A unique constraint covering the columns `[id,token]` on the table `SharedChatLink` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "SharedChatLink_token_key";

-- CreateIndex
CREATE UNIQUE INDEX "SharedChatLink_id_token_key" ON "SharedChatLink"("id", "token");
