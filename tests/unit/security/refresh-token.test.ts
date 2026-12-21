import { describe, expect, it } from "vitest";
import {
    generateRefreshToken,
    hashRefreshToken,
} from "../../../src/shared/security/refresh-token.js";

describe("Refresh token security", () => {
    it("should generate a refresh token", () => {
        const token = generateRefreshToken();

        expect(token).toBeTruthy();
        expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    });

    it("should generate unique tokens", () => {
        const tokenOne = generateRefreshToken();
        const tokenTwo = generateRefreshToken();

        expect(tokenOne).not.toBe(tokenTwo);
    });

    it("should generate a token with sufficient length", () => {
        const token = generateRefreshToken();

        expect(token.length).toBeGreaterThanOrEqual(86);
    });

    it("should generate a SHA-256 hash", () => {
        const token = generateRefreshToken();
        const hash = hashRefreshToken(token);

        expect(hash).toMatch(/^[a-f0-9]{64}$/);
        expect(hash).not.toBe(token);
    });

    it("should generate the same hash for the same token", () => {
        const token = generateRefreshToken();

        const firstHash = hashRefreshToken(token);
        const secondHash = hashRefreshToken(token);

        expect(firstHash).toBe(secondHash);
    });

    it("should generate different hashes for different tokens", () => {
        const tokenOne = generateRefreshToken();
        const tokenTwo = generateRefreshToken();

        expect(hashRefreshToken(tokenOne))
            .not.toBe(hashRefreshToken(tokenTwo));
    });
});