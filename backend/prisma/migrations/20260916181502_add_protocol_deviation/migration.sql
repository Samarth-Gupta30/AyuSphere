-- CreateEnum
CREATE TYPE "ProtocolDeviationStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "ProtocolDeviationSeverity" AS ENUM ('MINOR', 'MAJOR', 'CRITICAL');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'PROTOCOL_DEVIATION_CREATED';
ALTER TYPE "AuditAction" ADD VALUE 'PROTOCOL_DEVIATION_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE 'PROTOCOL_DEVIATION_STATUS_CHANGED';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "protocolDeviationId" TEXT;

-- CreateTable
CREATE TABLE "ProtocolDeviation" (
    "id" TEXT NOT NULL,
    "trialId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "participantId" TEXT,
    "reportedById" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" "ProtocolDeviationSeverity" NOT NULL DEFAULT 'MINOR',
    "status" "ProtocolDeviationStatus" NOT NULL DEFAULT 'OPEN',
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProtocolDeviation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProtocolDeviation_trialId_idx" ON "ProtocolDeviation"("trialId");

-- CreateIndex
CREATE INDEX "ProtocolDeviation_siteId_idx" ON "ProtocolDeviation"("siteId");

-- CreateIndex
CREATE INDEX "ProtocolDeviation_participantId_idx" ON "ProtocolDeviation"("participantId");

-- CreateIndex
CREATE INDEX "ProtocolDeviation_reportedById_idx" ON "ProtocolDeviation"("reportedById");

-- CreateIndex
CREATE INDEX "ProtocolDeviation_status_idx" ON "ProtocolDeviation"("status");

-- CreateIndex
CREATE INDEX "ProtocolDeviation_severity_idx" ON "ProtocolDeviation"("severity");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_protocolDeviationId_fkey" FOREIGN KEY ("protocolDeviationId") REFERENCES "ProtocolDeviation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProtocolDeviation" ADD CONSTRAINT "ProtocolDeviation_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProtocolDeviation" ADD CONSTRAINT "ProtocolDeviation_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProtocolDeviation" ADD CONSTRAINT "ProtocolDeviation_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProtocolDeviation" ADD CONSTRAINT "ProtocolDeviation_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
