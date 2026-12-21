import type { Module } from "./modules";

export type Value = string | boolean | File | File[] | string[];
export type Fields = Record<string, Value>;
export type RecordData = { id: string; fields: Fields; history?: { date: string; text: string; kind?: string; administrator?: string | null; nextDate?: string }[] };
export type Session = { name: string; role: string; permissions: string[] };
export type Envelope<T> = { success: boolean; data: T; message?: string; pagination?: { total: number; page: number; pageSize: number } };
export type DashboardData = { counts: Record<string, number>; charts: Record<string, { name: string; total: number }[]>; recent: Record<string, { title: string; detail: string }[]> };

export function can(session: Session, path: string, action = "read") {
  return session.permissions.some(permission => permission === "*" || permission === path + ":*" || permission === path + ":" + action);
}

const publicBase = process.env.NEXT_PUBLIC_API_URL;
const base = typeof window === "undefined" ? (process.env.ADMIN_API_URL || publicBase)?.replace(/\/$/, "") : "/school-api";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    if (status === 401 && typeof window !== "undefined" && window.location.pathname !== "/admin/login") {
      window.location.replace("/admin/login");
    }
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<Envelope<T>> {
  if (!base) throw new ApiError("The administration API has not been configured.", 503);
  const headers = new Headers(init?.headers);
  if (init?.method && !["GET", "HEAD", "OPTIONS"].includes(init.method)) headers.set("X-SGS-Request", "1");
  if (typeof init?.body === "string") headers.set("Content-Type", "application/json");
  const response = await fetch(base + "/admin/" + path, { ...init, headers, credentials: "include", cache: "no-store" });
  if (response.status === 204) return { success: true, data: undefined as T };
  const payload = await response.json().catch(() => null) as Envelope<T> | null;
  if (!response.ok || !payload?.success) throw new ApiError(payload?.message || "The administration request could not be completed.", response.status);
  return payload;
}

export function uploadRecord(path: string, method: string, body: FormData, onProgress: (fraction: number) => void): Promise<RecordData> {
  return new Promise((resolve, reject) => {
    const upload = new XMLHttpRequest();
    upload.open(method, "/school-api/admin/" + path);
    upload.responseType = "json";
    upload.timeout = 180_000;
    upload.setRequestHeader("X-SGS-Request", "1");
    upload.upload.addEventListener("progress", event => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    });
    upload.addEventListener("load", () => {
      const payload = upload.response as Envelope<RecordData> | null;
      if (upload.status >= 200 && upload.status < 300 && payload?.success && payload.data) resolve(payload.data);
      else reject(new ApiError(payload?.message || "The upload could not be completed.", upload.status));
    });
    const interrupted = () => reject(new ApiError("The upload connection was interrupted.", 0));
    upload.addEventListener("error", interrupted);
    upload.addEventListener("timeout", interrupted);
    upload.addEventListener("abort", interrupted);
    onProgress(0);
    upload.send(body);
  });
}

export async function downloadAdmissions(params: URLSearchParams) {
  if (!base) throw new ApiError("The administration API has not been configured.", 503);
  const response = await fetch(base + "/admin/admissions/export?" + params, { credentials: "include", cache: "no-store" });
  if (!response.ok) throw new ApiError("The export could not be downloaded. Narrow your filters or sign in again.", response.status);
  return response.blob();
}

export const auth = {
  login: (email: string, password: string) => request<Session>("auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  logout: () => request<void>("auth/logout", { method: "POST" }),
  me: (cookie?: string) => request<Session>("auth/me", cookie ? { headers: { cookie } } : undefined),
};

export const endpoint = (module: Module, id?: string) => {
  const resource = module.endpoint ?? module.path;
  const suffix = id && !module.single ? "/" + encodeURIComponent(id) : "";
  return resource + suffix + (module.documentType ? "?type=" + encodeURIComponent(module.documentType) : "");
};

export function recordBody(fields: Fields) {
  const files = new FormData();
  const json: Record<string, string | boolean | string[]> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value instanceof File) files.append(key, value);
    else if (Array.isArray(value) && value[0] instanceof File) (value as File[]).forEach(file => files.append(key, file));
    else json[key] = value as string | boolean | string[];
  }
  if (Array.from(files.keys()).length === 0) return JSON.stringify(json);
  files.append("fields", JSON.stringify(json));
  return files;
}
