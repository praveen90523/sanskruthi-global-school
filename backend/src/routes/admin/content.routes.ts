import { Router } from "express";
import { upload } from "../../config/upload.js";
import { deleteContent, fileFields, listContent, registry, saveContent } from "../../services/content.js";
import { can, requirePermission, type Session } from "../../services/auth.js";
import { removeFiles } from "../../services/media.js";
import { ApiError, send } from "../../utils/api.js";
import { query } from "../../repositories/database.js";
import { z } from "zod";

export const contentRoutes = Router();
for (const [resource, definition] of registry) {
  const router = Router();
  const receiveFiles = upload(definition.fields);
  router.get("/", requirePermission(resource, "read"), async (_request, response) => send(response, await listContent(resource)));

  const save = async (request: import("express").Request, response: import("express").Response) => {
    const files = Object.values(request.files ?? {}).flat();
    let fields: unknown;
    try { fields = fileFields(request.body, Boolean(request.is("multipart/form-data"))); }
    catch (error) { await removeFiles(files.map(file => file.path)); throw error; }
    const actor = (response.locals.session as Session).account.id;
    send(response, await saveContent(resource, request.params.id, actor, fields, files), request.method === "POST" ? 201 : 200);
  };
  if (definition.single) {
    router.patch("/", requirePermission(resource, "update"), receiveFiles, save);
  } else {
    router.get("/:id", requirePermission(resource, "read"), async (request, response) => send(response, await listContent(resource, request.params.id)));
    router.post("/", requirePermission(resource, "create"), receiveFiles, save);
    router.patch("/:id", requirePermission(resource, "update"), receiveFiles, save);
    router.delete("/:id", requirePermission(resource, "delete"), async (request, response) => {
      await deleteContent(resource, request.params.id, (response.locals.session as Session).account.id);
      response.sendStatus(204);
    });
  }

  if (!definition.documentType) {
    contentRoutes.use("/" + (definition.endpoint ?? resource), router);
    if (definition.endpoint?.startsWith("content/")) contentRoutes.use("/" + definition.endpoint.slice(8), router);
  } else {
    contentRoutes.use("/documents", (request, response, next) => {
      if (request.query.type === definition.documentType) router(request, response, next);
      else next();
    });
  }
}
contentRoutes.get("/content", (_request, response) => {
  const account = (response.locals.session as Session).account;
  send(response, Array.from(registry.entries()).filter(([resource, definition]) => definition.endpoint?.startsWith("content/") && can(account, resource, "read")).map(([resource]) => resource));
});

contentRoutes.get("/documents", async (request, response) => {
  if (request.query.type !== undefined) throw new ApiError(422, "Invalid document type.");
  const account = (response.locals.session as Session).account;
  const readable = Array.from(registry.values()).filter(definition => definition.documentType && can(account, definition.path, "read"));
  if (!readable.length) throw new ApiError(403, "You do not have permission to view documents.");
  const collections = await Promise.all(readable.map(async definition => {
    const records = await listContent(definition.path);
    return Array.isArray(records) ? records.map(record => ({ ...record, resource: definition.path })) : [];
  }));
  send(response, collections.flat());
});

contentRoutes.get("/documents/:id", async (request, response) => {
  const account = (response.locals.session as Session).account;
  const id = z.uuid().parse(request.params.id);
  const [record] = await query<{ resource: string }>("SELECT resource FROM content_records WHERE id = ? AND resource LIKE 'documents/%'", [id]);
  if (!record || !can(account, record.resource, "read")) throw new ApiError(404, "Document not found.");
  send(response, await listContent(record.resource, id));
});
