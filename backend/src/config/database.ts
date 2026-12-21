import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";
import { readFileSync } from "node:fs";
import { settingsEnv as env } from "./env.js";
import { ApiError } from "../utils/api.js";

export function databaseOptions() {
  if (!env.DB_USER || env.DB_PASSWORD === undefined || (env.NODE_ENV === "production" && env.DB_USER.toLowerCase() === "root")) {
    throw new ApiError(503, "A dedicated MySQL account must be configured.");
  }
  const ssl = env.DB_TLS === "verify-identity" ? {
    rejectUnauthorized: true,
    verifyIdentity: true,
    minVersion: "TLSv1.2",
    ca: env.DB_TLS_CA_FILE ? readFileSync(env.DB_TLS_CA_FILE, "utf8") : undefined,
  } : undefined;
  return { host: env.DB_HOST, port: env.DB_PORT, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME, timezone: "Z", charset: "utf8mb4", connectTimeout: 5000, ssl };
}

const requiredMigrations = [
  "001_foundation.sql", "002_enquiries.sql", "003_content.sql", "004_taxonomy.sql",
  "005_contact_enquiry_workflow.sql", "006_admission_enquiry_workflow.sql", "007_admission_dropdown_columns.sql",
  "008_contact_retry.sql", "009_session_activity.sql",
];

let connectionPool: Pool | undefined;
export function pool() {
  return connectionPool ??= mysql.createPool({ ...databaseOptions(), waitForConnections: true, connectionLimit: 10, queueLimit: 50,
    typeCast(field, next) {
      if (field.name !== "fields" && field.name !== "published_fields") return next();
      const text = field.string();
      return text === null ? null : JSON.parse(text);
    },
  });
}

export async function checkDatabase() {
  const connection = await pool().getConnection();
  try {
    await connection.ping();
    const markers = requiredMigrations.map(() => "?").join(", ");
    const [applied] = await connection.execute<RowDataPacket[]>("SELECT name FROM schema_migrations WHERE name IN (" + markers + ")", requiredMigrations);
    if (applied.length !== requiredMigrations.length) throw new ApiError(503, "Database migrations are pending.");
  } finally { connection.release(); }
}

export async function closeDatabase() {
  await connectionPool?.end();
  connectionPool = undefined;
}
