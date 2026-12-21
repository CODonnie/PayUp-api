import { prisma } from "../../database/prisma.js";
import type { RegisterInput } from "./users.validation.js";

export const findUserByEmail = async (email: string) => {
    return prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            passwordHash: true,
            status: true,
            role: true,
        },
    });
};

export const createUser = async (
    input: RegisterInput,
    passwordHash: string,
) => {
    return prisma.user.create({
        data: {
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            passwordHash,
        },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true,
            role: true,
            createdAt: true,
        }
    })
}