-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "city" TEXT,
ADD COLUMN     "preferredContact" "Channel" NOT NULL DEFAULT 'Instagram',
ADD COLUMN     "segment" TEXT NOT NULL DEFAULT 'Новый',
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "vip" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "monthlyProfitGoal" INTEGER NOT NULL DEFAULT 450000,
ADD COLUMN     "profitMarginPercent" INTEGER NOT NULL DEFAULT 35;
