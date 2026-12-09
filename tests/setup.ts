import dotenv from "dotenv";

dotenv.config({
    path: ".env.test",
    override: true,
});

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing from the test environment");
}

const databaseName = new URL(databaseUrl).pathname.replace(/^\/+/, "");

if (process.env.NODE_ENV !== "test") {
    throw new Error("Test must run with NODE_ENV=test");
}

if (databaseName !== "payup_test") {
    throw new Error(
        "Database safety check failed: tests must use the payup_test database",
    );
}