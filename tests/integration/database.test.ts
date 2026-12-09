import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

import { prisma } from "../../src/database/prisma.js";

describe("Database integration", () => {
    beforeAll(async () => {
        await prisma.$connect();
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it("should connect to PostgreSQL and execute a query", async () => {
        const result = await prisma.$queryRaw<{ result: number }[]>`SELECT 1 AS result`;

        expect(result).toEqual([{ result: 1 }]);
    });

    it("should create a user and their wallet successfully", async () => {
        const email = `integration-${randomUUID()}@payup.test`;

        let userId: string | undefined;

        try {
            const user = await prisma.user.create({
                data: {
                    firstName: "Integration",
                    lastName: "Test",
                    email,
                    passwordHash: "test-password-hash",
                },
            });

            userId = user.id;

            const wallet = await prisma.wallet.create({
                data: {
                    userId: user.id,
                    currency: "NGN",
                },
            });

            const savedWallet = await prisma.wallet.findUnique({
                where: {
                    id: wallet.id,
                },
                include: {
                    user: true,
                },
            });

            expect(savedWallet).not.toBeNull();
            expect(savedWallet?.balance).toBe(0n);
            expect(savedWallet?.currency).toBe("NGN");
            expect(savedWallet?.user.email).toBe(email);
        } finally {
            if (userId) {
                await prisma.wallet.deleteMany({
                    where: { userId },
                });

                await prisma.user.delete({
                    where: { id: userId },
                });
            }
        }
    });

    describe("Database constraints", () => {
        let userId: string;
        let walletId: string;
        let transactionId: string;

        beforeAll(async () => {
            const user = await prisma.user.create({
                data: {
                    firstName: "Constraint",
                    lastName: "Test",
                    email: `constraint-${randomUUID()}@payup.test`,
                    passwordHash: "test-password-hash",
                },
            });

            userId = user.id;

            const wallet = await prisma.wallet.create({
                data: {
                    userId,
                    currency: "NGN",
                },
            });

            walletId = wallet.id;

            const transaction = await prisma.ledgerTransaction.create({
                data: {
                    reference: `TEST-${randomUUID()}`,
                    type: "TRANSFER",
                    initiatedById: userId,
                },
            });

            transactionId = transaction.id;
        });

        afterAll(async () => {
            await prisma.ledgerEntry.deleteMany({
                where: { transactionId },
            });

            await prisma.ledgerTransaction.deleteMany({
                where: { id: transactionId },
            });

            await prisma.wallet.deleteMany({
                where: { userId },
            });

            await prisma.user.deleteMany({
                where: { id: userId },
            });
        });

        it("should reject duplicate user emails", async () => {
            await expect(
                prisma.user.create({
                    data: {
                        firstName: "Duplicate",
                        lastName: "User",
                        email: (
                            await prisma.user.findUniqueOrThrow({
                                where: { id: userId },
                            })
                        ).email,
                        passwordHash: "test-password-hash",
                    },
                }),
            ).rejects.toMatchObject({
                code: "P2002",
            });
        });

        it("should reject duplicate wallets for the same user and currency", async () => {
            await expect(
                prisma.wallet.create({
                    data: {
                        userId,
                        currency: "NGN",
                    },
                }),
            ).rejects.toMatchObject({
                code: "P2002",
            });
        });

        it("should reject negative wallet balances", async () => {
            await expect(
                prisma.wallet.update({
                    where: { id: walletId },
                    data: { balance: -100n },
                }),
            ).rejects.toThrow(/23514/);
        });

        it("should reject zero-value ledger entries", async () => {
            await expect(
                prisma.ledgerEntry.create({
                    data: {
                        transactionId,
                        walletId,
                        direction: "DEBIT",
                        amount: 0n,
                    },
                }),
            ).rejects.toThrow(/23514/);
        });
    });
});