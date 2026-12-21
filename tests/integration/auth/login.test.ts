import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";

import { app } from "../../../src/app.js";
import { prisma } from "../../../src/database/prisma.js";
import { hashRefreshToken } from "../../../src/shared/security/refresh-token.js";

const createdUserIds: string[] = [];

const registerTestUser = async () => {
    const email = `login-${randomUUID()}@example.com`;
    const password = "SecurePassword123!";

    const response = await request(app)
        .post("/api/v1/auth/register")
        .send({
            firstName: "Test",
            lastName: "User",
            email,
            password,
        });

    expect(response.status).toBe(201);

    const userId = response.body.data.user.id as string;
    createdUserIds.push(userId);

    return { email, password, userId };
};

describe("POST /api/v1/auth/login", () => {
    afterEach(async () => {
        if (createdUserIds.length === 0) return;

        const sessions = await prisma.authSession.findMany({
            where: {
                userId: { in: createdUserIds },
            },
            select: { id: true },
        });

        const sessionIds = sessions.map((session) => session.id);

        if (sessionIds.length > 0) {
            await prisma.refreshToken.deleteMany({
                where: {
                    sessionId: { in: sessionIds },
                },
            });

            await prisma.authSession.deleteMany({
                where: {
                    id: { in: sessionIds },
                },
            });
        }

        await prisma.user.deleteMany({
            where: {
                id: { in: createdUserIds },
            },
        });

        createdUserIds.length = 0;
    });

    it("should log in successfully with valid credentials", async () => {
        const user = await registerTestUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: user.email,
                password: user.password,
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Login successful");

        expect(response.body.data.user).toMatchObject({
            id: user.userId,
            email: user.email,
            firstName: "Test",
            lastName: "User",
            role: "USER",
        });

        expect(response.body.data.tokens.accessToken).toBeDefined();
        expect(response.body.data.tokens.refreshToken).toBeDefined();

        expect(response.body.data.user).not.toHaveProperty("passwordHash");
    });

    it("should reject an incorrect password", async () => {
        const user = await registerTestUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: user.email,
                password: "WrongPassword123!",
            });

        expect(response.status).toBe(401);
        expect(response.body.error).toEqual({
            code: "INVALID_CREDENTIALS",
            message: "Invalid email or password",
        });
    });

    it("should reject an email that does not exist", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: `unknown-${randomUUID()}@example.com`,
                password: "SecurePassword123!",
            });

        expect(response.status).toBe(401);
        expect(response.body.error).toEqual({
            code: "INVALID_CREDENTIALS",
            message: "Invalid email or password",
        });
    });

    it("should reject suspended accounts", async () => {
        const user = await registerTestUser();

        await prisma.user.update({
            where: { id: user.userId },
            data: { status: "SUSPENDED" },
        });

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: user.email,
                password: user.password,
            });

        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("ACCOUNT_UNAVAILABLE");
    });

    it("should persist the session and hashed refresh token", async () => {
        const user = await registerTestUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: user.email,
                password: user.password,
            });

        expect(response.status).toBe(200);

        const refreshToken = response.body.data.tokens.refreshToken;
        const expectedHash = hashRefreshToken(refreshToken);

        const session = await prisma.authSession.findFirst({
            where: { userId: user.userId },
            include: { refreshTokens: true },
        });

        expect(session).not.toBeNull();
        expect(session!.revokedAt).toBeNull();
        expect(session!.expiresAt.getTime()).toBeGreaterThan(Date.now());

        expect(session!.refreshTokens).toHaveLength(1);

        expect(session!.refreshTokens[0]!.tokenHash).toBe(expectedHash);
        expect(session!.refreshTokens[0]!.tokenHash).not.toBe(refreshToken);
    });

    it("should reject an empty password", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "test@example.com",
                password: "",
            });

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
});