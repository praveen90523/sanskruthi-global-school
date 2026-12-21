import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import bcrypt from "bcrypt";
import { app } from "../../dist/app.js";
import { closeDatabase } from "../../dist/config/database.js";
import { execute, query } from "../../dist/repositories/database.js";
import { submitAdmission } from "../../dist/services/enquiries.js";

test("MySQL-backed admin, enquiries, publication and private files", { skip: !process.env.SGS_MYSQL_TEST }, async t => {
  assert.match(process.env.DB_NAME ?? "", /_test(?:_|$)/, "Use a dedicated test schema.");
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    await closeDatabase();
  });
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address === "object");
  const base = "http://127.0.0.1:" + address.port;
  const marker = randomUUID().slice(0, 8);
  const origin = process.env.FRONTEND_URL ?? "http://localhost:3000";
  let cookie = "";
  async function api(path: string, method = "GET", body?: object | FormData, expected = 200, token = cookie) {
    const headers = new Headers({ Origin: origin, "X-SGS-Request": "1" });
    if (token) headers.set("Cookie", token);
    if (body && !(body instanceof FormData)) headers.set("Content-Type", "application/json");
    const response = await fetch(base + path, { method, headers, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
    const type = response.headers.get("content-type") ?? "";
    const payload = response.status === 204 ? undefined : type.includes("json") ? await response.json() : await response.text();
    assert.equal(response.status, expected, path + " returned " + response.status + ": " + (JSON.stringify(payload) ?? "").slice(0, 200));
    return { payload, response };
  }
  await api("/api/ready");
  await api("/api/admin/dashboard", "GET", undefined, 401);
  await api("/api/admin/auth/login", "POST", { email: "missing@example.invalid", password: "incorrect" }, 401);
  const login = await api("/api/admin/auth/login", "POST", { email: process.env.SGS_ADMIN_EMAIL, password: process.env.SGS_TEST_PASSWORD });
  const setCookie = login.response.headers.get("set-cookie");
  assert.match(setCookie ?? "", /HttpOnly/i);
  cookie = setCookie!.split(";")[0];
  assert.equal((await api("/api/admin/auth/me")).payload.data.role, "Super Admin");
  const profile = (await api("/api/admin/profile")).payload.data.fields;
  const avatar = new FormData();
  avatar.set("fields", JSON.stringify({ title: profile.title, email: profile.email }));
  avatar.set("image", new Blob([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+W/dbAAAAASUVORK5CYII=", "base64")], { type: "image/png" }), "synthetic-avatar.png");
  const avatarId = (await api("/api/admin/profile", "PATCH", avatar)).payload.data.fields.image.split("/").at(-1);
  await api("/api/admin/media/" + avatarId);
  await api("/api/public/media/" + avatarId, "GET", undefined, 404, "");
  await api("/api/admin/profile", "PATCH", { title: profile.title, email: profile.email, image: "" });
  await api("/api/admin/media/" + avatarId, "GET", undefined, 404);
  const csrf = await fetch(base + "/api/admin/auth/logout", { method: "POST", headers: { Cookie: cookie, Origin: origin } });
  assert.equal(csrf.status, 403);

  const options = (await api("/api/public/admissions/options", "GET", undefined, 200, "")).payload.data;
  assert.deepEqual(options.classes, ["Nursery", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]);
  assert.deepEqual(options.types, ["day_scholar", "residential"]);
  assert.deepEqual(options.streams, ["MPC", "BiPC", "MEC", "Commerce", "Humanities"]);
  const dropdownTest = { parentName: "Dropdown QA " + marker, phone: "9876543210", message: "Synthetic dropdown enquiry." };
  for (const classOfInterest of options.classes) {
    const saved = await submitAdmission({ ...dropdownTest, classOfInterest, admissionType: "residential" });
    const [row] = await query<{ class_of_interest: string; admission_type: string }>("SELECT class_of_interest, admission_type FROM admission_enquiries WHERE id = ?", [saved.id]);
    assert.equal(row.class_of_interest, classOfInterest);
    assert.equal(row.admission_type, "residential");
  }
  for (const classOfInterest of ["XI", "XII"]) {
    for (const academicStream of options.streams) {
      const saved = await submitAdmission({ ...dropdownTest, classOfInterest, academicStream, admissionType: "day_scholar" });
      const list = (await api("/api/admin/admissions?search=" + saved.reference + "&class=" + classOfInterest + "&type=Day+Scholar&stream=" + academicStream + "&year=" + encodeURIComponent(options.academicYear) + "&status=New")).payload;
      assert.equal(list.pagination.total, 1);
      assert.equal(list.data[0].fields.stream, academicStream);
    }
  }
  const blank = await submitAdmission(dropdownTest);
  const [optional] = await query<{ class_of_interest: null; admission_type: null; academic_stream: null }>("SELECT class_of_interest, admission_type, academic_stream FROM admission_enquiries WHERE id = ?", [blank.id]);
  assert.deepEqual(optional, { class_of_interest: null, admission_type: null, academic_stream: null });
  for (const changes of [{ classOfInterest: "XIII" }, { admissionType: "boarding" }, { classOfInterest: "XI", academicStream: "Unapproved" }, { classOfInterest: "X", academicStream: "MPC" }]) {
    await assert.rejects(submitAdmission({ ...dropdownTest, ...changes }), { name: "ZodError" });
  }
  const input = { requestId: randomUUID(), parentName: "Synthetic " + marker, phone: "+91 98765-43210", classOfInterest: "Class XI", academicStream: "MPC", admissionType: "day_scholar", message: "Synthetic admission enquiry" };
  const [{ payload: enquiry }, { payload: retried }, { payload: separate }] = await Promise.all([
    api("/api/public/admissions", "POST", input, 201, ""),
    api("/api/public/admissions", "POST", input, 201, ""),
    api("/api/public/admissions", "POST", { ...input, requestId: randomUUID(), parentName: "Another applicant" }, 201, ""),
  ]);
  const enquiryId = enquiry.data.id;
  assert.match(enquiry.data.reference, /^SGS-ADM-\d{4}-[A-F0-9]{32}$/);
  assert.equal(enquiry.data.reference, retried.data.reference);
  assert.notEqual(enquiry.data.reference, separate.data.reference);
  assert.equal(enquiry.data.academicYear, options.academicYear);
  assert.match(enquiry.data.academicYear, /^\d{4}[-–]\d{2}$/u);
  await api("/api/public/admissions", "POST", { ...input, message: "A different request payload" }, 409, "");
  const invalidAdmission = await api("/api/public/admissions", "POST", { ...input, requestId: randomUUID(), classOfInterest: "VI" }, 422, "");
  assert.equal(invalidAdmission.payload.errors[0].field, "academicStream");
  await api("/api/admin/admissions/" + enquiryId, "GET", undefined, 401, "");
  const admissionList = await api("/api/admin/admissions?search=" + enquiry.data.reference + "&limit=1&status=New&type=Day+Scholar&stream=MPC");
  assert.equal(admissionList.payload.pagination.total, 1);
  assert.equal(admissionList.payload.data[0].id, enquiryId);
  assert.equal((await api("/api/admin/admissions?search=" + enquiry.data.reference + "&limit=1&page=2")).payload.data.length, 0);
  await api("/api/admin/admissions/" + enquiryId + "/status", "PATCH", { status: "Contacted" });
  await api("/api/admin/admissions/" + enquiryId + "/followups", "POST", { note: "Synthetic follow-up", communication: "phone", followUp: "2027-02-15" }, 201);
  const detail = (await api("/api/admin/admissions/" + enquiryId)).payload.data;
  assert.equal(detail.fields.phone, "+919876543210");
  assert.equal(detail.fields.title, "");
  assert.equal(detail.fields.followUp, "2027-02-15");
  assert.equal(detail.fields.status, "Contacted");
  assert.equal((await api("/api/admin/admissions/" + enquiryId + "/followups")).payload.data[0].kind, "phone");
  assert.equal((await api("/api/admin/admissions/" + enquiryId + "/history")).payload.data.length, 2);
  assert.equal((await api("/api/admin/admissions?search=" + enquiry.data.reference + "&followUp=2027-02-15")).payload.pagination.total, 1);
  const csv = await api("/api/admin/admissions/export?search=" + marker);
  assert.match(csv.payload, new RegExp(marker));
  const contactInput = { requestId: randomUUID(), name: "Éva O’Neil " + marker, phone: "+91 98765-43210", subject: "Synthetic " + marker, message: "Parent's synthetic contact" };
  const invalidContact = await api("/api/public/contact", "POST", { ...contactInput, name: " ", phone: "00000", email: "invalid", message: " " }, 422, "");
  assert.deepEqual(invalidContact.payload.errors.map((issue: { field: string }) => issue.field), ["name", "phone", "email", "message"]);
  await api("/api/public/contact", "POST", { ...contactInput, website: "spam" }, 422, "");
  const { payload: contact } = await api("/api/public/contact", "POST", contactInput, 201, "");
  const retry = await api("/api/public/contact", "POST", contactInput, 201, "");
  assert.equal(retry.payload.data.id, contact.data.id);
  await api("/api/public/contact", "POST", { ...contactInput, subject: "Different request" }, 409, "");
  const contactPath = "/api/admin/contact-enquiries/" + contact.data.id;
  await api(contactPath, "GET", undefined, 401, "");
  await api(contactPath + "/notes", "PATCH", { notes: "Unauthorized" }, 401, "");
  const received = (await api(contactPath)).payload.data.fields;
  assert.equal(received.phone, "+919876543210");
  assert.equal(received.title, contactInput.name);
  assert.equal(received.message, contactInput.message);
  assert.equal(received.email, "");
  assert.equal(received.status, "New");
  const contactList = (await api("/api/admin/contact-enquiries?status=New&limit=1&sort=title&direction=asc&search=" + marker + "&date=" + received.date)).payload;
  assert.equal(contactList.pagination.total, 1);
  assert.equal(contactList.data[0].id, contact.data.id);
  assert.equal((await api("/api/admin/contact-enquiries?search=" + marker + "&page=2&limit=1")).payload.data.length, 0);
  assert.equal((await api("/api/admin/contact-enquiries?search=" + marker + "&to=2000-01-01")).payload.data.length, 0);
  for (const status of ["Read", "In Progress", "Replied", "Resolved"]) {
    await api(contactPath + "/status", "PATCH", { status });
    assert.equal((await api(contactPath)).payload.data.fields.status, status);
  }
  await api(contactPath + "/notes", "PATCH", { notes: "Synthetic internal note" });
  assert.equal((await api(contactPath)).payload.data.fields.notes, "Synthetic internal note");
  assert.equal((await api("/api/admin/contact-enquiries?search=" + marker)).payload.data[0].fields.notes, undefined);
  assert((await api("/api/admin/dashboard")).payload.data.counts.resolvedContacts >= 1);

  const newsInput = new FormData();
  const pdfFixture = new Blob(["%PDF-1.4\n%%EOF\n"], { type: "application/pdf" });
  newsInput.set("fields", JSON.stringify({ title: "Synthetic " + marker, slug: "synthetic-" + marker, status: "Draft" }));
  newsInput.set("pdf", pdfFixture, "synthetic-news.pdf");
  const { payload: news } = await api("/api/admin/news", "POST", newsInput, 201);
  const newsPdf = news.data.fields.pdf.split("/").at(-1);
  await api("/api/public/news/synthetic-" + marker, "GET", undefined, 404, "");
  await api("/api/public/media/" + newsPdf + "/download", "GET", undefined, 404, "");
  await api("/api/admin/news/" + news.data.id, "PATCH", { status: "Published" });
  assert.equal((await api("/api/public/news/synthetic-" + marker, "GET", undefined, 200, "")).payload.data.id, news.data.id);
  const publishedDownload = await api("/api/public/media/" + newsPdf + "/download", "GET", undefined, 200, "");
  assert.match(publishedDownload.response.headers.get("content-disposition") ?? "", /^attachment/);
  await api("/api/admin/news/" + news.data.id, "PATCH", { status: "Archived" });
  await api("/api/public/news/synthetic-" + marker, "GET", undefined, 404, "");
  await api("/api/public/media/" + newsPdf + "/download", "GET", undefined, 404, "");

  await api("/api/admin/events", "POST", { title: "Synthetic event", date: "2027-09-02", end: "2027-09-01", status: "Upcoming" }, 422);
  const { payload: event } = await api("/api/admin/events", "POST", { title: "Synthetic event", date: "2027-09-01", end: "2027-09-02", status: "Upcoming" }, 201);
  assert((await api("/api/public/events", "GET", undefined, 200, "")).payload.data.some((item: { id: string }) => item.id === event.data.id));
  await api("/api/admin/events/" + event.data.id, "PATCH", { status: "Archived" });
  assert(!(await api("/api/public/events", "GET", undefined, 200, "")).payload.data.some((item: { id: string }) => item.id === event.data.id));
  const { payload: notice } = await api("/api/admin/notices", "POST", { title: "Expired synthetic notice", date: "2000-01-01", expiry: "2000-01-02", status: "Published" }, 201);
  assert(!(await api("/api/public/notices", "GET", undefined, 200, "")).payload.data.some((item: { id: string }) => item.id === notice.data.id));
  const { payload: galleryCategory } = await api("/api/admin/gallery/categories", "POST", { title: "Synthetic " + marker }, 201);
  for (const [extension, bytes] of [
    ["webm", Buffer.from("1a45dfa3807765626d", "hex")],
    ["mp4", Buffer.from("000000106674797069736f6d00000000", "hex")],
  ] as const) {
    const incomplete = new FormData();
    incomplete.set("fields", JSON.stringify({ title: "Incomplete recording", category: galleryCategory.data.title, status: "Draft" }));
    incomplete.set("video", new Blob([bytes], { type: "video/" + extension }), "empty." + extension);
    await api("/api/admin/gallery", "POST", incomplete, 422);
  }
  const gallery = new FormData();
  gallery.set("fields", JSON.stringify({ title: "Synthetic image", status: "Published", category: galleryCategory.data.title, alt: "One-pixel test PNG" }));
  gallery.set("image", new Blob([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+W/dbAAAAASUVORK5CYII=", "base64")], { type: "image/png" }), "synthetic.png");
  const { payload: photo } = await api("/api/admin/gallery", "POST", gallery, 201);
  await api("/api/admin/gallery/categories/" + galleryCategory.data.id, "DELETE", undefined, 409);
  assert((await api("/api/public/gallery", "GET", undefined, 200, "")).payload.data.some((item: { id: string }) => item.id === photo.data.id));
  assert((await api("/api/public/academics/streams", "GET", undefined, 200, "")).payload.data.some((stream: { name: string }) => stream.name === "MPC"));

  const document = "/api/admin/documents?type=cbse-disclosure";
  const testimonial = (await api("/api/admin/content/testimonials", "POST", {
    attribution: "Synthetic test attribution", quote: "Synthetic test quotation", status: "Draft",
  }, 201)).payload.data;
  const testimonials = "/api/public/content/testimonials";
  assert(!(await api(testimonials)).payload.data.some((item: { id: string }) => item.id === testimonial.id));
  await api("/api/admin/content/testimonials/" + testimonial.id, "PATCH", { status: "Published" });
  assert((await api(testimonials)).payload.data.some((item: { id: string }) => item.id === testimonial.id));
  await api("/api/admin/content/testimonials/" + testimonial.id, "DELETE", undefined, 204);
  await api(document, "POST", { title: "Synthetic PDF", status: "Published", category: "CBSE affiliation" }, 422);
  const invalid = new FormData();
  invalid.set("fields", JSON.stringify({ title: "Invalid PDF", status: "Draft" }));
  invalid.set("pdf", new Blob(["synthetic text"], { type: "application/pdf" }), "invalid.pdf");
  await api(document, "POST", invalid, 422);
  const maxUpload = Number(process.env.MAX_FILE_SIZE ?? 10 * 1024 * 1024);
  if (maxUpload <= 20 * 1024 * 1024) {
    const oversized = new FormData();
    oversized.set("fields", JSON.stringify({ title: "Oversized PDF", status: "Draft" }));
    oversized.set("pdf", new Blob([Buffer.alloc(maxUpload + 1)], { type: "application/pdf" }), "oversized.pdf");
    await api(document, "POST", oversized, 413);
  }
  const valid = new FormData();
  valid.set("fields", JSON.stringify({ title: "Synthetic PDF", category: "CBSE affiliation", status: "Draft" }));
  valid.set("pdf", new Blob(["%PDF-1.4\n%%EOF\n"], { type: "application/pdf" }), "synthetic.pdf");
  const { payload: doc } = await api(document, "POST", valid, 201);
  const mediaId = doc.data.fields.pdf.split("/").at(-1);
  await api("/api/public/media/" + mediaId, "GET", undefined, 404, "");
  await api("/api/admin/documents/" + doc.data.id + "?type=cbse-disclosure", "PATCH", { status: "Published" });
  const publicPdf = await api("/api/public/media/" + mediaId, "GET", undefined, 200, "");
  assert.equal(publicPdf.response.headers.get("content-type"), "application/pdf");
  const documentDownload = await fetch(base + "/api/public/documents/" + doc.data.id + "/download", { redirect: "manual" });
  assert.equal(documentDownload.status, 302);
  const redirect = documentDownload.headers.get("location");
  assert(redirect);
  assert.equal(new URL(redirect, documentDownload.url).pathname, "/api/public/media/" + mediaId + "/download");
  assert.equal(new URL(redirect, base + "/school-api/public/documents/" + doc.data.id + "/download").pathname, "/school-api/public/media/" + mediaId + "/download");

  {
    const email = process.env.SGS_TEST_ADMISSION_EMAIL || `admissions-${marker}@example.test`;
    if (!process.env.SGS_TEST_ADMISSION_EMAIL) {
      assert(process.env.SGS_TEST_PASSWORD);
      await execute("INSERT INTO admins (id, name, email, password_hash, role, active) VALUES (?, 'QA Admissions', ?, ?, 'Admission Manager', TRUE)",
        [randomUUID(), email, await bcrypt.hash(process.env.SGS_TEST_PASSWORD, 12)]);
    }
    const restricted = await api("/api/admin/auth/login", "POST", { email, password: process.env.SGS_TEST_PASSWORD }, 200, "");
    const restrictedCookie = restricted.response.headers.get("set-cookie")!.split(";")[0];
    await api("/api/admin/users", "GET", undefined, 403, restrictedCookie);
    await api("/api/admin/activity-logs", "GET", undefined, 403, restrictedCookie);
    await api("/api/admin/news", "GET", undefined, 403, restrictedCookie);
    await api("/api/admin/content/testimonials", "POST", { attribution: "Restricted", quote: "Restricted", status: "Published" }, 403, restrictedCookie);
    await api("/api/admin/admissions", "GET", undefined, 200, restrictedCookie);
    await execute("UPDATE admin_sessions SET last_activity_at = '2000-01-01 00:00:00' WHERE admin_id = (SELECT id FROM admins WHERE email = ?)", [email]);
    await api("/api/admin/auth/me", "GET", undefined, 401, restrictedCookie);
    const renewed = await api("/api/admin/auth/login", "POST", { email, password: process.env.SGS_TEST_PASSWORD }, 200, "");
    await execute("UPDATE admin_sessions SET expires_at = '2000-01-01 00:00:00' WHERE admin_id = (SELECT id FROM admins WHERE email = ?)", [email]);
    await api("/api/admin/auth/me", "GET", undefined, 401, renewed.response.headers.get("set-cookie")!.split(";")[0]);
    await api("/api/admin/auth/me", "GET", undefined, 401, restrictedCookie);
  }
  if (!process.env.SGS_TEST_ADMISSION_EMAIL) {
    // Only rotate the disposable account created by this run.
    const email = "admissions-" + marker + "@example.test";
    const signIn = async (password: string) => {
      const result = await api("/api/admin/auth/login", "POST", { email, password }, 200, "");
      return result.response.headers.get("set-cookie")!.split(";")[0];
    };
    const currentPassword = process.env.SGS_TEST_PASSWORD!;
    const token = await signIn(currentPassword);
    const password = "Test!" + randomUUID();
    await api("/api/admin/profile/password", "PATCH", { currentPassword, password }, 204, token);
    await api("/api/admin/auth/me", "GET", undefined, 401, token);
    await api("/api/admin/auth/logout", "POST", undefined, 204, await signIn(password));
  }
  const dashboard = await api("/api/admin/dashboard");
  assert(dashboard.payload.data.counts.admissions >= 1);
  const summary = (await api("/api/admin/dashboard?view=summary")).payload.data;
  for (const key of ["admissions", "contacts", "new", "followUpAdmissions", "events", "news"]) {
    assert.equal(summary.counts[key], dashboard.payload.data.counts[key]);
  }
  assert.deepEqual(summary.charts, {});
  assert.deepEqual(summary.recent.admissions, dashboard.payload.data.recent.admissions);
  await api("/api/admin/documents/" + doc.data.id + "?type=cbse-disclosure", "DELETE", undefined, 204);
  await api("/api/public/media/" + mediaId, "GET", undefined, 404, "");
  await api("/api/admin/news/" + news.data.id, "DELETE", undefined, 204);
  await api("/api/admin/events/" + event.data.id, "DELETE", undefined, 204);
  await api("/api/admin/notices/" + notice.data.id, "DELETE", undefined, 204);
  await api("/api/admin/gallery/" + photo.data.id, "DELETE", undefined, 204);
  await api("/api/admin/gallery/categories/" + galleryCategory.data.id, "DELETE", undefined, 204);
  await api("/api/admin/admissions/" + enquiryId, "DELETE", undefined, 404);
  await api("/api/admin/admissions/" + enquiryId + "/status", "PATCH", { status: "Archived" });
  await api(contactPath, "DELETE", undefined, 404);
  await api(contactPath + "/status", "PATCH", { status: "Archived" });
  assert.equal((await api(contactPath)).payload.data.fields.status, "Archived");
  let rateLimited = false;
  for (let attempt = 0; attempt < 13 && !rateLimited; attempt++) {
    const response = await fetch(base + "/api/public/contact", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json", "X-SGS-Request": "1" },
      body: "{}",
    });
    assert([422, 429].includes(response.status));
    rateLimited = response.status === 429;
  }
  assert(rateLimited, "Repeated contact submissions should be rate limited.");
  await api("/api/admin/settings", "PATCH", { admissionEnquiriesOpen: false, admissionClasses: "Nursery, XI" });
  const closedOptions = (await api("/api/public/admissions/options", "GET", undefined, 200, "")).payload.data;
  assert.equal(closedOptions.enabled, false);
  assert.deepEqual(closedOptions.classes, ["Nursery", "XI"]);
  await api("/api/public/admissions", "POST", { ...input, requestId: randomUUID() }, 503, "");
  assert.equal((await api("/api/public/admissions", "POST", input, 201, "")).payload.data.reference, enquiry.data.reference);
  await api("/api/admin/settings", "PATCH", { admissionEnquiriesOpen: true, admissionClasses: "" });
  await api("/api/public/admissions", "POST", {}, 422, "");
  await api("/api/public/admissions", "POST", {}, 429, "");
  await api("/api/admin/auth/logout", "POST", undefined, 204);
  await api("/api/admin/auth/me", "GET", undefined, 401);
  const fresh = await api("/api/admin/auth/login", "POST", { email: process.env.SGS_ADMIN_EMAIL, password: process.env.SGS_TEST_PASSWORD }, 200, "");
  const freshCookie = fresh.response.headers.get("set-cookie")!.split(";")[0];
  const logs = (await api("/api/admin/activity-logs?limit=5", "GET", undefined, 200, freshCookie)).payload.data;
  assert.deepEqual(logs.entries.slice(0, 2).map((entry: { action: string }) => entry.action), ["login", "logout"]);
});
