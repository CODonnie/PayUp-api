import bcrypt from "bcrypt";
import { env } from "../../config/env.js";

const BCRYPT_MAX_BYTES = 72;

const validatePasswordLength = (password: string): void => {
    if (Buffer.byteLength(password, "utf8") > BCRYPT_MAX_BYTES) {
        throw new Error("Password exceeds the maximum supported length");
    }
};

export const hashPassword = async (
    password: string,
): Promise<string> => {
    validatePasswordLength(password);

    return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
};

export const comparePassword = async (
    password: string,
    passwordHash: string,
): Promise<boolean> => {
    validatePasswordLength(password);

    return bcrypt.compare(password, passwordHash);
};