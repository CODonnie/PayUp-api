import type { Request, Response, NextFunction } from "express";

export function requestLogger(
    req: Request,
    res: Response,
    next: NextFunction,
): void {
    const startedAt = Date.now();

    console.log(`${req.method} ${req.originalUrl}`);

    res.on("finish", () => {
        const duration = Date.now() - startedAt;

        console.log(
            `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
        );
    });

    next();
}