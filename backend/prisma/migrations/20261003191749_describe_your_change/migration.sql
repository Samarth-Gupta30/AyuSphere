-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'STUDY_SUBMITTED';
ALTER TYPE "NotificationType" ADD VALUE 'STUDY_APPROVED';
ALTER TYPE "NotificationType" ADD VALUE 'STUDY_REJECTED';
ALTER TYPE "NotificationType" ADD VALUE 'STUDY_RESUBMITTED';
ALTER TYPE "NotificationType" ADD VALUE 'PARTICIPANT_ENROLLED';
ALTER TYPE "NotificationType" ADD VALUE 'PARTICIPANT_WITHDRAWN';
ALTER TYPE "NotificationType" ADD VALUE 'PARTICIPANT_COMPLETED';
ALTER TYPE "NotificationType" ADD VALUE 'VISIT_SCHEDULED';
ALTER TYPE "NotificationType" ADD VALUE 'VISIT_COMPLETED';
ALTER TYPE "NotificationType" ADD VALUE 'VISIT_CANCELLED';
ALTER TYPE "NotificationType" ADD VALUE 'MILESTONE_COMPLETED';
ALTER TYPE "NotificationType" ADD VALUE 'MILESTONE_CANCELLED';
ALTER TYPE "NotificationType" ADD VALUE 'PROTOCOL_DEVIATION_RESOLVED';
ALTER TYPE "NotificationType" ADD VALUE 'SAFETY_EVENT_CLOSED';
ALTER TYPE "NotificationType" ADD VALUE 'MONITORING_VISIT_COMPLETED';
ALTER TYPE "NotificationType" ADD VALUE 'MONITORING_VISIT_CANCELLED';
