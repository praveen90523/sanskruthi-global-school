import { randomUUID } from "node:crypto";
import { z } from "zod";
import { audit } from "../repositories/audit.js";
import { execute, query, transaction } from "../repositories/database.js";
import { ApiError } from "../utils/api.js";

export function galleryCategories() {
  return query<{ id: string; title: string }>("SELECT id, title FROM gallery_categories ORDER BY title, id");
}

export async function academicStreams() {
  const rows = await query<{ name: string; subject: string | null }>(
    "SELECT s.name, x.subject FROM academic_streams s LEFT JOIN stream_subjects x ON x.stream = s.name ORDER BY s.sort_order, x.sort_order, s.name");
  const groups = new Map<string, string[]>();
  for (const row of rows) {
    const subjects = groups.get(row.name) ?? [];
    if (row.subject) subjects.push(row.subject);
    groups.set(row.name, subjects);
  }
  return Array.from(groups, ([name, subjects]) => ({ name, subjects }));
}

export async function editCategory(actor: string, rawId: unknown, input: unknown, remove = false) {
  const id = rawId === undefined ? undefined : z.uuid().parse(rawId);
  const title = remove ? undefined : z.object({ title: z.string().trim().min(1).max(100) }).strict().parse(input).title;
  return transaction(async connection => {
    if (!id && title) {
      const newId = randomUUID();
      await execute("INSERT INTO gallery_categories (id, title) VALUES (?, ?)", [newId, title], connection);
      await audit(connection, actor, "gallery", newId, "category_created");
      return { id: newId, title };
    }
    if (!id) throw new ApiError(400, "A category ID is required.");
    const [previous] = await query<{ title: string }>("SELECT title FROM gallery_categories WHERE id = ? FOR UPDATE", [id], connection);
    if (!previous) throw new ApiError(404, "Gallery category not found.");
    const records = await query<{ fields: Record<string, string>; id: string }>("SELECT id, fields FROM content_records WHERE resource = 'gallery'", [], connection);
    if (records.some(record => record.fields.category === previous.title)) throw new ApiError(409, "Move the images out of this category before changing it.");
    if (remove) await execute("DELETE FROM gallery_categories WHERE id = ?", [id], connection);
    else await execute("UPDATE gallery_categories SET title = ? WHERE id = ?", [title ?? previous.title, id], connection);
    await audit(connection, actor, "gallery", id, remove ? "category_deleted" : "category_updated");
    return { id, title };
  });
}
