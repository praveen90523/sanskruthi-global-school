import { Router } from "express";
import { z } from "zod";
import { healthRouter } from "./health.js";
import { checkDatabase } from "../config/database.js";
import { authenticate, requireOrigin, requirePermission, type Session } from "../services/auth.js";
import { dashboard } from "../services/dashboard.js";
import { ApiError, send } from "../utils/api.js";
import { usersRoutes, profileRoutes } from "./admin/accounts.routes.js";
import { authRoutes } from "./admin/auth.routes.js";
import { contentRoutes } from "./admin/content.routes.js";
import { enquiryRoutes } from "./admin/enquiries.routes.js";
import { mediaRoutes } from "./media.js";
import { siteRoutes } from "./public/site.routes.js";
import { galleryCategoryRoutes } from "./admin/taxonomy.routes.js";
import { query } from "../repositories/database.js";

export const routes = Router();

routes.use(healthRouter);
routes.use("/api", healthRouter);
routes.get("/api/ready", async (_request, response) => {
  try { await checkDatabase(); }
  catch { throw new ApiError(503, "Database unavailable or migrations pending."); }
  send(response, { status: "ready" });
});
routes.use("/api/public", requireOrigin, siteRoutes);

const admin = Router();
admin.use(requireOrigin);
admin.use("/auth", authRoutes);
admin.use(authenticate);
admin.get("/dashboard", requirePermission("dashboard", "read"), async (request, response) => send(response, await dashboard((response.locals.session as Session).account, request.query.view === "summary")));
admin.get("/activity-logs", requirePermission("activity-logs", "read"), async (request, response) => {
  const { page, limit } = z.object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
  }).parse(request.query);
  const rows = await query<{ id: string; admin_id: string | null; resource: string; record_id: string | null; action: string; created_at: Date }>(
    "SELECT CAST(id AS CHAR) AS id, admin_id, resource, record_id, action, created_at FROM audit_logs ORDER BY audit_logs.id DESC LIMIT ? OFFSET ?",
    [limit + 1, (page - 1) * limit]);
  send(response, { entries: rows.slice(0, limit), page, limit, hasMore: rows.length > limit });
});
admin.use("/admissions", enquiryRoutes("admissions"));
admin.use("/contact-enquiries", enquiryRoutes("contact-enquiries"));
admin.use("/media", mediaRoutes(false));
admin.use("/users", usersRoutes);
admin.use("/profile", profileRoutes);
admin.use("/gallery/categories", galleryCategoryRoutes);
admin.use(contentRoutes);
routes.use("/api/admin", admin);
