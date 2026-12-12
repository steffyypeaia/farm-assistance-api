/*
  Warnings:

  - A unique constraint covering the columns `[tracking_number]` on the table `assistance_requests` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "assistance_requests" ADD COLUMN     "tracking_number" VARCHAR(30),
ADD COLUMN     "tracking_pin_hash" VARCHAR(255);

-- CreateIndex
CREATE UNIQUE INDEX "assistance_requests_tracking_number_key" ON "assistance_requests"("tracking_number");
