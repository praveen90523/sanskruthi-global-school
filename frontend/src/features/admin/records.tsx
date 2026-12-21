"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { toast } from "sonner";
import { ApiError, can, downloadAdmissions, request, type Fields, type RecordData, type Session, type Value } from "./api";
import { Editor, isMedia, MediaPreview, shown } from "./editor";
import { service } from "./service";
import type { Module } from "./modules";
import styles from "./admin.module.css";

function asText(value: Value | undefined) {
  if (Array.isArray(value)) return value.map(item => typeof item === "string" ? item : item.name).join(", ");
  if (value instanceof File) return value.name;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value || "";
}
function exportCsv(module: Module, records: RecordData[]) {
  const cell = (value: string) => '"' + (/^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" : "") + value.replaceAll('"', '""') + '"';
  const lines = [["Enquiry ID", ...module.fields.map(field => field.label)], ...records.map(record => [record.id, ...module.fields.map(field => shown(field, record.fields) ? asText(record.fields[field.key]) : "")])];
  downloadCsv(new Blob(["\uFEFF", lines.map(line => line.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
}

function downloadCsv(file: Blob) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "admission-enquiries.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className={styles.dialog} onClose={onClose} aria-labelledby="record-dialog-title">
    <header><h2 id="record-dialog-title">{title}</h2><button onClick={() => ref.current?.close()}>Close</button></header>
    {children}
  </dialog>;
}

function CalendarView({ rows, open }: { rows: RecordData[]; open: (record: RecordData) => void }) {
  const first = rows.find(record => /^\d{4}-\d{2}-\d{2}$/.test(asText(record.fields.date)));
  const [month, setMonth] = useState(() => first ? asText(first.fields.date).slice(0, 7) : new Date().toISOString().slice(0, 7));
  const [year, monthNumber] = month.split("-").map(Number);
  const valid = year > 0 && monthNumber >= 1 && monthNumber <= 12;
  const dayCount = valid ? new Date(year, monthNumber, 0).getDate() : 0;
  const start = valid ? new Date(year, monthNumber - 1, 1).getDay() : 0;
  return <div className={styles.calendar}>
    <label>Calendar month<input type="month" value={month} onChange={event => setMonth(event.target.value)} /></label>
    <div className={styles.calendarGrid}>
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <strong key={day}>{day}</strong>)}
      {Array.from({ length: start }, (_, index) => <div key={"blank-" + index} />)}
      {Array.from({ length: dayCount }, (_, index) => {
        const date = month + "-" + String(index + 1).padStart(2, "0");
        return <div className={styles.day} key={date}><span>{index + 1}</span>{rows.filter(record => {
          const starts = asText(record.fields.date);
          const ends = asText(record.fields.end) || starts;
          return starts && starts <= date && date <= ends;
        }).map(record => <button key={record.id} onClick={() => open(record)}>{asText(record.fields.title)}</button>)}</div>;
      })}
    </div>
  </div>;
}

function RecordDetails({ module, record }: { module: Module; record: RecordData }) {
  const phone = asText(record.fields.phone).replace(/[^+\d]/g, "");
  const email = asText(record.fields.email);
  return <>
    <dl className={styles.details}>
      <div><dt>Record ID</dt><dd>{record.id}</dd></div>
      {module.fields.filter(field => shown(field, record.fields) && !(module.path === "admissions" && ["notes", "communication"].includes(field.key))).map(field => <div key={field.key}><dt>{field.label}</dt><dd>{isMedia(field) ? <><MediaPreview field={field} value={record.fields[field.key]} alt={asText(record.fields.alt) || field.label} />{!record.fields[field.key] && "Awaiting file"}</> : asText(record.fields[field.key]) || (module.path === "admissions" ? "Not specified" : "—")}</dd></div>)}
    </dl>
    <div className={styles.actions}>
      {phone && <a href={"tel:" + phone}>Call phone number</a>}
      {module.path === "admissions" && /^\+[1-9]\d{7,14}$/.test(phone) && <a href={"https://wa.me/" + phone.slice(1)} target="_blank" rel="noreferrer">Open WhatsApp</a>}
      {email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && <a href={"mailto:" + encodeURIComponent(email)}>Open email reply</a>}
    </div>
    {module.path === "admissions" && <section><h3>Communication and status history</h3>{record.history?.length ? <ul>{record.history.map((entry, index) => <li key={index}>
      <strong>{entry.kind === "status" ? "Status change" : entry.kind === "campus_visit" ? "Campus visit" : entry.kind === "other" || !entry.kind ? "Internal note" : entry.kind}</strong>
      {" · "}{new Date(entry.date).toLocaleString()}{entry.administrator && " · " + entry.administrator}
      <p>{entry.text}</p>{entry.nextDate && <p>Next follow-up {entry.nextDate}</p>}
    </li>)}</ul> : <p>No history available.</p>}</section>}
  </>;
}

function PasswordChange({ permitted, onFailure }: { permitted: boolean; onFailure: (failure: unknown) => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return <section className={styles.card}><h2>Change password</h2>
    <form className={styles.form} onSubmit={async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const input = new FormData(form);
      if (input.get("password") !== input.get("confirm")) { toast.error("The new passwords do not match."); return; }
      setBusy(true);
      try {
        await request<void>("profile/password", { method: "PATCH", body: JSON.stringify({ currentPassword: input.get("current"), password: input.get("password") }) });
        form.reset();
        toast.success("Password updated. Sign in again with your new password.");
        router.replace("/admin/login");
        router.refresh();
      } catch (failure) { onFailure(failure); }
      finally { setBusy(false); }
    }}>
      <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
      <label>New password<input name="password" type="password" autoComplete="new-password" required minLength={12} /></label>
      <label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" required minLength={12} /></label>
      <div className={styles.full}><button className={styles.primary} disabled={!permitted || busy}>{busy ? "Updating…" : "Update password"}</button></div>
    </form>
  </section>;
}

export function Records({ module, session, initialId }: { module: Module; session: Session; initialId?: string }) {
  const serverPaged = ["admissions", "contact-enquiries"].includes(module.path);
  const router = useRouter();
  const [rows, setRows] = useState<RecordData[]>();
  const [error, setError] = useState("");
  const [operationError, setOperationError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sorting, setSorting] = useState<SortingState>(module.fields.some(field => field.key === "order") ? [{ id: "order", desc: false }] : []);
  const [paging, setPaging] = useState({ pageIndex: 0, pageSize: 10 });
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [record, setRecord] = useState<RecordData>();
  const [mode, setMode] = useState<"view" | "edit" | null>(null);
  const [view, setView] = useState(module.view === "gallery" ? "cards" : "table");
  const [deleteIds, setDeleteIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const [pendingBatch, setPendingBatch] = useState<Fields[]>();
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const editable = can(session, module.path, "update");
  const allowDelete = !module.noDelete && can(session, module.path, "delete");
  const allowCreate = !module.noCreate && can(session, module.path, "create");
  const pageQuery = new URLSearchParams({
    ...filters, search: search.trim(), page: String(paging.pageIndex + 1),
    limit: String(paging.pageSize), sort: sorting[0]?.id ?? "date", direction: sorting[0] && !sorting[0].desc ? "asc" : "desc",
  }).toString();

  useEffect(() => {
    let current = true;
    const params = new URLSearchParams(window.location.search);
    if (serverPaged) return;
    service.list(module).then(result => {
      if (!current) return;
      setRows(result);
      if (params.has("status")) setFilters({ status: params.get("status") ?? "" });
      if (params.get("new") === "1" && allowCreate && !module.single) setMode("edit");
    }, failure => {
      if (!current) return;
      if (failure instanceof ApiError && failure.status === 401) router.replace("/admin/login");
      else setError(failure instanceof Error ? failure.message : "Unable to load records.");
    });
    return () => { current = false; };
  }, [module, attempt, allowCreate, router, serverPaged]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!serverPaged || (!params.has("status") && !params.has("type"))) return;
    const timer = setTimeout(() => setFilters({ status: params.get("status") ?? "", type: params.get("type") ?? "" }), 0);
    return () => clearTimeout(timer);
  }, [serverPaged]);

  useEffect(() => {
    if (!initialId || !serverPaged) return;
    let current = true;
    service.detail(module, { id: initialId, fields: {} }).then(detail => {
      if (!current) return;
      setRecord(detail);
      setMode("view");
    }, failure => {
      if (!current) return;
      if (failure instanceof ApiError && failure.status === 401) router.replace("/admin/login");
      else setOperationError(failure instanceof Error ? failure.message : "Unable to load this enquiry.");
    });
    return () => { current = false; };
  }, [initialId, module, router, serverPaged]);

  useEffect(() => {
    if (!serverPaged) return;
    let current = true;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      service.page(module, new URLSearchParams(pageQuery), controller.signal).then(result => {
        if (!current) return;
        setRows(result.data);
        const count = result.pagination?.total ?? result.data.length;
        setTotal(count);
        setPaging(previous => {
          const pageIndex = Math.min(previous.pageIndex, Math.max(0, Math.ceil(count / previous.pageSize) - 1));
          return pageIndex === previous.pageIndex ? previous : { ...previous, pageIndex };
        });
        setError("");
      }, failure => {
        if (!current) return;
        if (failure instanceof ApiError && failure.status === 401) router.replace("/admin/login");
        else setError(failure instanceof Error ? failure.message : "Unable to load records.");
      });
    }, 180);
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [module, serverPaged, pageQuery, router, attempt]);

  function report(failure: unknown) {
    if (failure instanceof ApiError && failure.status === 401) router.replace("/admin/login");
    else {
      const message = failure instanceof Error ? failure.message : "The operation failed.";
      setOperationError(message);
      toast.error(message);
    }
  }

  async function open(item: RecordData) {
    setOperationError("");
    setRecord(item);
    setMode("view");
    if (!serverPaged) return;
    setBusy(true);
    try { setRecord(await service.detail(module, item)); }
    catch (failure) { report(failure); }
    finally { setBusy(false); }
  }

  async function save(fields: Fields[]) {
    const queue = pendingBatch ?? fields;
    setOperationError("");
    setBusy(true);
    const existing = module.single ? rows?.[0] : record;
    let completed = 0;
    try {
      for (const input of queue) {
        const result = await service.save(module, input, existing?.id, fraction => setUploadProgress((completed + fraction) / queue.length));
        setRows(previous => (previous ?? []).some(item => item.id === result.id) ? (previous ?? []).map(item => item.id === result.id ? result : item) : [...previous ?? [], result]);
        completed++;
      }
      setPendingBatch(undefined);
      setMode(null);
      setFormVersion(value => value + 1);
      if (serverPaged) setAttempt(value => value + 1);
      toast.success("Changes saved.");
    } catch (failure) {
      if (completed || pendingBatch) setPendingBatch(queue.slice(completed));
      report(failure);
    } finally { setBusy(false); setUploadProgress(null); }
  }

  async function remove() {
    setBusy(true);
    setOperationError("");
    let completed = 0;
    try {
      for (const id of deleteIds) {
        await service.remove(module, id);
        setRows(previous => previous?.filter(item => item.id !== id));
        setSelected(previous => previous.filter(value => value !== id));
        completed++;
      }
      setDeleteIds([]);
      setPaging(previous => ({ ...previous, pageIndex: 0 }));
      if (serverPaged) setAttempt(value => value + 1);
      toast.success("Records deleted.");
    } catch (failure) {
      setDeleteIds(deleteIds.slice(completed));
      report(failure);
    } finally { setBusy(false); }
  }

  async function markRead() {
    if (!record) return;
    setBusy(true);
    setOperationError("");
    try {
      const updated = await service.save(module, { status: "Read" }, record.id);
      setRows(previous => previous?.map(item => item.id === updated.id ? updated : item));
      setRecord(updated);
      if (serverPaged) setAttempt(value => value + 1);
      toast.success("Message marked read.");
    } catch (failure) { report(failure); }
    finally { setBusy(false); }
  }

  const filtered = useMemo(() => serverPaged ? rows ?? [] : (rows ?? []).filter(item => {
    const searchable = [item.id, ...Object.values(item.fields).map(asText)].join(" ").toLowerCase();
    return searchable.includes(search.trim().toLowerCase()) && Object.entries(filters).every(([key, value]) => !value || asText(item.fields[key]) === value);
  }), [rows, search, filters, serverPaged]);

  const columns = useMemo<ColumnDef<RecordData>[]>(() => {
    const visibility = module.path === "admissions" ? module.fields.filter(field => !["notes", "communication", "message", "updated"].includes(field.key)) :
      module.path === "contact-enquiries" ? module.fields.filter(field => !["message", "notes"].includes(field.key)) :
        module.fields.filter(field => ["title", "category", "date", "year", "status", "order", "subject", "role"].includes(field.key));
    return [
      ...(module.path === "contact-enquiries" ? [{ id: "id", header: "Enquiry ID", accessorKey: "id" }] : []),
      ...visibility.map((field): ColumnDef<RecordData> => ({ id: field.key, header: field.label, accessorFn: item => shown(field, item.fields) ? asText(item.fields[field.key]) : "" })),
    ];
  }, [module]);

  // TanStack Table manages sorting and pagination together for table and card views.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({ data: filtered, columns, state: { sorting, pagination: paging }, onSortingChange: update => { setSorting(update); if (serverPaged) setPaging(previous => ({ ...previous, pageIndex: 0 })); }, onPaginationChange: setPaging, manualPagination: serverPaged, manualSorting: serverPaged, rowCount: serverPaged ? total : undefined, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(), getRowId: row => row.id });
  const visible = table.getRowModel().rows.map(row => row.original);
  const mediaField = module.fields.find(field => field.kind === "image");
  const disclosure = module.documentType === "cbse-disclosure";
  const missing = module.fields.find(field => field.key === "category")?.options?.filter(category => !rows?.some(row => row.fields.category === category && row.fields.pdf));
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const expiring = (rows ?? []).filter(item => item.fields.expiry && asText(item.fields.expiry) <= upcoming);

  const toggle = (id: string) => setSelected(previous => previous.includes(id) ? previous.filter(key => key !== id) : [...previous, id]);
  const actionButtons = (item: RecordData) => <div className={styles.actions}>
    <button disabled={busy} onClick={() => void open(item)}>{module.path === "news" || module.path === "events" ? "Preview" : "View"}</button>
    {allowDelete && <button onClick={() => { setOperationError(""); setDeleteIds([item.id]); }}>Delete</button>}
  </div>;
  const uploadIndicator = uploadProgress !== null && <label>Upload progress <progress max={1} value={uploadProgress} /></label>;
  return <>
    <header className={styles.pageTitle}><div><h1>{module.title}</h1><p>{module.single ? "Review and update this section." : "Review records and manage updates."}</p></div>
      {!module.single && allowCreate && <button className={styles.primary} disabled={!rows} onClick={() => { setOperationError(""); setRecord(undefined); setMode("edit"); }}>{module.path === "gallery" ? "Upload media" : "Add record"}</button>}
    </header>
    {error ? <div role="alert" className={styles.error}>{error} <button onClick={() => { setError(""); setAttempt(attempt + 1); }}>Retry</button></div>
      : !rows ? <div className={styles.skeleton} role="status" aria-label="Loading records" />
      : module.single ? <section className={styles.card}>
        {editable ? <Editor key={formVersion} module={module} record={rows[0]} onSave={save} busy={busy} /> : rows[0] ? <RecordDetails module={module} record={rows[0]} /> : <p>No settings available.</p>}
        {uploadIndicator}
      </section> : <>
        {disclosure && <section className={styles.card}><h2>Disclosure checklist</h2><ul className={styles.checklist}>{missing?.length ? missing.map(category => <li key={category}>{category} · Awaiting file</li>) : <li>All categories have an uploaded file.</li>}{expiring.map(item => <li key={item.id}>{asText(item.fields.title)} · {asText(item.fields.expiry) < today ? "Expired" : "Expires soon"} ({asText(item.fields.expiry)})</li>)}</ul></section>}
        <section className={styles.card}>
          <div className={styles.filters}>
            <label>Search<input type="search" value={search} onChange={event => { setSearch(event.target.value); setPaging({ ...paging, pageIndex: 0 }); }} /></label>
            {(module.filters ?? []).map(key => {
              const field = module.fields.find(item => item.key === key);
              if (!field) return null;
              const options = key === "type" && module.path === "admissions" ? [...field.options ?? [], "Not specified"] :
                field.options ?? [...new Set([filters[key], ...rows.map(item => asText(item.fields[key]))].filter(Boolean))].sort();
              return <label key={key}>{field.label}<select value={filters[key] ?? ""} onChange={event => { setFilters({ ...filters, [key]: event.target.value }); setPaging({ ...paging, pageIndex: 0 }); }}><option value="">All</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>;
            })}
            {serverPaged && (["from", "to"] as const).map(key => (
              <label key={key}>{key === "from" ? "Received from" : "Received through"}
                <input type="date" value={filters[key] ?? ""} onChange={event => {
                  const value = event.target.value;
                  setFilters(previous => ({
                    ...previous,
                    [key]: value,
                    ...(value && key === "from" && previous.to && value > previous.to ? { to: "" } : {}),
                    ...(value && key === "to" && previous.from && value < previous.from ? { from: "" } : {}),
                  }));
                  setPaging(previous => ({ ...previous, pageIndex: 0 }));
                }} />
              </label>
            ))}
            {module.path === "admissions" && <label>Follow-up date<input type="date" value={filters.followUp ?? ""} onChange={event => {
              setFilters({ ...filters, followUp: event.target.value });
              setPaging({ ...paging, pageIndex: 0 });
            }} /></label>}
            {module.path === "admissions" && can(session, module.path, "export") && <button disabled={!filtered.length} onClick={() => {
              if (!serverPaged) exportCsv(module, table.getSortedRowModel().rows.map(row => row.original));
              else downloadAdmissions(new URLSearchParams(pageQuery)).then(downloadCsv, report);
            }}>Export filtered CSV</button>}
            {module.view && <label>View<select value={view} onChange={event => setView(event.target.value)}><option value="table">Table</option><option value="cards">Cards</option>{module.view === "events" && <option value="calendar">Calendar</option>}</select></label>}
            {module.view === "gallery" && allowDelete && selected.length > 0 && <button onClick={() => { setOperationError(""); setDeleteIds(selected); }}>Delete selected ({selected.length})</button>}
          </div>
          {view === "calendar" ? <CalendarView rows={filtered} open={item => void open(item)} /> : !filtered.length ? <p role="status">{rows.length ? "No records match your filters." : "No records yet."}</p> :
            view === "cards" ? <div className={styles.recordGrid}>{visible.map(item => <article className={styles.recordCard} key={item.id}>
              {module.view === "gallery" && allowDelete && <label className={styles.checkbox}><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} /> Select {asText(item.fields.title)}</label>}
              {mediaField && <MediaPreview field={mediaField} value={item.fields[mediaField.key]} alt={asText(item.fields.alt) || asText(item.fields.title)} />}
              <h3>{asText(item.fields.title)}</h3><p>{[item.fields.category, item.fields.date, item.fields.status].map(asText).filter(Boolean).join(" · ")}</p>{actionButtons(item)}
            </article>)}</div> :
            <div className={styles.tableScroll} tabIndex={0} aria-label="Records table"><table>
              <thead>{table.getHeaderGroups().map(group => <tr key={group.id}>{module.view === "gallery" && allowDelete && <th scope="col">Select</th>}{group.headers.map(header => <th key={header.id} scope="col" aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined}><button onClick={header.column.getToggleSortingHandler()}>{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getIsSorted() === "asc" ? " ↑" : header.column.getIsSorted() === "desc" ? " ↓" : ""}</button></th>)}<th scope="col">Actions</th></tr>)}</thead>
              <tbody>{table.getRowModel().rows.map(row => <tr key={row.id}>{module.view === "gallery" && allowDelete && <td><input type="checkbox" aria-label={"Select " + asText(row.original.fields.title)} checked={selected.includes(row.id)} onChange={() => toggle(row.id)} /></td>}{row.getVisibleCells().map(cell => <td key={cell.id}>{cell.column.id === "status" && cell.getValue() ? <span className={styles.badge} data-contact-status={module.path === "contact-enquiries" ? String(cell.getValue()) : undefined}>{String(cell.getValue())}</span> : String(cell.getValue() || (module.path === "admissions" ? "Not specified" : "—"))}</td>)}<td>{actionButtons(row.original)}</td></tr>)}</tbody>
            </table></div>}
          {view !== "calendar" && filtered.length > 0 && <div className={styles.pagination}><span>{serverPaged ? total : filtered.length} records · Page {paging.pageIndex + 1} of {table.getPageCount()}</span><button disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Previous</button><button disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Next</button></div>}
        </section>
      </>}
    {operationError && !mode && !deleteIds.length && <p className={styles.error} role="alert">{operationError}</p>}
    {module.path === "profile" && rows && <PasswordChange permitted={editable} onFailure={report} />}
    {mode && <Dialog key={mode} title={mode === "view" ? asText(record?.fields.title) || "Record details" : record ? "Edit record" : "New record"} onClose={() => { setMode(null); setPendingBatch(undefined); }}>
      {operationError && <p role="alert" className={styles.error}>{operationError}</p>}
      {mode === "view" && record && <><RecordDetails module={module} record={record} /><div className={styles.actions}>
        {editable && <button className={styles.primary} disabled={busy || (serverPaged && module.path === "contact-enquiries" && !Object.hasOwn(record.fields, "notes"))} onClick={() => { setOperationError(""); setMode("edit"); }}>Edit record</button>}
        {editable && module.path === "contact-enquiries" && record.fields.status === "New" && <button disabled={busy} onClick={() => void markRead()}>Mark as read</button>}
        {module.path === "admissions" && !initialId && <Link href={"/admin/admissions/" + encodeURIComponent(record.id)}>Open enquiry page</Link>}
        {module.path === "users" && can(session, module.path, "reset") && <button disabled={busy || !record.fields.email} onClick={async () => {
          setBusy(true);
          try { await request<void>("users/" + encodeURIComponent(record.id) + "/reset-password", { method: "POST" }); toast.success("Password reset requested."); }
          catch (failure) { report(failure); }
          finally { setBusy(false); }
        }}>Request password reset</button>}
      </div></>}
      {mode === "edit" && (pendingBatch ? <button className={styles.primary} disabled={busy} onClick={() => void save(pendingBatch)}>Retry remaining uploads ({pendingBatch.length})</button> : <Editor module={module} record={record} busy={busy} onSave={save} />)}
      {uploadIndicator}
    </Dialog>}
    {deleteIds.length > 0 && <Dialog title="Confirm deletion" onClose={() => setDeleteIds([])}>
      <p>Delete {deleteIds.length} {deleteIds.length === 1 ? "record" : "records"}?</p>
      {operationError && <p role="alert" className={styles.error}>{operationError}</p>}
      <button className={styles.danger} disabled={busy} onClick={() => void remove()}>{busy ? "Deleting…" : "Delete permanently"}</button>
    </Dialog>}
  </>;
}

