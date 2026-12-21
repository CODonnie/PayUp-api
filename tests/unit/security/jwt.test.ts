import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { env } from "../../../src/config/env.js";

import {
    generateAccessToken,
    verifyAccessToken,
} from "../../../src/shared/security/jwt.js";

describe("JWT security", () => {
    const payload = {
        userId: "550e8400-e29b-41d4-a716-446655440000",
        sessionId: "650e8400-e29b-41d4-a716-446655440000",
        role: "USER" as const,
    };

    it("should generate an access token", async () => {
        const token = await generateAccessToken(payload);

        expect(token).toBeTruthy();
        expect(token.split(".")).toHaveLength(3);
    });

    it("should verify a valid access token", async () => {
        const token = await generateAccessToken(payload);

        const result = await verifyAccessToken(token);

        expect(result).toEqual(payload);
    });

    it("should reject an invalid token", async () => {
        await expect(
            verifyAccessToken("invalid.token.value"),
        ).rejects.toThrow();
    });

    it("should reject a modified token", async () => {
        const token = await generateAccessToken(payload);

        const [header, body, signature] = token.split(".");

        const modifiedSignature =
            `${signature![0] === "A" ? "B" : "A"}${signature!.slice(1)}`;

        const modifiedToken = `${header}.${body}.${modifiedSignature}`;

        await expect(
            verifyAccessToken(modifiedToken),
        ).rejects.toThrow();
    });

    it("should reject a token signed with another secret", async () => {
        const wrongSecret = new TextEncoder().encode(
            "a-different-secret-that-is-long-enough-for-hs256",
        );

        const token = await new SignJWT({
            role: payload.role,
            sid: payload.sessionId,
        })
            .setProtectedHeader({ alg: "HS256" })
            .setSubject(payload.userId)
            .setIssuer("payup-api")
            .setAudience("payup-clients")
            .setExpirationTime("15m")
            .sign(wrongSecret);

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow();
    });

    it("should reject a token without a session ID", async () => {
        const token = await new SignJWT({
            role: payload.role,
        })
            .setProtectedHeader({ alg: "HS256" })
            .setSubject(payload.userId)
            .setIssuer("payup-api")
            .setAudience("payup-clients")
            .setExpirationTime("15m")
            .sign(
                new TextEncoder().encode(
                    env?.JWT_ACCESS_TOKEN_SECRET,
                ),
            );

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow("Invalid access token payload");
    });
});