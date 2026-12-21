import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { publicContent } from "../../services/content.js";
import { submitAdmission, submitContact } from "../../services/enquiries.js";
import { admissionOptions } from "../../services/admission-options.js";
import { mediaRoutes } from "../media.js";
import { z } from "zod";
import { ApiError, send, sendError } from "../../utils/api.js";
import { academicStreams, galleryCategories } from "../../services/taxonomy.js";

export const siteRoutes = Router();
const submissionLimit = () => rateLimit({ windowMs: 15 * 60_000, limit: 8, standardHeaders: "draft-8", legacyHeaders: false, message: { success: false, message: "Too many enquiries from this connection. Try again later.", code: "RATE_LIMITED" } });
siteRoutes.get("/content", async (_request, response) => send(response, await publicContent()));
siteRoutes.get("/content/:section", async (request, response) => send(response, await publicContent("website/" + request.params.section)));
siteRoutes.get("/academics/streams", async (_request, response) => send(response, await academicStreams()));
siteRoutes.get("/gallery/categories", async (_request, response) => send(response, await galleryCategories()));
for (const [path, resource] of Object.entries({ leadership: "website/leadership", academics: "website/academics", facilities: "website/facilities", residential: "website/residential", news: "news", events: "events", gallery: "gallery", achievements: "achievements", notices: "notices", settings: "settings" })) {
  siteRoutes.get("/" + path, async (_request, response) => send(response, await publicContent(resource)));
}
siteRoutes.get("/documents", async (_request, response) => send(response, (await publicContent()).filter(record => record.resource.startsWith("documents/"))));
siteRoutes.get("/documents/:id/download", async (request, response) => {
  const documentId = z.uuid().safeParse(request.params.id);
  if (!documentId.success) throw new ApiError(404, "Document not found.");
  const [document] = await publicContent(undefined, undefined, documentId.data);
  const pdf = document?.fields.pdf;
  const assetId = typeof pdf === "string" ? /^\/school-api\/public\/media\/([a-f0-9-]{36})$/i.exec(pdf)?.[1] : undefined;
  if (!z.uuid().safeParse(assetId).success) {
    throw new ApiError(404, "Document not found.");
  }
  response.redirect(302, "../../media/" + assetId + "/download");
});
for (const resource of ["news", "events"]) {
  siteRoutes.get("/" + resource + "/:slug", async (request, response) => {
    const [record] = await publicContent(resource, z.string().max(160).parse(request.params.slug));
    if (!record) throw new ApiError(404, "Record not found.");
    send(response, record);
  });
}
siteRoutes.use("/media", mediaRoutes(true));

siteRoutes.get("/admissions/options", async (_request, response) => send(response, await admissionOptions()));
async function saveEnquiry(response: Parameters<typeof send>[0], save: () => Promise<unknown>, message: string) {
  try {
    const data = await save();
    response.status(201).json({ success: true, message, data });
  } catch (error) {
    if (!(error instanceof z.ZodError)) throw error;
    sendError(response, 422, "Please check the information entered.", {
      errors: error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })),
    });
  }
}
siteRoutes.post("/admissions", submissionLimit(), (request, response) =>
  saveEnquiry(response, () => submitAdmission(request.body), "Your admission enquiry has been submitted successfully."));
siteRoutes.post("/contact", submissionLimit(), (request, response) =>
  saveEnquiry(response, () => submitContact(request.body), "Thank you! Your enquiry has been submitted successfully."));
