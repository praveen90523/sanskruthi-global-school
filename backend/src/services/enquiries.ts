import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { audit } from "../repositories/audit.js";
import { execute, query, transaction, type Params } from "../repositories/database.js";
import { ApiError } from "../utils/api.js";
import { publicContent } from "./content.js";
import { admissionOptions } from "./admission-options.js";

const admissionStatuses = ["New", "Contacted", "Follow-up Required", "In Progress", "Completed", "Closed", "Archived"] as const;
const contactStatuses = ["New", "Read", "In Progress", "Replied", "Resolved", "Archived"] as const;
const text = (max: number) => z.string().trim().max(max);
const contact = z.strictObject({
  name: z.string().trim().min(2, "Please enter your full name.").max(100, "Name must not exceed 100 characters."),
  phone: z.string().trim().max(24, "Please enter a valid mobile number.")
    .transform(value => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+91)?[6-9]\d{9}$/, "Please enter a valid mobile number."))
    .transform(value => value.startsWith("+91") ? value : "+91" + value),
  email: z.string().trim().max(254, "Please enter a valid email address.")
    .refine(value => !value || z.email().safeParse(value).success, "Please enter a valid email address.").optional(),
  subject: z.string().trim().max(150, "Subject must not exceed 150 characters.").optional(),
  message: z.string().trim().min(10, "Please enter a message containing at least 10 characters.").max(2000, "Message must not exceed 2000 characters."),
  website: z.string().max(0).optional(),
  requestId: z.uuid().optional(),
});
const admission = contact.omit({ name: true, subject: true, requestId: true }).extend({
  parentName: z.string().trim().min(2, "Please enter the parent or guardian name.").max(100),
  studentName: text(100).optional(),
  classOfInterest: text(24).transform(value => value.replace(/^Class /i, "")).optional(),
  admissionType: text(24).optional(),
  academicStream: text(50).optional(),
  requestId: z.uuid().optional(),
});

export type EnquiryKind = "admissions" | "contact-enquiries";
const admissionColumns = { id: "id", reference: "enquiry_reference", parent: "parent_name", title: "student_name", email: "email", phone: "phone", class: "class_of_interest", stream: "academic_stream", type: "admission_type", year: "academic_year", message: "message", status: "status", followUp: "follow_up_date", date: "created_at", updated: "updated_at" };
const contactColumns = { id: "id", title: "name", email: "email", phone: "phone", subject: "subject", message: "message", status: "status", date: "created_at" };
const config = {
  admissions: { table: "admission_enquiries", columns: admissionColumns, search: ["enquiry_reference", "student_name", "parent_name", "phone", "email", "id"] },
  "contact-enquiries": { table: "contact_enquiries", columns: contactColumns, search: ["name", "subject", "phone", "email", "id"] },
};
const idSchema = z.uuid();
const optionalDate = z.union([z.iso.date(), z.literal("")]).optional();
export const pageSchema = z.object({ page: z.coerce.number().int().min(1).max(10_000).default(1), limit: z.coerce.number().int().min(1).max(100).default(10), search: text(120).optional(), sort: text(30).optional(), direction: z.enum(["asc", "desc"]).default("desc"), status: text(40).optional(), class: text(24).optional(), year: text(24).optional(), type: text(24).optional(), stream: text(50).optional(), followUp: optionalDate, from: optionalDate, to: optionalDate, date: optionalDate });

function admissionType(value: string) {
  return value === "Day Scholar" ? "day_scholar" : value === "Residential" ? "residential" : value;
}

export async function submitAdmission(input: unknown) {
  const data = admission.parse(input);
  const { requestId } = data;
  const id = requestId?.toLowerCase() ?? randomUUID();
  const fingerprint = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  async function replay() {
    const [row] = await query<{ academic_year: string; enquiry_reference: string; request_fingerprint: string | null }>(
      "SELECT academic_year, enquiry_reference, request_fingerprint FROM admission_enquiries WHERE id = ?", [id],
    );
    if (!row) return;
    if (row.request_fingerprint !== fingerprint) throw new ApiError(409, "This submission reference was used with different details.");
    return { id, reference: row.enquiry_reference, academicYear: row.academic_year };
  }
  if (requestId) {
    const result = await replay();
    if (result) return result;
  }
  const options = await admissionOptions();
  if (!options.admissionsOpen || !options.enabled) throw new ApiError(503, "Online admission enquiries are unavailable. Please contact the admissions team.");
  z.object({
    classOfInterest: z.string().refine(value => !value || options.classes.includes(value), "Select an available class."),
    admissionType: z.string().refine(value => !value || options.types.includes(value), "Select an available admission type."),
    academicStream: z.string().refine(value => !value || (["XI", "XII"].includes(data.classOfInterest ?? "") && options.streams.includes(value)), "Select an available stream for Class XI or XII."),
  }).parse({ classOfInterest: data.classOfInterest ?? "", admissionType: data.admissionType ?? "", academicStream: data.academicStream ?? "" });
  const reference = "SGS-ADM-" + options.academicYear.slice(0, 4) + "-" + id.replaceAll("-", "").toUpperCase();
  try {
    await execute("INSERT INTO admission_enquiries (id, enquiry_reference, request_fingerprint, student_name, parent_name, email, phone, class_of_interest, academic_stream, admission_type, academic_year, message, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
      [id, reference, fingerprint, data.studentName || null, data.parentName, data.email || null, data.phone, data.classOfInterest || null, data.academicStream || null, data.admissionType || null, options.academicYear, data.message]);
  } catch (error) {
    if (requestId && (error as NodeJS.ErrnoException).code === "ER_DUP_ENTRY") {
      const result = await replay();
      if (result) return result;
    }
    throw error;
  }
  return { id, reference, academicYear: options.academicYear };
}

