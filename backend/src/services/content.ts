import { randomUUID } from "node:crypto";
import { z } from "zod";
import { academicYearSchema, admissionSelections } from "./admission-options.js";
import type { PoolConnection } from "mysql2/promise";
import { modules, type Field } from "../constants/content.js";
import { audit } from "../repositories/audit.js";
import { execute, query, transaction } from "../repositories/database.js";
import { ApiError } from "../utils/api.js";
import { assetReference, publicReference, referenceId, registerFile, removeFiles, storagePath } from "./media.js";

type Value = string | boolean | string[];
export type ContentFields = Record<string, Value>;
export type ContentRow = { id: string; resource: string; slug: string | null; fields: ContentFields; published_fields: ContentFields | null; created_at: Date; updated_at: Date | null; published_at: Date | null };
export const registry = new Map(modules.filter(item => !["admissions", "contact-enquiries", "users", "profile"].includes(item.path)).map(item => [item.path, item]));
const isMedia = (field: Field) => ["image", "images", "video", "pdf"].includes(field.kind ?? "");

function schema(field: Field): z.ZodType<Value> {
  const text = z.string().trim().max(field.kind === "long" ? 30_000 : 500);
  if (field.key === "year") return z.union([academicYearSchema, z.literal("")]);
  if (field.key === "admissionPhone") return text.refine(value => !value || /^\+?[\d ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, "")), "Enter a valid admissions phone number.");
  if (Object.hasOwn(admissionSelections, field.key)) {
    const choices: readonly string[] = admissionSelections[field.key as keyof typeof admissionSelections];
    return text.refine(value => !value || value.split(",").every(item => choices.includes(item.trim())), "Use comma-separated values from the approved admissions options.");
  }
  if (field.kind === "check") return z.boolean();
  if (field.kind === "images") return z.array(z.string().max(250)).max(12).or(z.literal(""));
  if (field.kind === "select") return text.refine(value => !value || field.options?.includes(value), "Select an allowed option.");
  if (field.kind === "date") return z.union([z.iso.date(), z.literal("")]);
  if (field.kind === "time") return z.union([z.iso.time({ precision: -1 }), z.literal("")]);
  if (field.kind === "email") return z.union([z.email(), z.literal("")]);
  if (field.kind === "number") return text.regex(/^\d{0,8}$/);
  if (field.key === "googleMapsEmbedUrl") {
    return z.string().trim().max(2048).refine(value => {
      if (!value) return true;
      const url = URL.parse(value);
      return url?.origin === "https://www.google.com" &&
        url.pathname === "/maps/embed" &&
        !url.username && !url.password &&
        url.searchParams.get("pb")?.startsWith("!1m");
    }, "Enter the HTTPS iframe source copied from Google Maps Share → Embed a map.");
  }
  if (field.kind === "url") return text.refine(value => !value || z.url({ protocol: /^https?$/ }).safeParse(value).success, "Enter an HTTP or HTTPS URL.");
  if (field.key === "slug") return text.regex(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/).refine(value => value.length <= 160, "Slug is too long.");
  return text;
}

function registryModule(resource: string) {
  const definition = registry.get(resource);
  if (!definition) throw new ApiError(404, "Content section not found.");
  return definition;
}

export function fileFields(body: unknown, multipart: boolean): unknown {
  if (!multipart) return body;
  if (!body || typeof body !== "object") return {};
  const fields = (body as { fields?: unknown }).fields;
  if (typeof fields !== "string") throw new ApiError(400, "The multipart fields part is required.");
  try { return JSON.parse(fields); }
  catch { throw new ApiError(400, "Invalid multipart fields."); }
}

function isPublished(resource: string, fields: ContentFields, hasStatus: boolean) {
  if (fields.visible === false || (!hasStatus && resource === "settings" && !Object.keys(fields).length)) return false;
  if (!hasStatus) return true;
  return resource === "events" ? ["Upcoming", "Completed"].includes(String(fields.status)) : fields.status === "Published";
}

function fileIds(value: Value | undefined): string[] {
  if (Array.isArray(value)) return value.filter(item => z.uuid().safeParse(item).success);
  return typeof value === "string" && z.uuid().safeParse(value).success ? [value] : [];
}

function assets(resource: string, fields: ContentFields) {
  return new Set(registryModule(resource).fields.filter(isMedia).flatMap(field => fileIds(fields[field.key])));
}

function serialize(row: ContentRow, publicView = false) {
  const source = publicView ? row.published_fields ?? {} : row.fields;
  const fields = { ...source };
  const url = publicView ? publicReference : assetReference;
  for (const field of registryModule(row.resource).fields.filter(isMedia)) {
    const ids = fileIds(source[field.key]);
    fields[field.key] = field.kind === "images" ? ids.map(url) : ids[0] ? url(ids[0]) : "";
  }
  if (row.resource === "documents/cbse-disclosure") fields.uploadDate = row.created_at.toISOString().slice(0, 10);
  return { id: row.id, fields, slug: row.slug, updatedAt: (row.updated_at ?? row.created_at).toISOString(), publishedAt: row.published_at?.toISOString() };
}

