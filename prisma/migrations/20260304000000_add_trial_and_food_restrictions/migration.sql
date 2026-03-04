-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIAL', 'ACTIVE', 'EXPIRED');

-- AlterTable: add trial and food restriction fields to users
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "trialStartedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "trialEndsAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'TRIAL',
  ADD COLUMN IF NOT EXISTS "foodRestrictions" TEXT;

-- Backfill: existing users with active subscription get ACTIVE status
UPDATE "users"
SET "subscriptionStatus" = 'ACTIVE'
WHERE "subscriptionEndsAt" IS NOT NULL AND "subscriptionEndsAt" > NOW();

-- Backfill: existing users without subscription and no trial get EXPIRED
UPDATE "users"
SET "subscriptionStatus" = 'EXPIRED'
WHERE "subscriptionEndsAt" IS NULL
  AND "trialStartedAt" IS NULL
  AND "role" = 'USER';
