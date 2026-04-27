-- CreateTable
CREATE TABLE "CustomerTouchpoint" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "orderId" TEXT,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "kanal" "Channel" NOT NULL DEFAULT 'WhatsApp',
    "direction" TEXT NOT NULL DEFAULT 'outbound',
    "source" TEXT NOT NULL DEFAULT 'manual',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomerTouchpoint_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CustomerTouchpoint_userId_customerId_createdAt_idx" ON "CustomerTouchpoint"("userId", "customerId", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerTouchpoint_orderId_idx" ON "CustomerTouchpoint"("orderId");

-- AddForeignKey
ALTER TABLE "CustomerTouchpoint" ADD CONSTRAINT "CustomerTouchpoint_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerTouchpoint" ADD CONSTRAINT "CustomerTouchpoint_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerTouchpoint" ADD CONSTRAINT "CustomerTouchpoint_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;
