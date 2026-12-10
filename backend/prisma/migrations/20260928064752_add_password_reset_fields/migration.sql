-- AlterTable
ALTER TABLE "User" ADD COLUMN     "passwordResetTokenExpiry" TIMESTAMP(3),
ADD COLUMN     "passwordResetTokenHash" TEXT;
