-- CreateTable
CREATE TABLE "SharedChatLink" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "SharedChatLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SharedChatLink_token_key" ON "SharedChatLink"("token");
