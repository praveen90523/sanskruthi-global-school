import { z } from "zod";
import { isIP } from "node:net";

const integer = (fallback: number, max: number) => z.coerce.number().int().min(1).max(max).default(fallback);
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: integer(5000, 65535),
  DB_HOST: z.string().min(1).default("127.0.0.1"),
  DB_PORT: integer(3306, 65535),
  DB_USER: z.string().trim().optional(),
  DB_PASSWORD: z.string().optional(),
  DB_NAME: z.string().regex(/^[a-zA-Z0-9_]{1,64}$/).default("sanskruti_global_school"),
  DB_TLS: z.enum(["disabled", "verify-identity"]).default("disabled"),
  DB_TLS_CA_FILE: z.string().trim().optional(),
  JWT_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().regex(/^[1-9]\d{0,4}[smhd]$/).default("1h"),
  SESSION_IDLE_MINUTES: integer(30, 1440),
  FRONTEND_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:3000"),
  TRUSTED_PROXY_IPS: z.string().default("").transform(value => value.split(",").map(ip => ip.trim()).filter(Boolean))
    .refine(ips => ips.every(ip => Boolean(isIP(ip))), "List only trusted reverse proxy IP addresses."),
  ADMIN_SESSION_COOKIE: z.string().regex(/^[\w-]+$/).default("school_admin_session"),
  UPLOAD_DIR: z.string().min(1).default("uploads"),
  MAX_FILE_SIZE: integer(10 * 1024 * 1024, 100 * 1024 * 1024),
}).superRefine((settings, context) => {
  if (settings.DB_TLS === "verify-identity" && isIP(settings.DB_HOST)) {
    context.addIssue({ code: "custom", path: ["DB_HOST"], message: "Use the DNS hostname on the database certificate." });
  }
  if (settings.NODE_ENV !== "production") return;
  if (settings.DB_TLS === "disabled" && !["127.0.0.1", "::1", "localhost"].includes(settings.DB_HOST)) {
    context.addIssue({ code: "custom", path: ["DB_TLS"], message: "Remote production MySQL requires verified TLS." });
  }
  if (Buffer.byteLength(settings.JWT_SECRET ?? "") < 32) {
    context.addIssue({ code: "custom", path: ["JWT_SECRET"], message: "Configure a signing secret of at least 32 bytes." });
  }
  if (!settings.FRONTEND_URL.startsWith("https://")) {
    context.addIssue({ code: "custom", path: ["FRONTEND_URL"], message: "Configure the HTTPS frontend URL." });
  }
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error("Invalid environment settings: " + parsed.error.issues.map(issue => issue.path.join(".")).join(", "));
const settings = parsed.data;
const unitSeconds = { s: 1, m: 60, h: 3600, d: 86400 };
const unit = settings.JWT_EXPIRES_IN.slice(-1) as keyof typeof unitSeconds;
export const settingsEnv = {
  ...settings,
  frontendOrigin: new URL(settings.FRONTEND_URL).origin,
  sessionSeconds: Math.min(86400 * 7, Number(settings.JWT_EXPIRES_IN.slice(0, -1)) * unitSeconds[unit]),
};