export async function submitContact(input: unknown) {
  const { requestId, name, email, phone, subject, message } = contact.parse(input);
  const id = requestId?.toLowerCase() ?? randomUUID();
  const fingerprint = requestId ? createHash("sha256").update(JSON.stringify([name, email || null, phone, subject || null, message])).digest("hex") : null;
  async function alreadySaved() {
    const [row] = await query<{ request_fingerprint: string | null }>("SELECT request_fingerprint FROM contact_enquiries WHERE id = ?", [id]);
    if (!row) return false;
    if (row.request_fingerprint !== fingerprint) throw new ApiError(409, "This submission reference was used with different details.");
    return true;
  }
  if (requestId && await alreadySaved()) return { id };
  const [settings] = await publicContent("settings");
  if (settings?.fields.enquiriesOpen === false) throw new ApiError(503, "Online enquiries are unavailable. Please contact the school office.");
  try {
    await execute("INSERT INTO contact_enquiries (id, name, email, phone, subject, message, request_fingerprint, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'New', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
      [id, name, email || null, phone, subject || null, message, fingerprint]);
  } catch (error) {
    if (!requestId || (error as NodeJS.ErrnoException).code !== "ER_DUP_ENTRY" || !await alreadySaved()) throw error;
  }
  return { id };
}

type Row = { id: string } & Record<string, string | Date | null>;
type EnquiryRecord = { id: string; fields: Record<string, string> };
type AdmissionFollowup = { date: string; text: string; kind: string; nextDate?: string; administrator: string | null };
type EnquiryDetail = EnquiryRecord & { history?: AdmissionFollowup[] };
type EnquiryPage = { data: EnquiryRecord[]; pagination: { page: number; limit: number; pageSize: number; total: number; totalPages: number } };
function record(kind: EnquiryKind, row: Row): EnquiryRecord {
  const fields: Record<string, string> = {};
  for (const [label, column] of Object.entries(config[kind].columns)) {
    if (label === "id") continue;
    const value = row[column];
    fields[label] = value instanceof Date ? value.toISOString().slice(0, 10) : value ?? "";
  }
  if (kind === "admissions") fields.type = fields.type === "day_scholar" ? "Day Scholar" : fields.type === "residential" ? "Residential" : fields.type;
  return { id: row.id, fields };
}

function filter(kind: EnquiryKind, input: unknown) {
  const options = pageSchema.parse(input);
  const { columns, search } = config[kind];
  const clauses: string[] = [];
  const params: Params = [];
  if (options.search) {
    clauses.push("(" + search.map(column => column + " LIKE ? ESCAPE '!'").join(" OR ") + ")");
    params.push(...search.map(() => "%" + options.search!.replace(/[!%_]/g, value => "!" + value) + "%"));
  }
  for (const key of ["status", "class", "year", "type", "stream", "followUp"] as const) {
    if (options[key] && Object.hasOwn(columns, key)) {
      if (key === "type" && options[key] === "Not specified") {
        clauses.push("(admission_type IS NULL OR admission_type = '')");
        continue;
      }
      clauses.push((columns as Record<string, string>)[key] + " = ?");
      params.push(key === "type" ? admissionType(options[key]) : options[key]);
    }
  }
  {
    const from = options.date || options.from;
    const to = options.date || options.to;
    if (from && to && from > to) throw new ApiError(422, "The start date must be on or before the end date.");
    if (from) { clauses.push("created_at >= ?"); params.push(from); }
    if (to) { clauses.push("created_at < DATE_ADD(?, INTERVAL 1 DAY)"); params.push(to); }
  }
  const sort = options.sort && Object.hasOwn(columns, options.sort) ? (columns as Record<string, string>)[options.sort] : "created_at";
  const order = " ORDER BY " + (sort === "follow_up_date" ? "follow_up_date IS NULL, " : "") + sort + (options.direction === "asc" ? " ASC" : " DESC") + ", id DESC";
  return { options, where: clauses.length ? " WHERE " + clauses.join(" AND ") : "", params, order };
}

