import pg from "pg";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
}

export const pool = new Pool({
    connectionString,
    max: 10,
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL error:", error);
});
