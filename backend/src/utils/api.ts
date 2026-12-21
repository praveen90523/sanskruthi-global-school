import type { ErrorRequestHandler, Response } from "express";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function send(response: Response, data: unknown, status = 200) {
  response.status(status).json({ success: true, data });
}

const errorCodes: Partial<Record<number, string>> = {
  400: "BAD_REQUEST", 401: "AUTHENTICATION_REQUIRED", 403: "FORBIDDEN", 404: "NOT_FOUND",
  405: "METHOD_NOT_ALLOWED", 409: "CONFLICT", 413: "PAYLOAD_TOO_LARGE",
  422: "VALIDATION_ERROR", 429: "RATE_LIMITED", 503: "SERVICE_UNAVAILABLE",
};

export function sendError(response: Response, status: number, message: string, details?: { errors: unknown[] }) {
  response.status(status).json({ success: false, message, code: errorCodes[status] ?? "INTERNAL_ERROR", ...details });
}

export const handleError: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) { next(error); return; }
  if (error instanceof ZodError) {
    sendError(response, 422, error.issues[0]?.message ?? "Validation failed.", { errors: error.issues.map(issue => ({ path: issue.path, message: issue.message })) });
    return;
  }
  if (error instanceof ApiError) {
    sendError(response, error.status, error.message);
    return;
  }
  if (error?.code === "ER_DUP_ENTRY") {
    sendError(response, 409, "A conflicting record already exists.");
    return;
  }
  if (["ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR", "ER_NO_SUCH_TABLE", "ECONNREFUSED", "ETIMEDOUT", "PROTOCOL_CONNECTION_LOST", "ENOTFOUND"].includes(error?.code)) {
    sendError(response, 503, "Database unavailable or migrations pending.");
    return;
  }
  if (error?.code === "LIMIT_FILE_SIZE" || error?.status === 413) {
    sendError(response, 413, "The request or attachment is too large.");
    return;
  }
  if (typeof error?.code === "string" && error.code.startsWith("LIMIT_")) {
    sendError(response, 400, "The multipart upload exceeded the permitted limits.");
    return;
  }
  if (error?.status === 400) {
    sendError(response, 400, "Invalid request body.");
    return;
  }
  if (error?.code === "ENOENT" || error?.status === 404) {
    sendError(response, 404, "Resource not found.");
    return;
  }
  console.error(JSON.stringify({ event: "api_error", requestId: response.get("X-Request-Id"), code: typeof error?.code === "string" ? error.code : "UNKNOWN" }));
  sendError(response, 500, "The request could not be completed.");
};
