-- CreateEnum
CREATE TYPE "PlayerType" AS ENUM ('MONTHLY', 'CASUAL');

-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "casualsInRanking" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Membership" ADD COLUMN     "playerType" "PlayerType" NOT NULL DEFAULT 'MONTHLY';
