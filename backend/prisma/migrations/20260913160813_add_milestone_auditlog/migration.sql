-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'MILESTONE_CREATED';
ALTER TYPE "AuditAction" ADD VALUE 'MILESTONE_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE 'MILESTONE_STATUS_CHANGED';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "milestoneId" TEXT;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_milestoneId_fkey" FOREIGN KEY ("milestoneId") REFERENCES "Milestone"("id") ON DELETE SET NULL ON UPDATE CASCADE;
