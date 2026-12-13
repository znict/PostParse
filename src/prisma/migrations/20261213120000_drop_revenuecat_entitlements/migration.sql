-- DropIndex
DROP INDEX "Subscription_revenueCatAppUserId_key";

-- AlterTable
ALTER TABLE "Subscription" DROP COLUMN "revenueCatActive",
DROP COLUMN "revenueCatAppUserId",
DROP COLUMN "revenueCatPeriodEnd";

