import express from "express";
import { requestLogger } from "./middleware/request-logger.middleware.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";


const app = express();

// Global Middleware
app.use(requestLogger);
app.use(express.json({ limit: "16kb" }));

//Routes
app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "payup-api",
    });
});

// 404 and Error handler
app.use(notFoundMiddleware);
app.use(errorHandler);


export { app };