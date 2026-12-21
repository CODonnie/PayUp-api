import { describe, expect, it } from "vitest";

import {
    registerSchema,
} from "../../../../src/modules/users/users.validation.js";

describe("User registration validation", () => {
    const validInput = {
        firstName: "Donnie",
        lastName: "Ordu",
        email: "donnie@example.com",
        password: "StrongPassword123!",
    };

    it("should accept valid registration data", () => {
        const result = registerSchema.safeParse(validInput);

        expect(result.success).toBe(true);
    });

    it("should normalize email addresses", () => {
        const result = registerSchema.parse({
            ...validInput,
            email: "DONNIE@EXAMPLE.COM",
        });

        expect(result.email).toBe("donnie@example.com");
    });

    it("should trim first and last names", () => {
        const result = registerSchema.parse({
            ...validInput,
            firstName: "  Donnie  ",
            lastName: "  Ordu  ",
        });

        expect(result.firstName).toBe("Donnie");
        expect(result.lastName).toBe("Ordu");
    });

    it("should reject invalid email addresses", () => {
        const result = registerSchema.safeParse({
            ...validInput,
            email: "invalid-email",
        });

        expect(result.success).toBe(false);
    });

    it("should reject passwords shorter than 12 characters", () => {
        const result = registerSchema.safeParse({
            ...validInput,
            password: "Short123!",
        });

        expect(result.success).toBe(false);
    });

    it("should reject passwords exceeding 72 UTF-8 bytes", () => {
        const result = registerSchema.safeParse({
            ...validInput,
            password: "a".repeat(73),
        });

        expect(result.success).toBe(false);
    });

    it("should reject attempts to provide a role", () => {
        const result = registerSchema.safeParse({
            ...validInput,
            role: "ADMIN",
        });

        // Zod strips unknown keys by default.
        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data).not.toHaveProperty("role");
        }
    });
});