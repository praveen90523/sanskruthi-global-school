import { endpoint, request, recordBody, uploadRecord, type DashboardData, type Fields, type RecordData } from "./api";
import type { Module } from "./modules";

export const service = {
  async page(module: Module, params: URLSearchParams, signal: AbortSignal) {
    return request<RecordData[]>(endpoint(module) + "?" + params, { signal });
  },
  async list(module: Module): Promise<RecordData[]> {
    const result = await request<RecordData | RecordData[] | null>(endpoint(module));
    if (!Array.isArray(result.data)) return result.data ? [result.data] : [];
    const records = [...result.data];
    let pagination = result.pagination;
    for (let page = (pagination?.page ?? 0) + 1; pagination && records.length < pagination.total; page++) {
      const url = endpoint(module);
      const next = await request<RecordData[]>(url + (url.includes("?") ? "&" : "?") + "page=" + page);
      if (!next.data.length || next.pagination?.page !== page) break;
      records.push(...next.data);
      pagination = next.pagination;
    }
    return records;
  },
  async detail(module: Module, record: RecordData) {
    return (await request<RecordData>(endpoint(module, record.id))).data;
  },
  async save(module: Module, fields: Fields, id?: string, onUpload?: (fraction: number) => void) {
    const path = endpoint(module, id);
    const method = id || module.single ? "PATCH" : "POST";
    const body = recordBody(fields);
    if (body instanceof FormData && onUpload) return uploadRecord(path, method, body, onUpload);
    return (await request<RecordData>(path, { method, body })).data;
  },
  async remove(module: Module, id: string) {
    await request<void>(endpoint(module, id), { method: "DELETE" });
  },
  async dashboard(): Promise<DashboardData> {
    return (await request<DashboardData>("dashboard?view=summary")).data;
  },
};
