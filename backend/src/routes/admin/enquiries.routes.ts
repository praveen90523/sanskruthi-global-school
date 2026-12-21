import { Router } from "express";
import { z } from "zod";
import { requirePermission, type Session } from "../../services/auth.js";
import { detailEnquiry, exportAdmissions, listEnquiries, updateEnquiry, type EnquiryKind } from "../../services/enquiries.js";
import { send } from "../../utils/api.js";

export function enquiryRoutes(kind: EnquiryKind) {
  const router = Router();
  if (kind === "admissions") {
    router.get("/export", requirePermission(kind, "export"), async (request, response) => {
      const csv = await exportAdmissions(request.query, (response.locals.session as Session).account.id);
      response.attachment("admission-enquiries.csv").type("text/csv; charset=utf-8").send(csv);
    });
    router.get("/:id/followups", requirePermission(kind, "read"), async (request, response) => {
      const detail = await detailEnquiry(kind, request.params.id);
      send(response, detail.history?.filter(entry => entry.kind !== "status") ?? []);
    });
    router.post("/:id/followups", requirePermission(kind, "update"), async (request, response) => {
      const { note, communication, followUp } = z.strictObject({
        note: z.string().trim().min(1).max(4000),
        communication: z.enum(["phone", "email", "whatsapp", "campus_visit", "other"]).optional(),
        followUp: z.iso.date().optional(),
      }).parse(request.body);
      send(response, await updateEnquiry(kind, request.params.id, (response.locals.session as Session).account.id, { notes: note, communication, followUp }), 201);
    });
    router.get("/:id/history", requirePermission(kind, "read"), async (request, response) => {
      const detail = await detailEnquiry(kind, request.params.id);
      send(response, detail.history ?? []);
    });
  }
  router.get("/", requirePermission(kind, "read"), async (request, response) => response.json({ success: true, ...await listEnquiries(kind, request.query) }));
  router.get("/:id", requirePermission(kind, "read"), async (request, response) => send(response, await detailEnquiry(kind, request.params.id)));
  router.patch("/:id", requirePermission(kind, "update"), async (request, response) => send(response, await updateEnquiry(kind, request.params.id, (response.locals.session as Session).account.id, request.body)));
  for (const field of ["status", "notes"] as const) {
      router.patch("/:id/" + field, requirePermission(kind, "update"), async (request, response) => {
        const input = z.strictObject({ [field]: z.string() }).parse(request.body);
        send(response, await updateEnquiry(kind, request.params.id, (response.locals.session as Session).account.id, input));
      });
  }
  return router;
}
