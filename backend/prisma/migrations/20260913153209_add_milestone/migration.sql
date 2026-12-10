-- CreateEnum
CREATE TYPE "MilestoneType" AS ENUM ('TRIAL_START', 'SITE_ACTIVATION', 'FIRST_PARTICIPANT_ENROLLED', 'RECRUITMENT_TARGET_REACHED', 'LAST_PARTICIPANT_ENROLLED', 'LAST_PARTICIPANT_VISIT', 'DATABASE_LOCK', 'TRIAL_COMPLETION', 'OTHER');

-- CreateEnum
CREATE TYPE "MilestoneStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MilestoneSource" AS ENUM ('MANUAL', 'AUTOMATIC');

-- CreateTable
CREATE TABLE "Milestone" (
    "id" TEXT NOT NULL,
    "trialId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "MilestoneType" NOT NULL,
    "status" "MilestoneStatus" NOT NULL DEFAULT 'PLANNED',
    "source" "MilestoneSource" NOT NULL DEFAULT 'MANUAL',
    "plannedDate" TIMESTAMP(3),
    "completedDate" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "responsibleId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Milestone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Milestone_trialId_idx" ON "Milestone"("trialId");

-- CreateIndex
CREATE INDEX "Milestone_responsibleId_idx" ON "Milestone"("responsibleId");

-- CreateIndex
CREATE INDEX "Milestone_status_idx" ON "Milestone"("status");

-- CreateIndex
CREATE INDEX "Milestone_type_idx" ON "Milestone"("type");

-- AddForeignKey
ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_responsibleId_fkey" FOREIGN KEY ("responsibleId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
