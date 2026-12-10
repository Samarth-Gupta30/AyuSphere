-- CreateEnum
CREATE TYPE "SafetyEventStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "SafetyEventSeverity" AS ENUM ('MILD', 'MODERATE', 'SEVERE');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'SAFETY_EVENT_CREATED';
ALTER TYPE "AuditAction" ADD VALUE 'SAFETY_EVENT_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE 'SAFETY_EVENT_STATUS_CHANGED';
ALTER TYPE "AuditAction" ADD VALUE 'SAFETY_EVENT_RESOLVED';
ALTER TYPE "AuditAction" ADD VALUE 'SAFETY_EVENT_CLOSED';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "safetyEventId" TEXT;

-- CreateTable
CREATE TABLE "SafetyEvent" (
    "id" TEXT NOT NULL,
    "trialId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "reportedById" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" "SafetyEventSeverity" NOT NULL DEFAULT 'MILD',
    "isSerious" BOOLEAN NOT NULL DEFAULT false,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "status" "SafetyEventStatus" NOT NULL DEFAULT 'OPEN',
    "followUpNotes" TEXT,
    "resolutionNotes" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SafetyEvent_trialId_idx" ON "SafetyEvent"("trialId");

-- CreateIndex
CREATE INDEX "SafetyEvent_siteId_idx" ON "SafetyEvent"("siteId");

-- CreateIndex
CREATE INDEX "SafetyEvent_participantId_idx" ON "SafetyEvent"("participantId");

-- CreateIndex
CREATE INDEX "SafetyEvent_reportedById_idx" ON "SafetyEvent"("reportedById");

-- CreateIndex
CREATE INDEX "SafetyEvent_status_idx" ON "SafetyEvent"("status");

-- CreateIndex
CREATE INDEX "SafetyEvent_severity_idx" ON "SafetyEvent"("severity");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_safetyEventId_fkey" FOREIGN KEY ("safetyEventId") REFERENCES "SafetyEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyEvent" ADD CONSTRAINT "SafetyEvent_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyEvent" ADD CONSTRAINT "SafetyEvent_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyEvent" ADD CONSTRAINT "SafetyEvent_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyEvent" ADD CONSTRAINT "SafetyEvent_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
