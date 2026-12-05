import { env } from "../config/env.js";
import { JWT_COOKIE_MAX_AGE_MS, JWT_COOKIE_NAME } from "../constants/roles.js";
import { requireNonEmptyStrings } from "../middleware/validate.js";
import { authService } from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function getJwtCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    // Cross-origin deployments (e.g., Netlify frontend + hosted API) require SameSite=None over HTTPS.
    sameSite: env.isProd ? "none" : "lax",
    path: "/",
    maxAge: JWT_COOKIE_MAX_AGE_MS,
  };
}

function sendAuthResponse(res, { user, token }) {
  res.cookie(JWT_COOKIE_NAME, token, getJwtCookieOptions());
  return res.status(200).json({ user, token });
}

export const authController = {
  loginAdminOrStaff: asyncHandler(async (req, res) => {
    const { userType, id, password } = requireNonEmptyStrings(req.body, [
      "userType",
      "id",
      "password",
    ]);
    const result = await authService.loginAdminOrStaff({ userType, id, password });
    return sendAuthResponse(res, result);
  }),

  loginUser: asyncHandler(async (req, res) => {
    const { userID, password } = requireNonEmptyStrings(req.body, [
      "userID",
      "password",
    ]);
    const result = await authService.loginUser({ userID, password });
    return sendAuthResponse(res, result);
  }),

  registerAdmin: asyncHandler(async (req, res) => {
    const { id, name, password, contact } = requireNonEmptyStrings(req.body, [
      "id",
      "name",
      "password",
      "contact",
    ]);
    const admin = await authService.registerAdmin({ id, name, password, contact });
    return res.status(201).json({
      message: "Admin created successfully.",
      user: admin,
    });
  }),

  registerUser: asyncHandler(async (req, res) => {
    const { userID, name, password, contact } = requireNonEmptyStrings(req.body, [
      "userID",
      "name",
      "password",
      "contact",
    ]);
    const user = await authService.registerUser({ userID, name, password, contact });
    return res.status(201).json({
      message: "User registration successful.",
      user,
    });
  }),

  logout: asyncHandler(async (_req, res) => {
    const { maxAge: _ignored, ...clearOptions } = getJwtCookieOptions();
    res.clearCookie(JWT_COOKIE_NAME, clearOptions);
    return res.status(200).json({ message: "Logged out successfully." });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user.id, req.user.role);
    return res.status(200).json({ user });
  }),
};
