import express from "express";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";
import helmet from "helmet";
import { httpLogger } from "./middleware/http-logger.middleware.js";
import { checkDatabaseHealth } from "./database/database.js";
import authRouter from "./modules/auth/auth.routes.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());

// Global Middleware
app.use(httpLogger);
app.use(express.json({ limit: "16kb" }));

//Routes
app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "payup-api",
    });
});

app.get("/ready", async (_req, res) => {
    try {
        await checkDatabaseHealth();

        res.status(200).json({
            status: "ready",
            service: "payup-api",
            dependencies: {
                database: "connected",
            },
        });
    } catch {
        res.status(503).json({
            status: "not_ready",
            service: "payup-api",
            dependencies: {
                database: "unavailable",
            },
        });
    }
});

app.use("/api/v1/auth", authRouter);

// 404 and Error handler
app.use(notFoundMiddleware);
app.use(errorHandler);


export { app };