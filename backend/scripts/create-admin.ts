import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { closeDatabase } from "../src/config/database.js";
import { execute, query, transaction } from "../src/repositories/database.js";
import { audit } from "../src/repositories/audit.js";
import { emailSchema, nameSchema, passwordSchema } from "../src/services/auth.js";

try {
  const email = emailSchema.parse(process.env.SGS_ADMIN_EMAIL);
  const name = nameSchema.parse(process.env.SGS_ADMIN_NAME);
  // Read the password from a pipe or concealed shell input. Keep passwords out of argument lists.
  if (process.stdin.isTTY) throw new Error("Pass the password through a concealed input pipe.");
  process.stdin.setEncoding("utf8");
  let input = "";
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 256) throw new Error("Password input is too long.");
  }
  const password = passwordSchema.parse(input.replace(/\r?\n$/, ""));
  const hash = await bcrypt.hash(password, 12);
  const provision = process.argv.includes("--activate-existing");
  const rotate = process.argv.includes("--rotate-existing");
  await transaction(async connection => {
    const [existing] = await query<{ id: string; password_hash: string | null }>("SELECT id, password_hash FROM admins WHERE email = ? FOR UPDATE", [email], connection);
    if (!existing && (provision || rotate)) throw new Error("The existing admin account was not found.");
    if (existing) {
      if (rotate) await execute("UPDATE admins SET password_hash = ? WHERE id = ?", [hash, existing.id], connection);
      else if (provision && !existing.password_hash) await execute("UPDATE admins SET password_hash = ?, active = TRUE WHERE id = ?", [hash, existing.id], connection);
      else throw new Error("An account with this email is already registered.");
      await execute("DELETE FROM admin_sessions WHERE admin_id = ?", [existing.id], connection);
      await audit(connection, null, "users", existing.id, rotate ? "password_rotated" : "activated");
      return;
    }
    await execute("INSERT INTO admins (id, name, email, password_hash, role, active) VALUES (?, ?, ?, ?, 'Super Admin', TRUE)", [randomUUID(), name, email, hash], connection);
  });
  console.log("Admin account provisioned.");
} catch {
  console.error("Could not provision the admin. Check MySQL access, migrations, account uniqueness, and the required name, email, and password.");
  process.exitCode = 1;
} finally { await closeDatabase(); }
