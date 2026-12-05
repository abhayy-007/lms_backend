import { ApiError } from "../utils/ApiError.js";

/**
 * Validate and trim required string fields from a payload object.
 * @param {Record<string, unknown>} source
 * @param {string[]} requiredFields
 * @returns {Record<string, string>}
 */
export function requireNonEmptyStrings(source, requiredFields) {
  const cleaned = {};
  const missing = [];

  for (const field of requiredFields) {
    const raw = source?.[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) {
      missing.push(field);
    } else {
      cleaned[field] = value;
    }
  }

  if (missing.length > 0) {
    throw new ApiError(400, `Missing required fields: ${missing.join(", ")}.`);
  }

  return cleaned;
}

/**
 * Parse and validate an integer field with an optional lower bound.
 * @param {unknown} rawValue
 * @param {string} fieldName
 * @param {{ min?: number }} options
 * @returns {number}
 */
export function parseIntegerField(rawValue, fieldName, { min = 0 } = {}) {
  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < min) {
    throw new ApiError(400, `${fieldName} must be an integer greater than or equal to ${min}.`);
  }
  return parsed;
}
