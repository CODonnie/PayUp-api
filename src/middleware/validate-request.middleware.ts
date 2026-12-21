import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import { AppError } from "../shared/errors/app-error.js";

export const validateBody = (schema: ZodType): RequestHandler => {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const message =
                result.error.issues[0]?.message ?? "Invalid request";

            return next(
                new AppError(message, 400, "VALIDATION_ERROR"),
            );
        }

        req.body = result.data;
        next();
    };
};