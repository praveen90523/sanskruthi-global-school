import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate, changePassword, clientSession, cookieOptions, login, logout, type Session } from "../../services/auth.js";
import { settingsEnv as env } from "../../config/env.js";
import { ApiError, send } from "../../utils/api.js";

export const authRoutes = Router();
const limit = rateLimit({ windowMs: 15 * 60_000, limit: 12, standardHeaders: "draft-8", legacyHeaders: false, message: { success: false, message: "Too many sign-in attempts. Try again later.", code: "RATE_LIMITED" } });

authRoutes.post("/login", limit, async (request, response) => {
  const { token, account } = await login(request.body);
  response.cookie(env.ADMIN_SESSION_COOKIE, token, { ...cookieOptions, maxAge: env.sessionSeconds * 1000 });
  send(response, clientSession(account));
});
authRoutes.post("/reset-password", limit, () => { throw new ApiError(503, "Email recovery is unavailable. Contact your school administrator."); });
authRoutes.get("/me", authenticate, (_request, response) => send(response, clientSession((response.locals.session as Session).account)));
authRoutes.post("/logout", authenticate, async (_request, response) => {
  await logout(response.locals.session as Session);
  response.clearCookie(env.ADMIN_SESSION_COOKIE, cookieOptions).sendStatus(204);
});

export const passwordRoute = [authenticate, async (request: import("express").Request, response: import("express").Response) => {
  await changePassword(response.locals.session as Session, request.body);
  response.clearCookie(env.ADMIN_SESSION_COOKIE, cookieOptions).sendStatus(204);
}];
authRoutes.patch("/change-password", ...passwordRoute);
