-- CreateEnum
CREATE TYPE "SeasonAwardCategory" AS ENUM ('TOP_SCORER', 'TOP_ASSISTS', 'TOP_GOALKEEPER', 'MOST_WINS', 'MOST_MVPS', 'BEST_RATING', 'GOALKEEPER', 'DEFENDERS', 'WINGERS', 'MIDFIELDER', 'FORWARD', 'CASUAL_OF_THE_YEAR', 'BREAKTHROUGH', 'PLAYER_OF_THE_YEAR');

-- CreateTable
CREATE TABLE "SeasonAwards" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "season" INTEGER NOT NULL,
    "openedAt" TIMESTAMP(3) NOT NULL,
    "openedById" TEXT NOT NULL,
    "deadline" TIMESTAMP(3) NOT NULL,
    "closedAt" TIMESTAMP(3),
    "endReason" "VotingEndReason",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeasonAwards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeasonAwardsCategory" (
    "id" TEXT NOT NULL,
    "awardsId" TEXT NOT NULL,
    "category" "SeasonAwardCategory" NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "picks" INTEGER NOT NULL DEFAULT 1,
    "revealedAt" TIMESTAMP(3),
    "revealedById" TEXT,

    CONSTRAINT "SeasonAwardsCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeasonAwardsBallot" (
    "id" TEXT NOT NULL,
    "awardsId" TEXT NOT NULL,
    "voterId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeasonAwardsBallot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeasonAwardsPick" (
    "id" TEXT NOT NULL,
    "ballotId" TEXT NOT NULL,
    "category" "SeasonAwardCategory" NOT NULL,
    "candidateId" TEXT NOT NULL,

    CONSTRAINT "SeasonAwardsPick_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeasonAwardWinner" (
    "id" TEXT NOT NULL,
    "awardsId" TEXT NOT NULL,
    "category" "SeasonAwardCategory" NOT NULL,
    "membershipId" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "value" DOUBLE PRECISION,
    "votes" INTEGER,

    CONSTRAINT "SeasonAwardWinner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SeasonAwards_groupId_season_key" ON "SeasonAwards"("groupId", "season");

-- CreateIndex
CREATE UNIQUE INDEX "SeasonAwardsCategory_awardsId_category_key" ON "SeasonAwardsCategory"("awardsId", "category");

-- CreateIndex
CREATE UNIQUE INDEX "SeasonAwardsBallot_awardsId_voterId_key" ON "SeasonAwardsBallot"("awardsId", "voterId");

-- CreateIndex
CREATE INDEX "SeasonAwardsPick_candidateId_idx" ON "SeasonAwardsPick"("candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "SeasonAwardsPick_ballotId_category_candidateId_key" ON "SeasonAwardsPick"("ballotId", "category", "candidateId");

-- CreateIndex
CREATE INDEX "SeasonAwardWinner_membershipId_idx" ON "SeasonAwardWinner"("membershipId");

-- CreateIndex
CREATE UNIQUE INDEX "SeasonAwardWinner_awardsId_category_membershipId_key" ON "SeasonAwardWinner"("awardsId", "category", "membershipId");

-- AddForeignKey
ALTER TABLE "SeasonAwards" ADD CONSTRAINT "SeasonAwards_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwards" ADD CONSTRAINT "SeasonAwards_openedById_fkey" FOREIGN KEY ("openedById") REFERENCES "Membership"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardsCategory" ADD CONSTRAINT "SeasonAwardsCategory_awardsId_fkey" FOREIGN KEY ("awardsId") REFERENCES "SeasonAwards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardsCategory" ADD CONSTRAINT "SeasonAwardsCategory_revealedById_fkey" FOREIGN KEY ("revealedById") REFERENCES "Membership"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardsBallot" ADD CONSTRAINT "SeasonAwardsBallot_awardsId_fkey" FOREIGN KEY ("awardsId") REFERENCES "SeasonAwards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardsBallot" ADD CONSTRAINT "SeasonAwardsBallot_voterId_fkey" FOREIGN KEY ("voterId") REFERENCES "Membership"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardsPick" ADD CONSTRAINT "SeasonAwardsPick_ballotId_fkey" FOREIGN KEY ("ballotId") REFERENCES "SeasonAwardsBallot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardsPick" ADD CONSTRAINT "SeasonAwardsPick_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Membership"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardWinner" ADD CONSTRAINT "SeasonAwardWinner_awardsId_fkey" FOREIGN KEY ("awardsId") REFERENCES "SeasonAwards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeasonAwardWinner" ADD CONSTRAINT "SeasonAwardWinner_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "Membership"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
