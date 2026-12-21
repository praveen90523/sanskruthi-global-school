import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import type { CookieOptions, RequestHandler } from "express";
import { z } from "zod";
import { settingsEnv as env } from "../config/env.js";
import { execute, query, transaction } from "../repositories/database.js";
import { audit } from "../repositories/audit.js";
import { ApiError } from "../utils/api.js";

export const roles = ["Super Admin", "Content Manager", "Admission Manager"] as const;
export const emailSchema = z.string().trim().toLowerCase().max(254).email();
export const nameSchema = z.string().trim().min(1).max(160);
export const passwordSchema = z.string().min(12).refine(value => Buffer.byteLength(value) <= 72, "Use no more than 72 UTF-8 bytes.");
const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).refine(value => Buffer.byteLength(value) <= 72) });

export type Account = { id: string; name: string; email: string; role: typeof roles[number]; image: string | null; last_login: Date | null };
type Credentials = Account & { active: number; password_hash: string | null };
export type Session = { id: string; account: Account };

const admissionAccess = ["admissions:*", "contact-enquiries:*"];
const contentAccess = ["website/homepage:*", "website/about:*", "website/leadership:*", "website/academics:*", "website/facilities:*", "website/residential:*",
  "website/sports-clubs:*", "website/student-life:*", "website/testimonials:*",
  "news:*", "events:*", "gallery:*", "achievements:*", "notices:*", "documents/cbse-disclosure:*", "documents/fee-structure:*",
  "documents/academic-calendar:*", "documents/forms:*", "settings:read"];
export function permissions(role: Account["role"]) {
  if (role === "Super Admin") return ["*"];
  if (role !== "Admission Manager" && role !== "Content Manager") return [];
  return ["profile:*", "dashboard:read", ...(role === "Admission Manager" ? admissionAccess : contentAccess)];
}

export function can(account: Account, resource: string, action: string) {
  return permissions(account.role).some(value => value === "*" || value === resource + ":*" || value === resource + ":" + action);
}

export function clientSession(account: Account) {
  return { name: account.name, role: account.role, permissions: permissions(account.role) };
}

export const cookieOptions: CookieOptions = { httpOnly: true, sameSite: "lax", secure: env.NODE_ENV === "production", path: "/" };
const jwtOptions = { issuer: "sanskruti-school-api", audience: "sanskruti-school-admin" };
function secret() {
  if (!env.JWT_SECRET || Buffer.byteLength(env.JWT_SECRET) < 32) throw new ApiError(503, "Admin authentication is being configured.");
  return env.JWT_SECRET;
}

let dummyHash: Promise<string> | undefined;
export async function login(input: unknown) {
  const signingKey = secret();
  const { email, password } = loginSchema.parse(input);
  const [account] = await query<Credentials>("SELECT id, name, email, role, image, last_login, active, password_hash FROM admins WHERE email = ?", [email]);
  const hash = account?.password_hash ?? await (dummyHash ??= bcrypt.hash(randomUUID(), 12));
  const valid = await bcrypt.compare(password, hash);
  if (!account?.active || !account.password_hash || !valid) throw new ApiError(401, "Invalid email or password.");
  const id = randomUUID();
  await transaction(async connection => {
    const [current] = await query<Credentials>("SELECT active, password_hash FROM admins WHERE id = ? FOR UPDATE", [account.id], connection);
    if (!current?.active || current.password_hash !== account.password_hash) throw new ApiError(401, "Invalid email or password.");
    await execute("DELETE FROM admin_sessions WHERE admin_id = ? AND expires_at <= UTC_TIMESTAMP()", [account.id], connection);
    await execute("INSERT INTO admin_sessions (id, admin_id, expires_at, last_activity_at) VALUES (?, ?, ?, UTC_TIMESTAMP())", [id, account.id, new Date(Date.now() + env.sessionSeconds * 1000)], connection);
    await execute("UPDATE admins SET last_login = UTC_TIMESTAMP() WHERE id = ?", [account.id], connection);
    await audit(connection, account.id, "auth", account.id, "login");
  });
  return { account, token: jwt.sign({ sid: id }, signingKey, { ...jwtOptions, algorithm: "HS256", expiresIn: env.sessionSeconds, subject: account.id }) };
}

