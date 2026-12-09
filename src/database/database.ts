import { prisma } from "./prisma.js";
import { logger } from "../config/logger.js"

export const connectionDatabase = async (): Promise<void> => {
    await prisma.$connect();

    logger.info("Database connection established successfully");
};

export const disconnectDatabase = async (): Promise<void> => {
    await prisma.$disconnect();

    logger.info("Database connection closed successfully");
};

export const checkDatabaseHealth = async (): Promise<void> => {
    await prisma.$queryRaw`SELECT 1`;
};