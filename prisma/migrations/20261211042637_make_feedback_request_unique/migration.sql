/*
  Warnings:

  - A unique constraint covering the columns `[request_id]` on the table `feedback` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "feedback_request_id_idx";

-- CreateIndex
CREATE UNIQUE INDEX "feedback_request_id_key" ON "feedback"("request_id");
