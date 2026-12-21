import cors from "cors";
import type { Request } from "express";
import { settingsEnv } from "./env.js";

const allowedOrigins = (process.env.CORS_ORIGINS ?? "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

export const apiCors = cors<Request>((request, callback) => {
  const method = request.method === "OPTIONS" ? request.headers["access-control-request-method"] : request.method;
  const publicRead = /^\/api\/public(?:\/|$)/.test(request.url ?? "") && (method === "GET" || method === "HEAD");
  callback(null, {
    origin: publicRead ? [settingsEnv.frontendOrigin, ...allowedOrigins] : settingsEnv.frontendOrigin,
    credentials: request.headers.origin === settingsEnv.frontendOrigin,
    exposedHeaders: ["X-Request-Id"],
  });
});
