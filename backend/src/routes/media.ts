import type { Request, Response } from "express";
import { Router } from "express";
import { relative } from "node:path";
import { uploadRoot } from "../config/upload.js";
import { getAsset, storagePath } from "../services/media.js";
import type { Session } from "../services/auth.js";

export function mediaRoutes(publicView: boolean) {
  const router = Router();
  const serve = async (request: Request, response: Response) => {
    const asset = await getAsset(request.params.id, publicView ? undefined : (response.locals.session as Session).account);
    response.type(asset.content_type);
    response.set("Cache-Control", "no-store");
    response.set("X-Content-Type-Options", "nosniff");
    if (request.path.endsWith("/download")) response.attachment(asset.original_name).type(asset.content_type);
    const filename = relative(uploadRoot, storagePath(asset.storage_key));
    await new Promise<void>((resolve, reject) => response.sendFile(filename,
      { root: uploadRoot, cacheControl: false, dotfiles: "deny" }, error => error ? reject(error) : resolve()));
  };
  router.get("/:id", serve);
  router.get("/:id/download", serve);
  return router;
}
