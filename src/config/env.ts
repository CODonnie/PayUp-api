import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "test", "production"])
        .default("development"),

    PORT: z.coerce
        .number()
        .int()
        .min(1)
        .max(65535)
        .default(3000),

    LOG_LEVEL: z
        .enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"])
        .default("info"),

    DATABASE_URL: z.string().url(),

    // Authentication
    JWT_ACCESS_TOKEN_SECRET: z.string().min(43),

    JWT_ISSUER: z.string().min(1).default("payup-api"),

    JWT_AUDIENCE: z.string().min(1).default("payup-clients"),

    JWT_ACCESS_TOKEN_TTL_SECONDS: z.coerce
        .number()
        .int()
        .min(60)
        .max(3600)
        .default(900),

    REFRESH_TOKEN_TTL_DAYS: z.coerce
        .number()
        .int()
        .min(1)
        .max(90)
        .default(30),

    BCRYPT_SALT_ROUNDS: z.coerce
        .number()
        .int()
        .min(10)
        .max(15)
        .default(12),

});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment configuration:");

    for (const issue of result.error.issues) {
        console.error(`- ${issue.path.join(".")}: ${issue.message}`);
    }

    process.exit(1);
}

export const env = result.data;