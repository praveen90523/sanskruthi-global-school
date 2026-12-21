import { app } from "./app.js";
import { settingsEnv as env } from "./config/env.js";
import { checkDatabase, closeDatabase } from "./config/database.js";

try {
  await checkDatabase();
  console.log("MySQL connection and migration tracking verified.");
} catch {
  if (env.NODE_ENV === "production") {
    await closeDatabase();
    throw new Error("Cannot start the production API until MySQL and migrations are ready.");
  }
  console.warn("Database unavailable or migrations pending. Development readiness will return 503.");
}

const server = app.listen(env.PORT, env.HOST, () => {
  console.log(`School API listening on ${env.HOST}:${env.PORT}`);
});

server.once("error", async error => {
  console.error("Could not start the school API:", (error as NodeJS.ErrnoException).code ?? "listener error");
  await closeDatabase();
  process.exitCode = 1;
});

let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  const deadline = setTimeout(() => server.closeAllConnections(), 10_000);
  deadline.unref();
  server.close(async () => {
    try { await closeDatabase(); }
    catch { process.exitCode = 1; }
    finally { clearTimeout(deadline); }
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
