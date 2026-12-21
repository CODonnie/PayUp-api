import { prisma } from "../../database/prisma.js";

interface CreateAuthSessionInput {
    sessionId: string;
    userId: string;
    refreshTokenHash: string;
    sessionExpiresAt: Date;
}

export const createAuthSession = async (
    input: CreateAuthSessionInput,
) => {
    return prisma.$transaction(async (tx) => {
        const session = await tx.authSession.create({
            data: {
                id: input.sessionId,
                userId: input.userId,
                expiresAt: input.sessionExpiresAt,
                refreshTokens: {
                    create: {
                        tokenHash: input.refreshTokenHash,
                        expiresAt: input.sessionExpiresAt,
                    },
                },
            },
            select: {
                id: true,
                userId: true,
                expiresAt: true,
            },
        });

        return session;
    });
};