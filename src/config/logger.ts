import pino from "pino";
import { env } from "./env.js";

export const logger = pino({
    name: "payup-api",
    level: env.LOG_LEVEL,
    redact: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.headers.x-api-key",
    ],
});