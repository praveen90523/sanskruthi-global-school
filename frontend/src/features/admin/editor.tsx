"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { isPublicMediaUrl } from "@/lib/media";
import type { Fields, RecordData, Value } from "./api";
import type { Field, Module } from "./modules";
import styles from "./admin.module.css";

const fileTypes = { image: ["image/jpeg", "image/png", "image/webp"], video: ["video/mp4", "video/webm"], pdf: ["application/pdf"] };
const mime = (kind: Field["kind"]) => kind === "images" ? fileTypes.image : kind === "image" || kind === "video" || kind === "pdf" ? fileTypes[kind] : [];
const uploadMaxBytes = Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_BYTES) || 10 * 1024 * 1024;
const maxSize = (kind: Field["kind"]) => Math.min(kind === "video" ? 50 : 10, uploadMaxBytes / (1024 * 1024));
const checkFile = (field: Field, file: File) => mime(field.kind).includes(file.type) && file.size <= maxSize(field.kind) * 1024 * 1024;
export const slugify = (title: string) => title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export function shown(field: Field, fields: Fields) {
  return !field.when || field.when[1].includes(String(fields[field.when[0]] ?? ""));
}
const isFile = (value: unknown): value is File => typeof File !== "undefined" && value instanceof File;
const mediaFields = ["image", "images", "pdf", "video"];
export const isMedia = (field: Field) => mediaFields.includes(field.kind ?? "");

function useFileUrl(value: Value | undefined) {
  const [local, setLocal] = useState<{ file: File; url: string }>();
  useEffect(() => {
    if (!isFile(value)) return;
    const url = URL.createObjectURL(value);
    const frame = requestAnimationFrame(() => setLocal({ file: value, url }));
    return () => { cancelAnimationFrame(frame); URL.revokeObjectURL(url); };
  }, [value]);
  if (isFile(value)) return local?.file === value ? local.url : undefined;
  return typeof value === "string" && isPublicMediaUrl(value) ? value : undefined;
}

export function MediaPreview({ field, value, alt }: { field: Field; value: Value | undefined; alt?: string }) {
  const url = useFileUrl(value);
  if (Array.isArray(value)) return <div className={styles.actions}>{value.map((file, index) => <MediaPreview key={index} field={{ ...field, kind: "image" }} value={file} alt={alt} />)}</div>;
  if (!url) return null;
  if (field.kind === "pdf") return <div className={styles.actions}><a href={url} target="_blank" rel="noreferrer">Preview PDF</a><a href={url} download={isFile(value) ? value.name : true}>Download PDF</a></div>;
  if (field.kind === "video") return <video className={styles.media} controls muted preload="metadata" src={url} />;
  // Admin previews can be local object URLs or URLs provided by the media service.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={styles.media} src={url} alt={alt ?? field.label} />;
}

