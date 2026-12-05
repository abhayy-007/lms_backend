import dotenv from "dotenv";

dotenv.config();

const parseClientUrls = (raw) =>
  (raw || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

/**
 * Centralized environment configuration so runtime checks and future settings
 * stay in one predictable place.
 */
export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  mongodbDb: process.env.MONGODB_DB || "lmsdb",
  jwtSecret: process.env.JWT_SECRET || "dev-fallback-jwt-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  clientUrls: parseClientUrls(process.env.CLIENT_URL),
  allowLegacyPlaintextPasswords:
    process.env.ALLOW_LEGACY_PLAINTEXT_PASSWORDS !== "false",
};
