import { randomUUID } from "node:crypto";
import { disclosureCategories } from "../src/constants/content.js";
import { modules } from "../src/constants/content.js";
import { closeDatabase } from "../src/config/database.js";
import { execute, transaction } from "../src/repositories/database.js";

const streams = {
  MPC: ["Maths", "Physics", "Chemistry"],
  BiPC: ["Biology", "Physics", "Chemistry"],
  MEC: ["Maths", "Accountancy", "Economics"],
  Commerce: ["Business Studies", "Accountancy", "Economics"],
  Humanities: ["History", "Political Science", "Economics / Geography"],
};
const additionalDocuments = ["Transfer Certificate Formats", "Downloadable Forms"];
const groups = [["document-category", [...disclosureCategories, ...additionalDocuments]]] as const;
const school = { name: "Sanskruti Global School", established: "2009–10", affiliation: "130302", code: "57107", year: "2027–28" };
try {
  await transaction(async connection => {
    for (const [kind, values] of groups) {
      for (const [index, value] of values.entries()) await execute("INSERT IGNORE INTO reference_values (kind, label, sort_order) VALUES (?, ?, ?)", [kind, value, index], connection);
    }
    for (const [index, [stream, subjects]] of Object.entries(streams).entries()) {
      await execute("INSERT IGNORE INTO academic_streams (name, sort_order) VALUES (?, ?)", [stream, index], connection);
      for (const [order, subject] of subjects.entries()) {
        await execute("INSERT IGNORE INTO subjects (name) VALUES (?)", [subject], connection);
        await execute("INSERT IGNORE INTO stream_subjects (stream, subject, sort_order) VALUES (?, ?, ?)", [stream, subject, order], connection);
      }
    }
    const categories = modules.find(module => module.path === "gallery")?.fields.find(field => field.key === "category")?.options ?? [];
    for (const category of categories) await execute("INSERT IGNORE INTO gallery_categories (id, title) VALUES (?, ?)", [randomUUID(), category], connection);
    await execute("INSERT IGNORE INTO content_records (id, resource, singleton_key, fields, published_fields, published_at) VALUES (?, 'settings', 'settings', ?, ?, UTC_TIMESTAMP())",
      [randomUUID(), JSON.stringify(school), JSON.stringify(school)], connection);
  });
  console.log("Verified school settings, streams and document categories seeded.");
} catch (error) {
  console.error("Seed failed:", (error as NodeJS.ErrnoException).code ?? "Check database configuration, migration status and permissions.");
  process.exitCode = 1;
} finally { await closeDatabase(); }
