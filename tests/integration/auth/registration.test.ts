import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";

import { app } from "../../../src/app.js";
import { prisma } from "../../../src/database/prisma.js";
import {comparePassword } from "../../../src/shared/security/password.js";

const createdEmails: string[] = [];

describe("POST /api/v1/auth/register", () => {
    afterEach(async () => {
        if (createdEmails.length > 0) {
            await prisma.user.deleteMany({
                where: {
                    email: {
                        in: createdEmails,
                    },
                },
            });

            createdEmails.length = 0;
        }
    });

    it("should register a new user successfully", async () => {
        const email = `register-${randomUUID()}@example.com`;
        createdEmails.push(email);

        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                firstName: "Donald",
                lastName: "Ordu",
                email,
                password: "SecurePassword123!",
            });

        expect(response.status).toBe(201);
        expect(response.body.message).toBe("Account created successfully");

        expect(response.body.data.user).toMatchObject({
            firstName: "Donald",
            lastName: "Ordu",
            email,
            status: "ACTIVE",
            role: "USER",
        });

        expect(response.body.data.user.id).toBeDefined();
        expect(response.body.data.user.createdAt).toBeDefined();
    });

    it("should store a hashed password instead of the plain-text password", async () => {
        const email = `password-${randomUUID()}@example.com`;
        const password = "SecurePassword123!";

        createdEmails.push(email);

        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                firstName: "Donald",
                lastName: "Ordu",
                email,
                password,
            });

        expect(response.status).toBe(201);

        const user = await prisma.user.findUnique({
            where: { email },
        });

        expect(user).not.toBeNull();
        expect(user!.passwordHash).not.toBe(password);

        expect(
            await comparePassword(password, user!.passwordHash),
        ).toBe(true);
    });

    it("should never expose the password hash in the response", async () => {
        const email = `response-${randomUUID()}@example.com`;
        createdEmails.push(email);

        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                firstName: "Donald",
                lastName: "Ordu",
                email,
                password: "SecurePassword123!",
            });

        expect(response.status).toBe(201);
        expect(response.body.data.user).not.toHaveProperty("passwordHash");
        expect(JSON.stringify(response.body)).not.toContain(
            "passwordHash",
        );
    });

    it("should reject duplicate email addresses", async () => {
        const email = `duplicate-${randomUUID()}@example.com`;
        createdEmails.push(email);

        const payload = {
            firstName: "Donald",
            lastName: "Ordu",
            email,
            password: "SecurePassword123!",
        };

        const firstResponse = await request(app)
            .post("/api/v1/auth/register")
            .send(payload);

        const secondResponse = await request(app)
            .post("/api/v1/auth/register")
            .send(payload);

        expect(firstResponse.status).toBe(201);
        expect(secondResponse.status).toBe(409);

        expect(secondResponse.body.error).toEqual({
            code: "EMAIL_ALREADY_EXISTS",
            message: "An account with this email already exists",
        });
    });

    it("should reject an invalid email address", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                firstName: "Donald",
                lastName: "Ordu",
                email: "invalid-email",
                password: "SecurePassword123!",
            });

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject passwords shorter than 12 characters", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                firstName: "Donald",
                lastName: "Ordu",
                email: `short-${randomUUID()}@example.com`,
                password: "short123",
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toEqual({
            code: "VALIDATION_ERROR",
            message: "Password must contain at least 12 characters",
        });
    });

    it("should not allow users to assign themselves an elevated role", async () => {
        const email = `role-${randomUUID()}@example.com`;
        createdEmails.push(email);

        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                firstName: "Donald",
                lastName: "Ordu",
                email,
                password: "SecurePassword123!",
                role: "ADMIN",
            });

        expect(response.status).toBe(201);
        expect(response.body.data.user.role).toBe("USER");

        const user = await prisma.user.findUnique({
            where: { email },
        });

        expect(user?.role).toBe("USER");
    });
});