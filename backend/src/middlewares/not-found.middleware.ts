import type { RequestHandler } from "express";
import { sendError } from "../utils/api.js";

export const notFound: RequestHandler = (_request, response) => {
  sendError(response, 404, "Route not found");
};
