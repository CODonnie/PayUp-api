import { randomUUID } from "node:crypto";

import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/app-error.js";
import { comparePassword } from "../../shared/security/password.js";
import { generateAccessToken } from "../../shared/security/jwt.js";
import { generateRefreshToken, hashRefreshToken } from "../../shared/security/refresh-token.js";
import { findUserByEmail } from "../users/users.repository.js";
import { createAuthSession } from "./auth.repository.js";
import type { LoginInput } from "./auth.validation.js";

export const loginUser = async (input: LoginInput) => {
    const user = await findUserByEmail(input.email);

    if (!user) {
        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS",
        );
    }

    const passwordMatches = await comparePassword(
        input.password, user.passwordHash,
    );

    if (!passwordMatches) {
        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS",
        );
    }

    if (user.status !== "ACTIVE") {
        throw new AppError(
            "Your account is currently unavailable",
            403,
            "ACCOUNT_UNAVAILABLE",
        );
    }

    const sessionId = randomUUID();
    const refreshToken = generateRefreshToken();

    const now = new Date();

    const sessionExpiresAt = new Date(
        now.getTime() + 
        env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    );

    const accessToken = await generateAccessToken({
        userId: user.id,
        sessionId,
        role: user.role,
    });

    await createAuthSession({
        sessionId,
        userId: user.id,
        refreshTokenHash: hashRefreshToken(refreshToken),
        sessionExpiresAt,
    });

    return {
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        },
        tokens: {
            accessToken, 
            refreshToken,
        },
    };
};