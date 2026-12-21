import { Router } from "express";
import { requirePermission, type Session } from "../../services/auth.js";
import { editCategory, galleryCategories } from "../../services/taxonomy.js";
import { send } from "../../utils/api.js";

export const galleryCategoryRoutes = Router();
galleryCategoryRoutes.get("/", requirePermission("gallery", "read"), async (_request, response) => send(response, await galleryCategories()));
galleryCategoryRoutes.post("/", requirePermission("gallery", "create"), async (request, response) =>
  send(response, await editCategory((response.locals.session as Session).account.id, undefined, request.body), 201));
galleryCategoryRoutes.patch("/:id", requirePermission("gallery", "update"), async (request, response) =>
  send(response, await editCategory((response.locals.session as Session).account.id, request.params.id, request.body)));
galleryCategoryRoutes.delete("/:id", requirePermission("gallery", "delete"), async (request, response) => {
  await editCategory((response.locals.session as Session).account.id, request.params.id, undefined, true);
  response.sendStatus(204);
});
