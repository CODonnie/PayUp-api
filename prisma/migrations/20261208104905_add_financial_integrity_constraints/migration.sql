-- DropIndex
DROP INDEX "Wallet_userId_idx";

-- Add financial integrity constraints
ALTER TABLE "Wallet"
ADD CONSTRAINT "Wallet_balance_nonnegative_check"
CHECK ("balance" >= 0);

ALTER TABLE "LedgerEntry"
ADD CONSTRAINT "LedgerEntry_amount_positive_check"
CHECK ("amount" > 0);