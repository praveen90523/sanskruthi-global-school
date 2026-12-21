import { mkdirSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { settingsEnv as env } from "./env.js";
import { ApiError } from "../utils/api.js";
import type { Field } from "../constants/content.js";

const backendRoot = fileURLToPath(new URL("../../", import.meta.url));
export const uploadRoot = resolve(backendRoot, env.UPLOAD_DIR);
const checkout = realpathSync(resolve(backendRoot, ".."));
const insideCheckout = (path: string) => {
  const fromCheckout = relative(checkout, path);
  return fromCheckout !== ".." && !fromCheckout.startsWith(".." + sep) && !isAbsolute(fromCheckout);
};
const storage = multer.diskStorage({
    destination(_request, _file, callback) {
      try {
        if (env.NODE_ENV === "production" && (!isAbsolute(env.UPLOAD_DIR) || insideCheckout(uploadRoot))) throw new ApiError(503, "Persistent upload storage must be configured.");
        const directory = resolve(uploadRoot, ".staging");
        mkdirSync(directory, { recursive: true, mode: 0o700 });
        if (env.NODE_ENV === "production" && insideCheckout(realpathSync(directory))) throw new ApiError(503, "Persistent upload storage must be configured.");
        callback(null, directory);
      } catch (error) { callback(error as Error, dirname(uploadRoot)); }
    },
    filename(_request, _file, callback) { callback(null, randomUUID()); },
});

export function upload(fields: Field[]) {
  const attachments = fields.filter(field => ["image", "images", "video", "pdf"].includes(field.kind ?? ""));
  return multer({
    storage,
    limits: { fileSize: env.MAX_FILE_SIZE, files: 12, fields: 1, fieldSize: 256 * 1024, parts: 14 },
  }).fields(attachments.map(field => ({ name: field.key, maxCount: field.kind === "images" ? 12 : 1 })));
}
