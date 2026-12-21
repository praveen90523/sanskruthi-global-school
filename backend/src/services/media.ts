import { randomUUID } from "node:crypto";
import { mkdir, open, rename, rm } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { z } from "zod";
import type { PoolConnection } from "mysql2/promise";
import { uploadRoot } from "../config/upload.js";
import { execute, query } from "../repositories/database.js";
import { can, type Account } from "./auth.js";
import { ApiError } from "../utils/api.js";

const signatures = {
  ".jpg": { mime: "image/jpeg", kind: "image", verify: (header: Buffer) => header[0] === 255 && header[1] === 216 && header[2] === 255 },
  ".jpeg": { mime: "image/jpeg", kind: "image", verify: (header: Buffer) => header[0] === 255 && header[1] === 216 && header[2] === 255 },
  ".png": { mime: "image/png", kind: "image", verify: (header: Buffer) => header.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  ".webp": { mime: "image/webp", kind: "image", verify: (header: Buffer) => header.toString("ascii", 0, 4) === "RIFF" && header.toString("ascii", 8, 12) === "WEBP" },
  ".pdf": { mime: "application/pdf", kind: "pdf", verify: (header: Buffer) => header.toString("ascii", 0, 5) === "%PDF-" },
  ".mp4": { mime: "video/mp4", kind: "video", verify: (header: Buffer) => header.toString("ascii", 4, 8) === "ftyp" },
  ".webm": { mime: "video/webm", kind: "video", verify: (header: Buffer) => header.readUInt32BE(0) === 0x1a45dfa3 && header.includes(Buffer.from("webm")) },
} as const;

// Only accept containers with media data, not an empty recorder header.
// This is a bounded structure check, not a codec or malware scanner.
async function hasVideoData(handle: Awaited<ReturnType<typeof open>>, size: number, extension: string) {
  if (extension === ".webm") {
    const prefix = Buffer.alloc(Math.min(size, 1024 * 1024));
    const { bytesRead } = await handle.read(prefix, 0, prefix.length, 0);
    const data = prefix.subarray(0, bytesRead);
    const cluster = data.indexOf(Buffer.from([0x1f, 0x43, 0xb6, 0x75]));
    return cluster > 0 && cluster + 8 < size && /V_(VP8|VP9|AV1)/.test(data.subarray(0, cluster).toString("latin1"));
  }

  const header = Buffer.alloc(16);
  let metadata = false;
  let payload = false;
  let offset = 0;
  for (let boxes = 0; boxes < 1024 && offset + 8 <= size; boxes++) {
    const { bytesRead } = await handle.read(header, 0, header.length, offset);
    if (bytesRead < 8) return false;
    const type = header.toString("ascii", 4, 8);
    const length = header.readUInt32BE(0);
    const headerSize = length === 1 ? 16 : 8;
    if (bytesRead < headerSize) return false;
    const boxSize = length === 1 ? Number(header.readBigUInt64BE(8)) : length || size - offset;
    if (boxSize < headerSize || boxSize > size - offset) return false;
    if (type === "moov" && boxSize > headerSize) metadata = true;
    if (type === "mdat" && boxSize > headerSize) payload = true;
    if (metadata && payload) return true;
    offset += boxSize;
  }
  return false;
}

export type Asset = { id: string; storage_key: string; original_name: string; content_type: string; size_bytes: number };
export const assetReference = (id: string) => "/school-api/admin/media/" + id;
export const publicReference = (id: string) => "/school-api/public/media/" + id;
export const referenceId = (value: string) => {
  const candidate = /^\/school-api\/admin\/media\/([a-fA-F0-9-]{36})$/.exec(value)?.[1];
  return candidate && z.uuid().safeParse(candidate).success ? candidate.toLowerCase() : undefined;
};

export function storagePath(key: string) {
  const fullPath = resolve(uploadRoot, key);
  if (!fullPath.startsWith(uploadRoot + sep)) throw new ApiError(404, "Media not found.");
  return fullPath;
}

export async function registerFile(file: Express.Multer.File, kind: string, resource: string, admin: string, connection: PoolConnection, moved: string[]) {
  const ext = extname(file.originalname).toLowerCase();
  const format = signatures[ext as keyof typeof signatures];
  if (!format || format.mime !== file.mimetype || (kind !== "images" && kind !== format.kind) || (kind === "images" && format.kind !== "image") || file.size < 8) {
    throw new ApiError(422, "This media field requires a supported file type.");
  }
  const handle = await open(file.path, "r");
  let valid: boolean;
  try {
    const header = Buffer.alloc(256);
    await handle.read(header, 0, header.length, 0);
    valid = format.verify(header);
    if (valid && format.kind === "video") valid = await hasVideoData(handle, file.size, ext);
  } finally { await handle.close(); }
  if (!valid) throw new ApiError(422, "The file contents do not match its reported type.");
  const id = randomUUID();
  const directory = (format.kind === "pdf" ? "documents" : format.kind === "video" ? "videos" : "images") + "/" + resource.split("/").at(-1);
  const key = directory + "/" + id + ext;
  await mkdir(storagePath(directory), { recursive: true, mode: 0o700 });
  const target = storagePath(key);
  await rename(file.path, target);
  moved.push(target);
  await execute("INSERT INTO media_assets (id, storage_key, original_name, content_type, size_bytes, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)",
    [id, key, file.originalname.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 255) || "School file", format.mime, file.size, admin], connection);
  return id;
}

export async function removeFiles(paths: string[]) {
  const removed = await Promise.allSettled(paths.map(path => rm(path, { force: true })));
  if (removed.some(result => result.status === "rejected")) console.error("Some unreferenced media files could not be removed.");
}

export async function getAsset(rawId: unknown, account?: Account) {
  const id = z.uuid().parse(rawId);
  const rows = await query<Asset & { resource: string }>(
    "SELECT m.*, r.resource FROM media_assets m JOIN content_media ref ON ref.asset_id = m.id JOIN content_records r ON r.id = ref.record_id WHERE m.id = ?" +
    (account ? "" : " AND ref.publication = 'public' AND r.published_fields IS NOT NULL AND (r.resource NOT IN ('notices', 'documents/cbse-disclosure') OR r.public_expiry IS NULL OR r.public_expiry >= CURRENT_DATE()) AND (r.resource NOT IN ('news', 'notices') OR r.public_date IS NULL OR r.public_date <= CURRENT_DATE())"), [id]);
  let asset: Asset | undefined = account ? rows.find(row => can(account, row.resource, "read")) : rows[0];
  if (!asset && account) {
    [asset] = await query<Asset>(`SELECT m.id, m.storage_key, m.original_name, m.content_type, m.size_bytes
      FROM media_assets m JOIN admins a ON m.uploaded_by = a.id AND a.image = ?
      WHERE a.id = ? AND m.id = ? AND m.storage_key LIKE 'images/admin-profile/%'`, [assetReference(id), account.id, id]);
  }
  if (!asset) throw new ApiError(404, "Media not found.");
  return asset;
}
