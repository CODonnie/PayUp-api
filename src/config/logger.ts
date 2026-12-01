import pino from "pino";

export const logger = pino({
    name: "payup-api",
    level: process.env.LOG_LEVEL ?? "info",
    redact: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.headers.x-api-key",
    ],
});