import bcrypt from "bcryptjs";
import { env } from "../config/env.js";

const BCRYPT_ROUNDS = 10;
const BCRYPT_PREFIX = /^\$2[aby]\$/;

/**
 * Hash a plaintext password before persisting new accounts.
 * @param {string} plainPassword
 * @returns {Promise<string>}
 */
export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

/**
 * Verify a login password against a stored bcrypt hash, with optional fallback
 * for legacy plaintext records migrated from the Java/JSP database.
 * @param {string} plainPassword
 * @param {string} storedPassword
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  if (BCRYPT_PREFIX.test(storedPassword)) {
    return bcrypt.compare(plainPassword, storedPassword);
  }
  return env.allowLegacyPlaintextPasswords && plainPassword === storedPassword;
}
