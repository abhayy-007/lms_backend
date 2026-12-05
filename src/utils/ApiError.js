/**
 * Structured HTTP error used by services and controllers so the global error
 * middleware can return consistent JSON responses.
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}
