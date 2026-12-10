-- AlterEnum
ALTER TYPE "AuditAction" ADD VALUE 'VISIT_CREATED';

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "visitId" TEXT;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE SET NULL ON UPDATE CASCADE;
