-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "isArchived" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Customer_userId_isArchived_idx" ON "Customer"("userId", "isArchived");
