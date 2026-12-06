ALTER TABLE "Subscription"
ADD COLUMN "revenueCatAppUserId" TEXT,
ADD COLUMN "revenueCatActive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "revenueCatPeriodEnd" TIMESTAMP(3);

CREATE UNIQUE INDEX "Subscription_revenueCatAppUserId_key" ON "Subscription"("revenueCatAppUserId");
