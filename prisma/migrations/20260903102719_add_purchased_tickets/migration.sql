/*
  Warnings:

  - You are about to drop the column `checkedIn` on the `ticket_orders` table. All the data in the column will be lost.
  - You are about to drop the column `checkedInAt` on the `ticket_orders` table. All the data in the column will be lost.
  - You are about to drop the column `qrCode` on the `ticket_orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ticket_orders" DROP COLUMN "checkedIn",
DROP COLUMN "checkedInAt",
DROP COLUMN "qrCode";

-- CreateTable
CREATE TABLE "purchased_tickets" (
    "id" UUID NOT NULL,
    "ticketOrderId" UUID NOT NULL,
    "ticketCode" TEXT NOT NULL,
    "qrCode" TEXT,
    "checkedIn" BOOLEAN NOT NULL DEFAULT false,
    "checkedInAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchased_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "purchased_tickets_ticketCode_key" ON "purchased_tickets"("ticketCode");

-- CreateIndex
CREATE INDEX "purchased_tickets_ticketOrderId_idx" ON "purchased_tickets"("ticketOrderId");

-- CreateIndex
CREATE INDEX "purchased_tickets_checkedIn_idx" ON "purchased_tickets"("checkedIn");

-- AddForeignKey
ALTER TABLE "purchased_tickets" ADD CONSTRAINT "purchased_tickets_ticketOrderId_fkey" FOREIGN KEY ("ticketOrderId") REFERENCES "ticket_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
