-- AlterTable
ALTER TABLE "Membership" ADD COLUMN     "claimCode" TEXT,
ALTER COLUMN "userId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Membership_claimCode_key" ON "Membership"("claimCode");

