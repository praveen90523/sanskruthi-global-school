import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { auth, type Session } from "./api";

export const getSession = cache(async (): Promise<Session | null> => {
  const name = process.env.ADMIN_SESSION_COOKIE || "school_admin_session";
  const cookie = (await cookies()).get(name);
  if (!cookie) return null;
  try {
    const { data } = await auth.me(name + "=" + encodeURIComponent(cookie.value));
    return data?.name && Array.isArray(data.permissions) ? data : null;
  }
  catch { return null; }
});
