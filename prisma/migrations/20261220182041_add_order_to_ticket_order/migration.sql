-- AlterTable
ALTER TABLE "ticket_orders" ADD COLUMN     "orderId" UUID;

-- CreateIndex
CREATE INDEX "ticket_orders_orderId_idx" ON "ticket_orders"("orderId");

-- AddForeignKey
ALTER TABLE "ticket_orders" ADD CONSTRAINT "ticket_orders_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
