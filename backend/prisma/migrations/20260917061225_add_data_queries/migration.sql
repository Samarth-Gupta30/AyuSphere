-- CreateEnum
CREATE TYPE "DataQueryStatus" AS ENUM ('OPEN', 'ANSWERED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "DataQueryPriority" AS ENUM ('NORMAL', 'HIGH');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'DATA_QUERY_CREATED';
ALTER TYPE "AuditAction" ADD VALUE 'DATA_QUERY_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE 'DATA_QUERY_ANSWERED';
ALTER TYPE "AuditAction" ADD VALUE 'DATA_QUERY_RESOLVED';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "dataQueryId" TEXT;

-- CreateTable
CREATE TABLE "DataQuery" (
    "id" TEXT NOT NULL,
    "trialId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "participantId" TEXT,
    "visitId" TEXT,
    "raisedById" TEXT NOT NULL,
    "assignedToId" TEXT,
    "question" TEXT NOT NULL,
    "response" TEXT,
    "priority" "DataQueryPriority" NOT NULL DEFAULT 'NORMAL',
    "status" "DataQueryStatus" NOT NULL DEFAULT 'OPEN',
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DataQuery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DataQuery_trialId_idx" ON "DataQuery"("trialId");

-- CreateIndex
CREATE INDEX "DataQuery_siteId_idx" ON "DataQuery"("siteId");

-- CreateIndex
CREATE INDEX "DataQuery_participantId_idx" ON "DataQuery"("participantId");

-- CreateIndex
CREATE INDEX "DataQuery_visitId_idx" ON "DataQuery"("visitId");

-- CreateIndex
CREATE INDEX "DataQuery_raisedById_idx" ON "DataQuery"("raisedById");

-- CreateIndex
CREATE INDEX "DataQuery_assignedToId_idx" ON "DataQuery"("assignedToId");

-- CreateIndex
CREATE INDEX "DataQuery_status_idx" ON "DataQuery"("status");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_dataQueryId_fkey" FOREIGN KEY ("dataQueryId") REFERENCES "DataQuery"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQuery" ADD CONSTRAINT "DataQuery_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQuery" ADD CONSTRAINT "DataQuery_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQuery" ADD CONSTRAINT "DataQuery_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQuery" ADD CONSTRAINT "DataQuery_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQuery" ADD CONSTRAINT "DataQuery_raisedById_fkey" FOREIGN KEY ("raisedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQuery" ADD CONSTRAINT "DataQuery_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
