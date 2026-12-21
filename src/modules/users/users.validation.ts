import { z } from "zod";

export const registerSchema = z.object({
    firstName: z
        .string()
        .trim()
        .min(1, "First name is required")
        .max(100, "First name cannot exceed 100 characters"),

    lastName: z
        .string()
        .trim()
        .min(1, "Last name is required")
        .max(100, "Last name cannot exceed 100 characters"),
    
    email: z
    .email("Please provide a valid email address")
    .trim()
    .toLowerCase(),

    password: z
    .string()
    .min(12, "Password must contain at least 12 characters")
    .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "password cannot exceed 72 bytes",
    ),
});

export type RegisterInput = z.infer<typeof registerSchema>;