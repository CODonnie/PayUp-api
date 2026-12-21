import { randomUUID } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

import { env } from "../../config/env.js";

export type UserRole = "USER" | "MERCHANT" | "ADMIN";

export interface AccessTokenPayload {
    userId: string;
    sessionId: string;
    role: UserRole;
}

const JWT_ALGORITHM = "HS256";

const JWT_SECRET = new TextEncoder().encode(
    env.JWT_ACCESS_TOKEN_SECRET,
);

export const generateAccessToken = async (
    payload: AccessTokenPayload,
): Promise<string> => {
    return new SignJWT({
        role: payload.role,
        sid: payload.sessionId,
    })
        .setProtectedHeader({ alg: JWT_ALGORITHM })
        .setSubject(payload.userId)
        .setJti(randomUUID())
        .setIssuer(env.JWT_ISSUER)
        .setAudience(env.JWT_AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(
            `${env.JWT_ACCESS_TOKEN_TTL_SECONDS}s`,
        )
        .sign(JWT_SECRET);
};

export const verifyAccessToken = async (token: string) => {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
        algorithms: [JWT_ALGORITHM],
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
    });

    if (
        typeof payload.sub !== "string" ||
        typeof payload.sid !== "string" ||
        typeof payload.role !== "string" ||
        !["USER", "MERCHANT", "ADMIN"].includes(payload.role)
    ) {
        throw new Error("Invalid access token payload");
    }

    return {
        userId: payload.sub,
        sessionId: payload.sid,
        role: payload.role as UserRole,
    };
};