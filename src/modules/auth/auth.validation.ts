import { z } from "zod";

export const loginSchema = z.object({
    email: z
        .email("Please provide a valid email address")
        .trim()
        .toLowerCase(),

    password: z
        .string()
        .min(1, "Password is required")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes",
        ),
});

export type LoginInput = z.infer<typeof loginSchema>;