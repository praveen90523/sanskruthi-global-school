import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { audit } from "../../repositories/audit.js";
import { execute, query, transaction } from "../../repositories/database.js";
import { emailSchema, nameSchema, requirePermission, roles, type Account, type Session } from "../../services/auth.js";
import { ApiError, send } from "../../utils/api.js";
import { passwordRoute } from "./auth.routes.js";
import { upload } from "../../config/upload.js";
import { fileFields } from "../../services/content.js";
import { assetReference, referenceId, registerFile, removeFiles, storagePath } from "../../services/media.js";

type User = Account & { active: number; created_at: Date; password_hash?: string | null };
const select = "SELECT id, name, email, role, image, last_login, active, created_at FROM admins";
const format = (user: User) => ({ id: user.id, fields: { title: user.name, email: user.email, role: user.role, status: user.active ? "Active" : "Inactive", lastLogin: user.last_login?.toISOString() ?? "", date: user.created_at.toISOString().slice(0, 10), image: user.image ?? "" } });
const get = async (id: string) => {
  const [user] = await query<User>(select + " WHERE id = ?", [id]);
  if (!user) throw new ApiError(404, "Admin account not found.");
  return format(user);
};

export const usersRoutes = Router();
usersRoutes.get("/", requirePermission("users", "read"), async (_request, response) => send(response, (await query<User>(select + " ORDER BY name, id")).map(format)));
usersRoutes.get("/:id", requirePermission("users", "read"), async (request, response) => send(response, await get(z.uuid().parse(request.params.id))));
usersRoutes.post("/", requirePermission("users", "create"), async (request, response) => {
  const input = z.object({ title: nameSchema, email: emailSchema, role: z.enum(roles), status: z.enum(["Active", "Inactive"]).optional() }).strict().parse(request.body);
  const id = randomUUID();
  await transaction(async connection => {
    await execute("INSERT INTO admins (id, name, email, role, active) VALUES (?, ?, ?, ?, FALSE)", [id, input.title, input.email, input.role], connection);
    await audit(connection, (response.locals.session as Session).account.id, "users", id, "created");
  });
  send(response, await get(id), 201);
});
usersRoutes.patch("/:id", requirePermission("users", "update"), async (request, response) => {
  const id = z.uuid().parse(request.params.id);
  const actor = (response.locals.session as Session).account;
  const input = z.object({ title: nameSchema, email: emailSchema, role: z.enum(roles), status: z.enum(["Active", "Inactive"]) }).strict().parse(request.body);
  await transaction(async connection => {
    await query("SELECT name FROM roles WHERE name = 'Super Admin' FOR UPDATE", [], connection);
    const [user] = await query<User>("SELECT id, active, role, password_hash FROM admins WHERE id = ? FOR UPDATE", [id], connection);
    if (!user) throw new ApiError(404, "Admin account not found.");
    const active = input.status === "Active";
    if (id === actor.id && (!active || input.role !== actor.role)) throw new ApiError(422, "Your own role and account status cannot be changed here.");
    if (active && !user.password_hash) throw new ApiError(422, "Provision a password for the account before activating it.");
    if (user.active && user.role === "Super Admin" && (!active || input.role !== "Super Admin")) {
      const [other] = await query("SELECT id FROM admins WHERE role = 'Super Admin' AND active = TRUE AND id <> ? LIMIT 1 FOR UPDATE", [id], connection);
      if (!other) throw new ApiError(409, "The last active Super Admin cannot be deactivated or demoted.");
    }
    await execute("UPDATE admins SET name = ?, email = ?, role = ?, active = ? WHERE id = ?", [input.title, input.email, input.role, active, id], connection);
    if (!active || user.role !== input.role) await execute("DELETE FROM admin_sessions WHERE admin_id = ?", [id], connection);
    await audit(connection, actor.id, "users", id, "updated");
  });
  send(response, await get(id));
});
usersRoutes.post("/:id/reset-password", requirePermission("users", "reset"), () => { throw new ApiError(503, "Email recovery is unavailable. Use the local provisioning command."); });

export const profileRoutes = Router();
profileRoutes.get("/", requirePermission("profile", "read"), async (_request, response) => send(response, await get((response.locals.session as Session).account.id)));
profileRoutes.patch("/", requirePermission("profile", "update"), upload([{ key: "image", label: "Profile image", kind: "image" }]), async (request, response) => {
  const files = Object.values(request.files ?? {}).flat();
  const id = (response.locals.session as Session).account.id;
  const moved: string[] = [];
  let committed = false;
  try {
    const data = z.strictObject({ title: nameSchema, email: emailSchema, image: z.string().max(255).optional() })
      .parse(fileFields(request.body, Boolean(request.is("multipart/form-data"))));
    const unusedFile = await transaction(async connection => {
      const [account] = await query<{ image: string | null }>("SELECT image FROM admins WHERE id = ? FOR UPDATE", [id], connection);
      if (!account) throw new ApiError(404, "Admin account not found.");
      let image = account.image;
      if (files[0]) {
        image = assetReference(await registerFile(files[0], "image", "admin-profile", id, connection, moved));
      } else if (data.image === "") {
        image = null;
      } else if (data.image !== undefined && data.image !== account.image) {
        throw new ApiError(422, "Keep your existing profile image or upload a replacement.");
      }
      await execute("UPDATE admins SET name = ?, email = ?, image = ? WHERE id = ?", [data.title, data.email, image, id], connection);
      await audit(connection, id, "profile", id, "updated");
      const previous = account.image && image !== account.image ? referenceId(account.image) : undefined;
      if (!previous) return;
      const [asset] = await query<{ storage_key: string }>("SELECT storage_key FROM media_assets WHERE id = ? AND uploaded_by = ? AND storage_key LIKE 'images/admin-profile/%' FOR UPDATE", [previous, id], connection);
      if (!asset) return;
      await execute("DELETE FROM media_assets WHERE id = ?", [previous], connection);
      return storagePath(asset.storage_key);
    });
    committed = true;
    if (unusedFile) await removeFiles([unusedFile]);
  } finally {
    await removeFiles([...files.map(file => file.path), ...committed ? [] : moved]);
  }
  send(response, await get(id));
});
profileRoutes.patch("/password", ...passwordRoute);
