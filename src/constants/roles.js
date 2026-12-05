export const ROLES = Object.freeze({
  ADMIN: "admin",
  STAFF: "staff",
  USER: "user",
});

export const COLLECTIONS = Object.freeze({
  ADMIN: "Admin",
  STAFF: "Staff",
  USERS: "Users",
  BOOKS: "Books",
  RENT: "Rent",
});

export const EXTENSION_STATUS = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const RENTAL_DURATION_DAYS = 14;
export const EXTENSION_DAYS = 7;
export const JWT_COOKIE_NAME = "jwt";
export const JWT_COOKIE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