export async function listContent(resource: string, rawId?: unknown) {
  const definition = registryModule(resource);
  if (rawId !== undefined || definition.single) {
    const id = rawId === undefined ? undefined : z.uuid().parse(rawId);
    const [row] = await query<ContentRow>("SELECT * FROM content_records WHERE resource = ?" + (id ? " AND id = ?" : " AND singleton_key = ?"), [resource, id ?? resource]);
    if (id && !row) throw new ApiError(404, "Record not found.");
    return row ? serialize(row) : null;
  }
  const rows = await query<ContentRow>("SELECT * FROM content_records WHERE resource = ? ORDER BY COALESCE(updated_at, created_at) DESC, id DESC", [resource]);
  return rows.map(row => serialize(row));
}

async function unlinkUnused(ids: Set<string>, connection: PoolConnection) {
  const removed: string[] = [];
  for (const id of ids) {
    const [asset] = await query<{ storage_key: string }>("SELECT storage_key FROM media_assets WHERE id = ? FOR UPDATE", [id], connection);
    if (!asset) continue;
    const result = await execute("DELETE FROM media_assets WHERE id = ? AND NOT EXISTS (SELECT 1 FROM content_media WHERE asset_id = ?)", [id, id], connection);
    if (result.affectedRows) removed.push(storagePath(asset.storage_key));
  }
  return removed;
}

export async function saveContent(resource: string, rawId: unknown, actor: string, input: unknown, files: Express.Multer.File[]) {
  const definition = registryModule(resource);
  const moved: string[] = [];
  let completed = false;
  try {
    const id = rawId === undefined ? undefined : z.uuid().parse(rawId);
    const result = await transaction(async connection => {
      if (definition.single) {
        await execute("INSERT INTO content_records (id, resource, singleton_key, fields) VALUES (?, ?, ?, '{}') ON DUPLICATE KEY UPDATE id = id",
          [randomUUID(), resource, resource], connection);
      }
      const [previous] = id || definition.single ? await query<ContentRow>("SELECT * FROM content_records WHERE resource = ?" + (id ? " AND id = ?" : " AND singleton_key = ?") + " FOR UPDATE", [resource, id ?? resource], connection) : [];
      if (id && !previous) throw new ApiError(404, "Record not found.");
      const recordId = previous?.id ?? randomUUID();
      const oldAssets = assets(resource, previous?.fields ?? {});
      const parsed = z.object(Object.fromEntries(definition.fields.filter(field => field.key !== "uploadDate").map(field => [
        field.key, (resource === "gallery" && field.key === "category" ? z.string().trim().max(100) : schema(field)).optional(),
      ]))).strict().parse(input);
      const values: ContentFields = { ...previous?.fields };
      const media = new Map(definition.fields.filter(isMedia).map(field => [field.key, field]));
      for (const [key, value] of Object.entries(parsed)) {
        if (value === undefined) continue;
        const field = media.get(key);
        if (!field) { values[key] = value; continue; }
        const references = Array.isArray(value) ? value : value ? [String(value)] : [];
        const ids = references.map(referenceId);
        const previousFieldAssets = fileIds(previous?.fields[key]);
        if (ids.some(asset => !asset || !previousFieldAssets.includes(asset))) throw new ApiError(422, "Keep this field's existing attachment or upload a new file.");
        const matched = ids.filter((asset): asset is string => Boolean(asset));
        values[key] = field.kind === "images" ? matched : matched[0] ?? "";
        if (field.kind === "video" && !matched.length) values[key + "Mime"] = "";
      }
      const grouped = new Map<string, Express.Multer.File[]>();
      for (const file of files) grouped.set(file.fieldname, [...grouped.get(file.fieldname) ?? [], file]);
      for (const [key, uploads] of grouped) {
        const field = media.get(key);
        if (!field || (field.kind !== "images" && uploads.length !== 1)) throw new ApiError(422, "Unexpected attachment field.");
        const ids = [];
        for (const file of uploads) ids.push(await registerFile(file, field.kind!, resource, actor, connection, moved));
        values[key] = field.kind === "images" ? ids : ids[0];
        if (field.kind === "video") values[key + "Mime"] = uploads[0].mimetype;
      }
      for (const field of definition.fields) {
        const value = values[field.key];
        if (field.required && (!value || (Array.isArray(value) && value.length === 0))) throw new ApiError(422, field.label + " is required.");
      }
      const published = isPublished(resource, values, definition.fields.some(field => field.key === "status"));
      if (resource === "gallery" && values.category && !await query("SELECT id FROM gallery_categories WHERE title = ? FOR UPDATE", [String(values.category)], connection).then(rows => rows.length)) {
        throw new ApiError(422, "Select an existing gallery category.");
      }
      if (resource === "gallery" && (!values.image && !values.video || values.image && !values.alt)) {
        throw new ApiError(422, "Attach an image or video and provide alternative text for any image.");
      }
      if (published && definition.documentType && !values.pdf) throw new ApiError(422, "Attach a PDF before publishing this document.");
      if (published && resource === "documents/cbse-disclosure" && !values.category) throw new ApiError(422, "Select a disclosure category before publishing.");
      for (const finish of ["end", "expiry"]) {
        if (typeof values[finish] === "string" && values[finish] && typeof values.date === "string" && values.date && values[finish] < values.date) throw new ApiError(422, "End or expiry must be on or after the start or issue date.");
      }
      let slug: string | null = null;
      if (["news", "events"].includes(resource)) {
        const generated = String(values.title ?? "").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120).replace(/-$/, "");
        slug = String(values.slug || previous?.slug || (generated || resource) + "-" + recordId.slice(0, 8));
        if (resource === "news") values.slug = slug;
      }
      const publishedAt = published ? previous?.published_at ?? new Date() : null;
      const payload = JSON.stringify(values);
      const publishedPayload = published ? payload : null;
      const publicValue = (key: string) => published && typeof values[key] === "string" && values[key] ? String(values[key]) : null;
      const fields = [slug, payload, publishedPayload, publishedAt, publicValue("title"), publicValue("status"), publicValue("date"), publicValue("expiry"), publicValue("category"), Boolean(values.pdf)];
      if (previous) await execute("UPDATE content_records SET slug = ?, fields = ?, published_fields = ?, published_at = ?, public_title = ?, public_status = ?, public_date = ?, public_expiry = ?, public_category = ?, has_pdf = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?",
        [...fields, recordId], connection);
      else await execute("INSERT INTO content_records (id, resource, slug, fields, published_fields, published_at, public_title, public_status, public_date, public_expiry, public_category, has_pdf) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [recordId, resource, ...fields], connection);
      await execute("DELETE FROM content_media WHERE record_id = ?", [recordId], connection);
      const nextAssets = assets(resource, values);
      for (const asset of nextAssets) {
        await execute("INSERT INTO content_media (record_id, asset_id, publication) VALUES (?, ?, 'draft')", [recordId, asset], connection);
        if (published) await execute("INSERT INTO content_media (record_id, asset_id, publication) VALUES (?, ?, 'public')", [recordId, asset], connection);
      }
      const obsolete = await unlinkUnused(new Set([...oldAssets].filter(asset => !nextAssets.has(asset))), connection);
      await audit(connection, actor, resource, recordId, published ? "published" : previous ? "updated" : "created");
      const [row] = await query<ContentRow>("SELECT * FROM content_records WHERE id = ?", [recordId], connection);
      return { row, obsolete };
    });
    completed = true;
    await removeFiles(result.obsolete);
    return serialize(result.row);
  } finally {
    await removeFiles([...files.map(file => file.path), ...completed ? [] : moved]);
  }
}

