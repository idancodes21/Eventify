-- CreateEnum
CREATE TYPE "PaymentAccountStatus" AS ENUM ('PENDING', 'CONNECTED', 'DISCONNECTED', 'REQUIRES_ACTION');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('FREE', 'TICKETED');

-- AlterTable
ALTER TABLE "events" ADD COLUMN     "type" "EventType" NOT NULL DEFAULT 'FREE';

-- CreateTable
CREATE TABLE "payment_accounts" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "providerAccountId" TEXT,
    "status" "PaymentAccountStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "payment_accounts_userId_idx" ON "payment_accounts"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "payment_accounts_userId_provider_key" ON "payment_accounts"("userId", "provider");

-- CreateIndex
CREATE INDEX "events_type_idx" ON "events"("type");

-- AddForeignKey
ALTER TABLE "payment_accounts" ADD CONSTRAINT "payment_accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
