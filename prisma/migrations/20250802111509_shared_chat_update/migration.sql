-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "SharedChat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
