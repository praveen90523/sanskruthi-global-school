import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { databaseOptions } from "../src/config/database.js";

const directory = resolve("database/migrations");
let connection: Awaited<ReturnType<typeof mysql.createConnection>> | undefined;
try {
  const options = databaseOptions();
  connection = await mysql.createConnection(options);
  const lockKey = "sgs-migrate:" + createHash("sha256").update(options.database).digest("hex").slice(0, 32);
  const [[{ acquired }]] = await connection.execute<(RowDataPacket & { acquired: number })[]>("SELECT GET_LOCK(?, 10) AS acquired", [lockKey]);
  if (acquired !== 1) throw new Error("Could not obtain the schema migration lock.");
  await connection.query("CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(160) PRIMARY KEY, checksum CHAR(64) NOT NULL, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)");
  for (const name of (await readdir(directory)).filter(file => /^\d+_[\w]+\.sql$/.test(file)).sort()) {
    const source = await readFile(join(directory, name), "utf8");
    const checksum = createHash("sha256").update(source.replace(/\r\n/g, "\n")).digest("hex");
    const [existing] = await connection.execute<(RowDataPacket & { checksum: string })[]>("SELECT checksum FROM schema_migrations WHERE name = ?", [name]);
    if (existing[0]) {
      if (existing[0].checksum !== checksum) throw new Error("Applied migration changed: " + name);
      continue;
    }
    for (const statement of source.split(/;[ \t]*(?:\r?\n|$)/).map(part => part.trim()).filter(Boolean)) await connection.query(statement);
    await connection.execute("INSERT INTO schema_migrations (name, checksum) VALUES (?, ?)", [name, checksum]);
    console.log("Applied " + name);
  }
} catch (error) {
  const code = (error as NodeJS.ErrnoException).code;
  const message = error instanceof Error ? error.message : "";
  const detail = message.startsWith("Applied migration changed:") || message === "Could not obtain the schema migration lock." ? message : code ?? "Check the configured database and migration permissions.";
  console.error("Migration failed:", detail);
  process.exitCode = 1;
} finally {
  await connection?.end();
}
