-- CreateEnum
CREATE TYPE "ParticipantStatus" AS ENUM ('SCREENED', 'ELIGIBLE', 'SCREEN_FAILED', 'ENROLLED', 'WITHDRAWN', 'COMPLETED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'PARTICIPANT_CREATED';
ALTER TYPE "AuditAction" ADD VALUE 'PARTICIPANT_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE 'PARTICIPANT_STATUS_CHANGED';
ALTER TYPE "AuditAction" ADD VALUE 'PARTICIPANT_WITHDRAWN';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "participantId" TEXT;

-- CreateTable
CREATE TABLE "Participant" (
    "id" TEXT NOT NULL,
    "participantCode" TEXT NOT NULL,
    "trialId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "status" "ParticipantStatus" NOT NULL DEFAULT 'SCREENED',
    "consentGiven" BOOLEAN NOT NULL DEFAULT false,
    "consentDate" TIMESTAMP(3),
    "screeningDate" TIMESTAMP(3),
    "enrollmentDate" TIMESTAMP(3),
    "withdrawalDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Participant_trialId_participantCode_key" ON "Participant"("trialId", "participantCode");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