export async function deleteContent(resource: string, rawId: unknown, actor: string) {
  const definition = registryModule(resource);
  if (definition.single) throw new ApiError(405, "This section cannot be deleted.");
  const id = z.uuid().parse(rawId);
  const obsolete = await transaction(async connection => {
    const [row] = await query<ContentRow>("SELECT * FROM content_records WHERE id = ? AND resource = ? FOR UPDATE", [id, resource], connection);
    if (!row) throw new ApiError(404, "Record not found.");
    await execute("DELETE FROM content_records WHERE id = ?", [id], connection);
    const removed = await unlinkUnused(assets(resource, row.fields), connection);
    await audit(connection, actor, resource, id, "deleted");
    return removed;
  });
  await removeFiles(obsolete);
}

export async function publicContent(resource?: string, slug?: string, documentId?: string) {
  if (resource) registryModule(resource);
  const conditions = ["published_fields IS NOT NULL",
    "(resource NOT IN ('notices', 'documents/cbse-disclosure') OR public_expiry IS NULL OR public_expiry >= CURRENT_DATE())",
    "(resource NOT IN ('news', 'notices') OR public_date IS NULL OR public_date <= CURRENT_DATE())"];
  if (resource) conditions.push("resource = ?");
  if (slug) conditions.push("slug = ?");
  if (documentId) conditions.push("id = ?", "resource LIKE 'documents/%'");
  const rows = await query<ContentRow>("SELECT id, resource, slug, published_fields, created_at, updated_at, published_at FROM content_records WHERE " + conditions.join(" AND ") + " ORDER BY published_at DESC, id",
    [...resource ? [resource] : [], ...slug ? [slug] : [], ...documentId ? [documentId] : []]);
  return rows.map(row => ({ resource: row.resource, ...serialize(row, true) }));
}
