-- AlterTable
ALTER TABLE "distributions" ADD COLUMN     "authorization_method" VARCHAR(50),
ADD COLUMN     "authorization_remarks" VARCHAR(255),
ADD COLUMN     "authorization_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "authorization_verified_at" TIMESTAMP(6),
ADD COLUMN     "authorization_verified_by" INTEGER,
ADD COLUMN     "recipient_type" VARCHAR(20) NOT NULL DEFAULT 'FARMER',
ADD COLUMN     "representative_contact_no" VARCHAR(20),
ADD COLUMN     "representative_relationship" VARCHAR(50);

-- CreateTable
CREATE TABLE "program_eligibility_criteria" (
    "id" SERIAL NOT NULL,
    "program_id" INTEGER NOT NULL,
    "required_crop" VARCHAR(60),
    "minimum_farm_size_ha" DECIMAL(6,2),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "program_eligibility_criteria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmer_eligibility_assessments" (
    "id" SERIAL NOT NULL,
    "farmer_id" INTEGER NOT NULL,
    "program_id" INTEGER NOT NULL,
    "auto_status" VARCHAR(30) NOT NULL DEFAULT 'NEEDS_REVIEW',
    "status" VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "auto_reasons" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "manual_remarks" VARCHAR(255),
    "verified_by" INTEGER,
    "assessed_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "farmer_eligibility_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "program_eligibility_criteria_program_id_key" ON "program_eligibility_criteria"("program_id");

-- CreateIndex
CREATE INDEX "farmer_eligibility_assessments_program_id_status_idx" ON "farmer_eligibility_assessments"("program_id", "status");

-- CreateIndex
CREATE INDEX "farmer_eligibility_assessments_verified_by_idx" ON "farmer_eligibility_assessments"("verified_by");

-- CreateIndex
CREATE UNIQUE INDEX "farmer_eligibility_assessments_farmer_id_program_id_key" ON "farmer_eligibility_assessments"("farmer_id", "program_id");

-- AddForeignKey
ALTER TABLE "distributions" ADD CONSTRAINT "distributions_authorization_verified_by_fkey" FOREIGN KEY ("authorization_verified_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_eligibility_criteria" ADD CONSTRAINT "program_eligibility_criteria_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "assistance_programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_eligibility_assessments" ADD CONSTRAINT "farmer_eligibility_assessments_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_eligibility_assessments" ADD CONSTRAINT "farmer_eligibility_assessments_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "assistance_programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_eligibility_assessments" ADD CONSTRAINT "farmer_eligibility_assessments_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
