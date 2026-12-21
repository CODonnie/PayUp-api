import { AppError } from "../../shared/errors/app-error.js";
import { hashPassword } from "../../shared/security/password.js";
import { createUser } from "./users.repository.js";
import type { RegisterInput } from "./users.validation.js";

const isUniqueConstraintError = (error: unknown): boolean => {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
    );
};

export const registerUser = async (input: RegisterInput) => {
    const passwordHash = await hashPassword(input.password);

    try {
        return await createUser(input, passwordHash);
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            throw new AppError(
                "An account with this email already exists",
                409,
                "EMAIL_ALREADY_EXISTS",
            );
        }

        throw error;
    }
};