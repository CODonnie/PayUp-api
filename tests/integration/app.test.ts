import { describe, it, expect } from "vitest";
import request from "supertest";

import { app } from "../../src/app.js";

describe("PayUp API HTTP infrastructure", () => {
    describe("GET /health", () => {
        it("should return 200 and the API health status", async () => {
            const response = await request(app).get("/health");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                status: "ok",
                service: "payup-api",
            });
        });

        it("should include a unique request ID", async () => {
            const firstResponse = await request(app).get("/health");
            const secondResponse = await request(app).get("/health");

            const firstRequestId = firstResponse.headers["x-request-id"];
            const secondRequestId = secondResponse.headers["x-request-id"];

            expect(firstRequestId).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
            );

            expect(secondRequestId).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
            );

            expect(firstRequestId).not.toBe(secondRequestId);
        });
    });

    describe("404 handling", () => {
        it("should return 404 for an unknown route", async () => {
            const response = await request(app).get("/does-not-exist");

            expect(response.status).toBe(404);
            expect(response.body).toEqual({
                error: {
                    code: "ROUTE_NOT_FOUND",
                    message: "Route GET /does-not-exist not found",
                },
            });
        });
    });

    describe("JSON parsing", () => {
        it("should return 400 for malformed JSON", async () => {
            const response = await request(app)
                .post("/health")
                .set("Content-Type", "application/json")
                .send("{ invalid json");

            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe("INVALID_JSON");
        });

        it("should return 413 for oversized JSON payloads", async () => {
            const oversizedPayload = {
                data: "a".repeat(17 * 1024),
            };

            const response = await request(app)
                .post("/health")
                .send(oversizedPayload);

            expect(response.status).toBe(413);

            expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
        });
    });

    describe("Security headers", () => {
        it("should include Helmet security headers", async () => {
            const response = await request(app).get("/health");

            expect(response.headers["x-content-type-options"]).toBe("nosniff");
            expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
            expect(response.headers["x-powered-by"]).toBeUndefined();
        });
    });
});