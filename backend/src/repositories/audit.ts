import type { PoolConnection } from "mysql2/promise";
import { execute } from "./database.js";

export function audit(connection: PoolConnection, admin: string | null, resource: string, id: string | null, action: string) {
  return execute("INSERT INTO audit_logs (admin_id, resource, record_id, action) VALUES (?, ?, ?, ?)", [admin, resource, id, action], connection);
}
