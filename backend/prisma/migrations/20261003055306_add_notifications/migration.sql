-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('TRIAL_ASSIGNED', 'MILESTONE_CREATED', 'MILESTONE_UPDATED', 'MILESTONE_OVERDUE', 'DATA_QUERY_CREATED', 'DATA_QUERY_ANSWERED', 'DATA_QUERY_RESOLVED', 'PROTOCOL_DEVIATION_CREATED', 'PROTOCOL_DEVIATION_UPDATED', 'SAFETY_EVENT_CREATED', 'SAFETY_EVENT_UPDATED', 'SAFETY_EVENT_RESOLVED', 'MONITORING_VISIT_CREATED', 'MONITORING_VISIT_UPDATED');

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trialId" TEXT,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "entityId" TEXT,
    "entityType" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_createdAt_idx" ON "Notification"("userId", "isRead", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_trialId_idx" ON "Notification"("trialId");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE CASCADE ON UPDATE CASCADE;