export const authenticate: RequestHandler = async (request, response, next) => {
  const token = request.cookies?.[env.ADMIN_SESSION_COOKIE];
  if (typeof token !== "string") throw new ApiError(401, "Authentication required.");
  const signingKey = secret();
  let payload;
  try { payload = jwt.verify(token, signingKey, { ...jwtOptions, algorithms: ["HS256"] }); }
  catch { throw new ApiError(401, "Your session has expired. Sign in again."); }
  if (typeof payload === "string" || typeof payload.sid !== "string" || typeof payload.sub !== "string") throw new ApiError(401, "Invalid session.");
  const [account] = await query<Account & { refresh_activity: number }>(`SELECT a.id, a.name, a.email, a.role, a.image, a.last_login,
    (s.last_activity_at IS NULL OR s.last_activity_at < UTC_TIMESTAMP() - INTERVAL 15 SECOND) AS refresh_activity
    FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
    WHERE s.id = ? AND a.id = ? AND a.active = TRUE AND s.expires_at > UTC_TIMESTAMP()
    AND COALESCE(s.last_activity_at, s.created_at) > UTC_TIMESTAMP() - INTERVAL ? MINUTE`, [payload.sid, payload.sub, env.SESSION_IDLE_MINUTES]);
  if (!account) throw new ApiError(401, "Your session has expired. Sign in again.");
  if (account.refresh_activity) {
    await execute("UPDATE admin_sessions SET last_activity_at = UTC_TIMESTAMP() WHERE id = ? AND admin_id = ? AND expires_at > UTC_TIMESTAMP() AND COALESCE(last_activity_at, created_at) > UTC_TIMESTAMP() - INTERVAL ? MINUTE",
      [payload.sid, payload.sub, env.SESSION_IDLE_MINUTES]);
  }
  response.locals.session = { id: payload.sid, account } satisfies Session;
  next();
};

export function requirePermission(resource: string, action: string): RequestHandler {
  return (_request, response, next) => {
    if (!can((response.locals.session as Session).account, resource, action)) throw new ApiError(403, "You do not have permission for this action.");
    next();
  };
}

export const requireOrigin: RequestHandler = (request, _response, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) { next(); return; }
  if (request.get("origin") !== env.frontendOrigin || request.get("x-sgs-request") !== "1") {
    throw new ApiError(403, "This request did not pass origin verification.");
  }
  next();
};

export async function logout(session: Session) {
  await transaction(async connection => {
    await execute("DELETE FROM admin_sessions WHERE id = ? AND admin_id = ?", [session.id, session.account.id], connection);
    await audit(connection, session.account.id, "auth", session.account.id, "logout");
  });
}

export async function changePassword(session: Session, input: unknown) {
  const { currentPassword, password } = z.object({ currentPassword: z.string().min(1).refine(value => Buffer.byteLength(value) <= 72), password: passwordSchema }).parse(input);
  const [current] = await query<Credentials>("SELECT password_hash FROM admins WHERE id = ?", [session.account.id]);
  if (!current?.password_hash || !await bcrypt.compare(currentPassword, current.password_hash)) throw new ApiError(400, "Current password is incorrect.");
  const hash = await bcrypt.hash(password, 12);
  await transaction(async connection => {
    const [locked] = await query<Credentials>("SELECT password_hash FROM admins WHERE id = ? AND active = TRUE FOR UPDATE", [session.account.id], connection);
    if (locked?.password_hash !== current.password_hash) throw new ApiError(409, "Your password changed. Sign in again.");
    await execute("UPDATE admins SET password_hash = ? WHERE id = ?", [hash, session.account.id], connection);
    await execute("DELETE FROM admin_sessions WHERE admin_id = ?", [session.account.id], connection);
    await audit(connection, session.account.id, "profile", session.account.id, "password_changed");
  });
}
