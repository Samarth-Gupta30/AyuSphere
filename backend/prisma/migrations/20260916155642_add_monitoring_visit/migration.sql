-- CreateEnum
CREATE TYPE "MonitoringVisitType" AS ENUM ('ROUTINE', 'FOR_CAUSE', 'CLOSE_OUT');

-- CreateEnum
CREATE TYPE "MonitoringVisitStatus" AS ENUM ('PLANNED', 'COMPLETED', 'CANCELLED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'MONITORING_VISIT_CREATED';
ALTER TYPE "AuditAction" ADD VALUE 'MONITORING_VISIT_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE 'MONITORING_VISIT_STATUS_CHANGED';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "monitoringVisitId" TEXT;

-- CreateTable
CREATE TABLE "MonitoringVisit" (
    "id" TEXT NOT NULL,
    "trialId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "monitorId" TEXT NOT NULL,
    "visitType" "MonitoringVisitType" NOT NULL,
    "plannedDate" TIMESTAMP(3) NOT NULL,
    "actualDate" TIMESTAMP(3),
    "status" "MonitoringVisitStatus" NOT NULL DEFAULT 'PLANNED',
    "summary" TEXT,
    "followUpRequired" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MonitoringVisit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MonitoringVisit_trialId_idx" ON "MonitoringVisit"("trialId");

-- CreateIndex
CREATE INDEX "MonitoringVisit_siteId_idx" ON "MonitoringVisit"("siteId");

-- CreateIndex
CREATE INDEX "MonitoringVisit_monitorId_idx" ON "MonitoringVisit"("monitorId");

-- CreateIndex
CREATE INDEX "MonitoringVisit_status_idx" ON "MonitoringVisit"("status");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_monitoringVisitId_fkey" FOREIGN KEY ("monitoringVisitId") REFERENCES "MonitoringVisit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonitoringVisit" ADD CONSTRAINT "MonitoringVisit_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonitoringVisit" ADD CONSTRAINT "MonitoringVisit_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonitoringVisit" ADD CONSTRAINT "MonitoringVisit_monitorId_fkey" FOREIGN KEY ("monitorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