export async function listEnquiries(kind: EnquiryKind, input: unknown): Promise<EnquiryPage> {
  const { options: { page, limit }, where, params, order } = filter(kind, input);
  const table = config[kind].table;
  const [counts, rows] = await Promise.all([
    query<{ total: number }>("SELECT COUNT(*) AS total FROM " + table + where, params),
    query<Row>("SELECT * FROM " + table + where + order + " LIMIT ? OFFSET ?", [...params, limit, (page - 1) * limit]),
  ]);
  const total = Number(counts[0].total);
  return { data: rows.map(row => record(kind, row)), pagination: { page, limit, pageSize: limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function detailEnquiry(kind: EnquiryKind, rawId: unknown): Promise<EnquiryDetail> {
  const id = idSchema.parse(rawId);
  const [row] = await query<Row>("SELECT * FROM " + config[kind].table + " WHERE id = ?", [id]);
  if (!row) throw new ApiError(404, "Enquiry not found.");
  const detail = record(kind, row);
  if (kind !== "admissions") return { ...detail, fields: { ...detail.fields, notes: String(row.admin_notes ?? "") } };
  const notes = await query<{ note: string; created_at: Date; communication_type: string; next_follow_up_date: Date | null; administrator: string | null }>(
    "SELECT f.note, f.created_at, f.communication_type, f.next_follow_up_date, a.name AS administrator FROM admission_followups f LEFT JOIN admins a ON a.id = f.admin_id WHERE f.enquiry_id = ? ORDER BY f.created_at DESC, f.id DESC", [id],
  );
  return { ...detail, history: notes.map(note => ({
    date: note.created_at.toISOString(), text: note.note, kind: note.communication_type,
    nextDate: note.next_follow_up_date?.toISOString().slice(0, 10), administrator: note.administrator,
  })) };
}

export async function updateEnquiry(kind: EnquiryKind, rawId: unknown, admin: string, input: unknown) {
  const id = idSchema.parse(rawId);
  await transaction(async connection => {
    const table = config[kind].table;
    const [row] = await query<Row>("SELECT id, status FROM " + table + " WHERE id = ? FOR UPDATE", [id], connection);
    if (!row) throw new ApiError(404, "Enquiry not found.");
    if (kind === "admissions") {
      const values = z.strictObject({
        status: z.string().refine(value => value === row.status || admissionStatuses.some(status => status === value), "Select an enquiry status.").optional(),
        notes: text(4000).optional(), followUp: optionalDate,
        communication: z.enum(["", "phone", "email", "whatsapp", "campus_visit", "other"]).optional(),
      }).parse(input);
      if (values.status !== undefined && values.status !== row.status) {
        await execute("UPDATE admission_enquiries SET status = ? WHERE id = ?", [values.status, id], connection);
        await execute("INSERT INTO admission_followups (id, enquiry_id, admin_id, note, communication_type) VALUES (?, ?, ?, ?, 'status')", [randomUUID(), id, admin, `${row.status} → ${values.status}`], connection);
      }
      if (values.followUp !== undefined) await execute("UPDATE admission_enquiries SET follow_up_date = ? WHERE id = ?", [values.followUp || null, id], connection);
      if (values.notes) await execute("INSERT INTO admission_followups (id, enquiry_id, admin_id, note, communication_type, next_follow_up_date) VALUES (?, ?, ?, ?, ?, ?)", [randomUUID(), id, admin, values.notes, values.communication || "other", values.followUp || null], connection);
      await execute("UPDATE admission_enquiries SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", [id], connection);
    } else {
      const values = z.strictObject({ status: z.enum(contactStatuses).optional(), notes: text(4000).optional() })
        .refine(value => value.status !== undefined || value.notes !== undefined, "Provide a status or notes.").parse(input);
      if (values.status !== undefined) await execute("UPDATE contact_enquiries SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [values.status, id], connection);
      if (values.notes !== undefined) await execute("UPDATE contact_enquiries SET admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [values.notes || null, id], connection);
    }
    await audit(connection, admin, kind, id, "updated");
  });
  return detailEnquiry(kind, id);
}

export async function exportAdmissions(input: unknown, admin: string) {
  const { where, params, order } = filter("admissions", input);
  const rows = await query<Row>("SELECT * FROM admission_enquiries" + where + order + " LIMIT 10001", params);
  if (rows.length > 10000) throw new ApiError(422, "Narrow the filters to export no more than 10,000 enquiries.");
  await transaction(connection => audit(connection, admin, "admissions", null, "exported"));
  const columns = Object.keys(admissionColumns).filter(column => column !== "message");
  const quote = (value: string) => '"' + (/^\s*[=+@\-＝＋＠－]|^[\r\n\t]/.test(value) ? "'" : "") + value.replaceAll('"', '""') + '"';
  return "\uFEFF" + [columns.map(quote).join(","), ...rows.map(row => {
    const { id, fields } = record("admissions", row);
    return columns.map(column => quote(column === "id" ? id : fields[column])).join(",");
  })].join("\r\n");
}
