import { describe, expect, it } from "vitest";
import { comparePassword, hashPassword } from "../../../src/shared/security/password.js";

describe("Password security", () => {
    it("should hash a password successfully", async () => {
        const password = "SecurePassword123!";

        const passwordHash = await hashPassword(password);

        expect(passwordHash).not.toBe(password);
        expect(passwordHash).toMatch(/^\$2[aby]\$/);
    });

    it("should verify a correct password", async () => {
        const password = "SecurePassword123!";
        const passwordHash = await hashPassword(password);

        const result = await comparePassword(password, passwordHash);

        expect(result).toBe(true);
    });

    it("should reject an incorrect password", async () => {
        const passwordHash = await hashPassword("SecurePassword123!");

        const result = await comparePassword(
            "WrongPassword123!",
            passwordHash,
        );

        expect(result).toBe(false);
    });

    it("should reject passwords exceeding bcrypt's 72-byte limit", async () => {
        const password = "a".repeat(73);

        await expect(hashPassword(password)).rejects.toThrow(
            "Password exceeds the maximum supported length",
        );
    });
});