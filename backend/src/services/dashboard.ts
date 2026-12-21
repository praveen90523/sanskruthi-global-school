import { query } from "../repositories/database.js";
import { can, type Account } from "./auth.js";

type Entry = { title: string; detail: string };
export async function dashboard(account: Account, summary = false) {
  const counts: Record<string, number> = {};
  const charts: Record<string, { name: string; total: number }[]> = {};
  const recent: Record<string, Entry[]> = {};
  const getCount = async (sql: string, params: string[] = []) => Number((await query<{ total: number }>(sql, params))[0]?.total ?? 0);

  if (can(account, "admissions", "read")) {
    const breakdown = await query<{ status: string; admission_type: string | null; total: number }>("SELECT status, admission_type, COUNT(*) AS total FROM admission_enquiries GROUP BY status, admission_type");
    counts.admissions = breakdown.reduce((sum, row) => sum + Number(row.total), 0);
    counts.new = breakdown.filter(row => row.status === "New").reduce((sum, row) => sum + Number(row.total), 0);
    for (const [key, type] of Object.entries({ dayScholarAdmissions: "day_scholar", residentialAdmissions: "residential", unspecifiedAdmissions: "" })) {
      counts[key] = breakdown.filter(row => (row.admission_type || "") === type).reduce((total, row) => total + Number(row.total), 0);
    }
    for (const [key, status] of Object.entries({ followUpAdmissions: "Follow-up Required", inProgressAdmissions: "In Progress", closedAdmissions: "Closed" })) {
      counts[key] = breakdown.filter(row => row.status === status).reduce((total, row) => total + Number(row.total), 0);
    }
    recent.admissions = await query<Entry>("SELECT COALESCE(NULLIF(student_name, ''), parent_name, 'Enquiry') AS title, status AS detail FROM admission_enquiries ORDER BY created_at DESC, id DESC LIMIT 5");
    if (!summary) for (const [key, column] of Object.entries({ month: "DATE_FORMAT(created_at, '%Y-%m')", class: "class_of_interest", type: "admission_type", status: "status" })) {
      charts[key] = (await query<{ name: string; total: number }>("SELECT COALESCE(NULLIF(" + column + ", ''), 'Unspecified') AS name, COUNT(*) AS total FROM admission_enquiries GROUP BY name ORDER BY name")).map(row => ({
        name: row.name === "day_scholar" ? "Day Scholar" : row.name === "residential" ? "Residential" : row.name,
        total: Number(row.total),
      }));
    }
  }
  if (can(account, "contact-enquiries", "read")) {
    const statuses = await query<{ status: string; total: number }>("SELECT status, COUNT(*) AS total FROM contact_enquiries GROUP BY status");
    counts.contacts = statuses.reduce((sum, row) => sum + Number(row.total), 0);
    for (const [key, status] of Object.entries({ newContacts: "New", inProgressContacts: "In Progress", repliedContacts: "Replied", resolvedContacts: "Resolved" })) {
      counts[key] = Number(statuses.find(row => row.status === status)?.total ?? 0);
    }
    recent.contacts = await query<Entry>("SELECT name AS title, status AS detail FROM contact_enquiries ORDER BY created_at DESC, id DESC LIMIT 5");
  }
  for (const resource of ["events", "notices", "news", "gallery"]) {
    if (summary && !["news", "events"].includes(resource)) continue;
    if (!can(account, resource, "read")) continue;
    const condition = resource === "events" ? " AND public_status = 'Upcoming' AND public_date >= CURRENT_DATE()" :
      resource === "notices" ? " AND (public_expiry IS NULL OR public_expiry >= CURRENT_DATE()) AND (public_date IS NULL OR public_date <= CURRENT_DATE())" :
        resource === "news" ? " AND (public_date IS NULL OR public_date <= CURRENT_DATE())" : "";
    counts[resource] = await getCount("SELECT COUNT(*) AS total FROM content_records WHERE resource = ? AND published_fields IS NOT NULL" + condition, [resource]);
    if (!summary && (resource === "events" || resource === "notices")) recent[resource] = await query<Entry>("SELECT public_title AS title, public_status AS detail FROM content_records WHERE resource = ? AND published_fields IS NOT NULL" + condition + " ORDER BY published_at DESC, id DESC LIMIT 5", [resource]);
  }
  if (summary) return { counts, charts, recent };
  if (can(account, "documents/cbse-disclosure", "read")) {
    counts.documents = await getCount("SELECT COUNT(*) AS total FROM content_records WHERE resource LIKE 'documents/%' AND has_pdf = TRUE");
    counts.missingDisclosures = Math.max(0, 12 - await getCount("SELECT COUNT(DISTINCT public_category) AS total FROM content_records WHERE resource = 'documents/cbse-disclosure' AND published_fields IS NOT NULL AND (public_expiry IS NULL OR public_expiry >= CURRENT_DATE())"));
  }
  const actions = await query<{ resource: string; action: string }>("SELECT resource, action FROM audit_logs WHERE admin_id = ? ORDER BY id DESC LIMIT 5", [account.id]);
  recent.activity = actions.map(row => ({ title: row.resource, detail: row.action.replaceAll("_", " ") }));
  return { counts, charts, recent };
}
