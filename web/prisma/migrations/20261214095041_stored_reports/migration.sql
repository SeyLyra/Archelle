-- CreateTable
CREATE TABLE "Report" (
    "slug" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "archetype" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "analysis" JSONB NOT NULL,
    "email" TEXT,
    "emailsSent" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("slug")
);
