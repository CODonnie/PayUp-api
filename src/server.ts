import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { connectionDatabase, disconnectDatabase } from "./database/database.js";

const port = env.PORT;

const startServer = async (): Promise<void> => {
    try {
        await connectionDatabase();

        const server = app.listen(port, () => {
            logger.info(`Payup API is running on port ${port}`);
        });

        const shutdown = (signal: string): void => {
            logger.info({ signal }, "Shutdown signal received");

            server.close(async (error) => {
                if (error) {
                    logger.error({ err: error }, "Error during server shutdown");
                    process.exit(1);
                }

                try {
                    await disconnectDatabase();

                    logger.info("HTTP server closed successfully");
                    process.exit(0);
                } catch (disconnectError) {
                    logger.error(
                        { err: disconnectError },
                        "Error closing database connection",
                    );

                    process.exit(1);
                }
            });
        };

        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));
    } catch (error) {
        logger.fatal({ err: error }, "Failed to start PayUp API");
        await disconnectDatabase().catch(() => undefined);
        process.exit(1);
    }
};

void startServer();