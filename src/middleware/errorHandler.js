import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Fallback middleware for unmatched API routes.
 */
export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized JSON error formatter.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: "A record with that identifier already exists.",
    });
  }

  if (err?.name === "BSONError") {
    return res.status(400).json({ error: "Invalid identifier format." });
  }

  if (!env.isProd) {
    console.error("[Unhandled Error]", err);
  }

  return res.status(500).json({
    error: "An unexpected server error occurred.",
  });
}
