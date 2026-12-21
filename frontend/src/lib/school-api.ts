export const publicSchoolApi = process.env.ADMIN_API_URL || process.env.NEXT_PUBLIC_API_URL;

export async function schoolApi<T>(path: string): Promise<T | undefined> {
  if (!publicSchoolApi) return undefined;
  try {
    const response = await fetch(publicSchoolApi.replace(/\/$/, "") + "/" + path, { cache: "no-store", signal: AbortSignal.timeout(3500) });
    if (!response.ok) return undefined;
    const result = await response.json() as { success: boolean; data: T };
    return result.success ? result.data : undefined;
  } catch { return undefined; }
}
