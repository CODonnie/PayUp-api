import type { ErrorRequestHandler } from "express";
import { AppError } from "../shared/errors/app-error.js";
import { logger } from "../config/logger.js";


function getParserError(error: unknown): AppError | undefined {
    if (typeof error !== "object" || error === null || !("type" in error)) {
        return undefined;
    }

    if (error.type === "entity.parse.failed") {
        return new AppError(
            "Request body contains invalid JSON",
            400,
            "INVALID_JSON",
        );
    }

    if (error.type === "entity.too.large") {
        return new AppError(
            "Request body is too large",
            413,
            "PAYLOAD_TOO_LARGE",
        );
    }

    return undefined;
}


export const errorHandler: ErrorRequestHandler = (
    error: unknown,
    _req,
    res,
    next,
): void => {
    if (res.headersSent) {
        next(error);
        return;
    }

    const parserError = getParserError(error);

    if (parserError){
        res.status(parserError.statusCode).json({
            error: {
                code: parserError.code,
                message: parserError.message,
            },
        });

        return;
    }

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            error: {
                code: error.code,
                message: error.message,
            },
        });

        return;
    }

    logger.error(
        { err: error },
        "Unhandled application error",
    );

    res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occured",
        },
    });
};