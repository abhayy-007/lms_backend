import { JWT_COOKIE_NAME } from "../constants/roles.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAuthToken } from "../utils/jwt.js";

/**
 * Extract JWT from either the httpOnly `jwt` cookie or `Authorization: Bearer` header.
 * Supporting both makes same-origin cookie auth work seamlessly while allowing
 * cross-origin deployments and API clients to pass Bearer tokens.
 */
function extractToken(req) {
  const cookieToken = req.cookies?.[JWT_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Verify JWT and attach `req.user = { id, role }`.
 */
export function authenticate(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new ApiError(401, "Authentication required. Please log in."));
  }

  try {
    const decoded = verifyAuthToken(token);
    req.user = { id: decoded.sub, role: decoded.role };
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired session. Please log in again."));
  }
}

/**
 * Enforce that the authenticated user has one of the permitted roles.
 * @param {...string} allowedRoles
 */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required."));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to perform this action."));
    }
    return next();
  };
}
