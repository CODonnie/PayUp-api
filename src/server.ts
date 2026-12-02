import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

const PORT = env.PORT;

const server = app.listen(PORT, () => {
    logger.info(`Payup API is running on port ${PORT}`);
});

const shutdown = (signal: string): void => {
    logger.info({ signal }, "Shutdown signal received");

    server.close((error) => {
        if (error) {
            logger.error({ err: error }, "Error during server shutdown");
            process.exit(1);
        }

        logger.info("HTTP server closed successfully");
        process.exit(0);
    });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));