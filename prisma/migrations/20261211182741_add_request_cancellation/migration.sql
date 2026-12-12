-- AlterTable
ALTER TABLE "assistance_requests" ADD COLUMN     "cancellation_reason" VARCHAR(255),
ADD COLUMN     "cancelled_at" TIMESTAMP(6),
ADD COLUMN     "cancelled_by" INTEGER;

-- CreateIndex
CREATE INDEX "assistance_requests_cancelled_by_idx" ON "assistance_requests"("cancelled_by");

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