export function Editor({ module, record, busy, onSave }: { module: Module; record?: RecordData; busy: boolean; onSave: (fields: Fields[]) => Promise<void> }) {
  const fields = module.fields.filter(field => {
    if (module.noCreate) return ["status", "notes", "followUp", "communication"].includes(field.key);
    if (module.path === "profile") return !["role", "lastLogin"].includes(field.key);
    if (module.path === "users" || module.documentType) return !["date", "lastLogin", "uploadDate"].includes(field.key) || field.label === "Issue date";
    return true;
  });
  const schema = z.record(z.string(), z.custom<Value>()).superRefine((values, context) => {
    if (module.documentType && values.status === "Published" && !values.pdf) context.addIssue({ code: "custom", path: ["pdf"], message: "Attach a PDF before publishing." });
    if (module.documentType === "cbse-disclosure" && values.status === "Published" && !values.category) context.addIssue({ code: "custom", path: ["category"], message: "Select a disclosure category before publishing." });
    for (const field of fields) {
      if (!shown(field, values)) continue;
      const value = values[field.key];
      const text = typeof value === "string" ? value.trim() : "";
      let message = "";
      if (field.required && !text && !value) message = field.label + " is required.";
      if (field.required && typeof value === "string" && !text) message = field.label + " is required.";
      if (text && field.kind === "email" && !z.string().email().safeParse(text).success) message = "Enter a valid email address.";
      if (text && field.kind === "url" && !/^https?:\/\//i.test(text)) message = "Use an HTTP or HTTPS URL.";
      if (text && field.kind === "number" && !/^\d+$/.test(text)) message = "Enter a non-negative whole number.";
      if (text && field.key === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text)) message = "Use lowercase letters, numbers and hyphens.";
      if (text && (field.key === "end" || field.key === "expiry") && typeof values.date === "string" && values.date && text < values.date) message = "Date must follow the start or issue date.";
      const attachments = isFile(value) ? [value] : Array.isArray(value) ? value.filter(isFile) : [];
      if (attachments.some(file => !checkFile(field, file))) message = "Select an allowed file no larger than " + maxSize(field.kind) + " MB.";
      if (message) context.addIssue({ code: "custom", path: [field.key], message });
    }
  });
  const defaults: Fields = {};
  for (const field of fields) defaults[field.key] = record?.fields[field.key] ?? (field.kind === "check" ? field.key.startsWith("show") || ["admissionsOpen", "enquiriesOpen", "admissionEnquiriesOpen"].includes(field.key) : field.key === "status" ? field.options?.[0] ?? "" : "");
  const { register, handleSubmit, setValue, control, formState: { errors, isSubmitting } } = useForm<Fields>({ defaultValues: defaults, resolver: zodResolver(schema) });
  const values = useWatch({ control }) as Fields;
  const [fileError, setFileError] = useState("");
  const [batch, setBatch] = useState<File[]>([]);
  const batchGallery = module.path === "gallery" && !record;

  function attach(field: Field, files: File[]) {
    setFileError("");
    if (files.some(file => !checkFile(field, file))) {
      setFileError(field.label + " requires a supported format and files up to " + maxSize(field.kind) + " MB each.");
      return;
    }
    if (batchGallery && field.key === "image") setBatch(files);
    setValue(field.key, field.kind === "images" ? files : files[0] ?? "", { shouldValidate: true });
  }
  async function submit(input: Fields) {
    const result: Fields = {};
    for (const field of fields) {
      const value = input[field.key];
      if (value !== undefined && shown(field, input)) result[field.key] = typeof value === "string" ? value.trim() : value;
    }
    if (module.path === "news" && !result.slug) result.slug = slugify(String(result.title ?? ""));
    if (batch.length > 1 && result.video) {
      setFileError("Upload a video separately when adding multiple gallery images.");
      return;
    }
    if (batchGallery && batch.length > 1) await onSave(batch.map((file, index) => ({ ...result, title: String(result.title) + " " + (index + 1), image: file })));
    else await onSave([result]);
  }
  const formFields: ReactNode[] = [];
  for (const field of fields.filter(field => shown(field, values))) {
    const section = module.sections?.find(section => section.startsAt === field.key);
    if (section) formFields.push(<h3 key={section.title} className={styles.full}>{section.title}</h3>);
    const registration = register(field.key);
    const error = errors[field.key]?.message;
    const label = field.label + (field.required ? " *" : "");
    if (isMedia(field)) {
      const batchImages = batchGallery && field.key === "image";
      const multiple = field.kind === "images" || batchImages;
      formFields.push(<div key={field.key} className={styles.full}>
        <label>{label}<input type="file" accept={mime(field.kind).join(",")} multiple={multiple} onChange={event => {
          const files = Array.from(event.target.files ?? []);
          if (files.length) attach(field, files);
          event.target.value = "";
        }} /></label>
        {(field.kind === "image" || field.kind === "images") && <div className={styles.drop} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); attach(field, Array.from(event.dataTransfer.files).slice(0, multiple ? undefined : 1)); }}>Drop {multiple ? "images" : "an image"} here</div>}
        <MediaPreview field={field} value={batchImages && batch.length ? batch : values[field.key]} alt={String(values.alt || field.label)} />
        {Boolean(values[field.key]) && <button type="button" onClick={() => attach(field, [])}>Remove {field.label.toLowerCase()}</button>}
        {error && <small role="alert">{error}</small>}
      </div>);
      continue;
    }
    formFields.push(<label className={field.kind === "check" ? styles.checkbox : field.kind === "long" ? styles.full : undefined} key={field.key}>
      {field.kind !== "check" && label}
        {field.kind === "select" ? <select {...registration} aria-invalid={Boolean(error)}><option value="">Select {field.label.toLowerCase()}</option>{field.key === "status" && typeof defaults.status === "string" && defaults.status && !field.options?.includes(defaults.status) && <option>{defaults.status}</option>}{field.options?.map(option => <option value={option} key={option}>{option === "campus_visit" ? "Campus visit" : field.key === "communication" ? option.charAt(0).toUpperCase() + option.slice(1) : option}</option>)}</select>
        : field.kind === "long" ? <textarea {...registration} aria-invalid={Boolean(error)} rows={5} />
        : <input {...registration} aria-invalid={Boolean(error)} type={field.kind === "check" ? "checkbox" : field.kind ?? "text"} placeholder={field.key === "slug" ? "Generated from title if blank" : undefined} />}
      {field.kind === "check" && label}
      {error && <small role="alert">{error}</small>}
    </label>);
  }
  return <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
    {formFields}
    {fileError && <p className={styles.error + " " + styles.full} role="alert">{fileError}</p>}
    <div className={styles.full}><button className={styles.primary} disabled={busy || isSubmitting}>{busy || isSubmitting ? "Saving…" : "Save changes"}</button></div>
  </form>;
}
