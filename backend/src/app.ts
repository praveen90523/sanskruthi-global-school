import express from "express";
import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { apiCors } from "./config/cors.js";
import { notFound } from "./middlewares/not-found.middleware.js";
import { routes } from "./routes/index.js";
import { handleError } from "./utils/api.js";
import { settingsEnv } from "./config/env.js";

export const app = express();

app.disable("x-powered-by");
if (settingsEnv.TRUSTED_PROXY_IPS.length) app.set("trust proxy", settingsEnv.TRUSTED_PROXY_IPS);
app.use((request, response, next) => {
  const requestId = randomUUID();
  response.set("X-Request-Id", requestId);
  if (settingsEnv.NODE_ENV !== "test") {
    const start = performance.now();
    response.once("finish", () => console.info(JSON.stringify({
      event: "http_request", requestId, method: request.method, status: response.statusCode,
      durationMs: Math.round(performance.now() - start),
    })));
  }
  next();
});
app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
app.use(apiCors);
app.use("/api", (request, response, next) => {
  if (request.path.startsWith("/admin") || !["GET", "HEAD"].includes(request.method)) {
    response.set("Cache-Control", "no-store");
  }
  next();
});
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));
app.use(cookieParser());
app.use(routes);
app.use(notFound);
app.use(handleError);
