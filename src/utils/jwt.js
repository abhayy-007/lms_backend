import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Sign a JWT matching the original app's `sub` (user ID) and `role` claims.
 * @param {{ id: string, role: string }} payload
 * @returns {string}
 */
export function signAuthToken({ id, role }) {
  return jwt.sign({ role }, env.jwtSecret, {
    subject: id,
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * Verify and decode an auth JWT.
 * @param {string} token
 * @returns {{ sub: string, role: string, iat: number, exp: number }}
 */
export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
