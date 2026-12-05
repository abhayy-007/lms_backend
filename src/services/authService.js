import { ROLES } from "../constants/roles.js";
import { adminRepository } from "../repositories/adminRepository.js";
import { staffRepository } from "../repositories/staffRepository.js";
import { userRepository } from "../repositories/userRepository.js";
import { ApiError } from "../utils/ApiError.js";
import { signAuthToken } from "../utils/jwt.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

const ROLE_REPO_MAP = {
  [ROLES.ADMIN]: { repo: adminRepository, label: "Admin" },
  [ROLES.STAFF]: { repo: staffRepository, label: "Staff" },
  [ROLES.USER]: { repo: userRepository, label: "User" },
};

function serializeAccount(doc, idField, role) {
  return {
    id: doc[idField],
    name: doc.Name,
    contact: doc.Contact,
    role,
  };
}

/**
 * Shared authentication helper across Admin, Staff, and User roles.
 */
async function authenticateRole(role, id, password) {
  const entry = ROLE_REPO_MAP[role];
  if (!entry) {
    throw new ApiError(400, "Invalid user type.");
  }

  const account = await entry.repo.findById(id);
  const valid = account ? await verifyPassword(password, account.Password) : false;
  if (!valid) {
    throw new ApiError(401, `Invalid ${entry.label} ID or Password.`);
  }

  const user = serializeAccount(account, entry.repo.idField, role);
  const token = signAuthToken({ id: user.id, role });
  return { user, token };
}

export const authService = {
  async loginAdminOrStaff({ userType, id, password }) {
    const normalizedRole = typeof userType === "string" ? userType.trim().toLowerCase() : "";
    if (normalizedRole !== ROLES.ADMIN && normalizedRole !== ROLES.STAFF) {
      throw new ApiError(400, "Invalid user type. Must be 'admin' or 'staff'.");
    }
    return authenticateRole(normalizedRole, id, password);
  },

  async loginUser({ userID, password }) {
    return authenticateRole(ROLES.USER, userID, password);
  },

  async registerAdmin({ id, name, password, contact }) {
    const passwordHash = await hashPassword(password);
    const created = await adminRepository.create({ id, name, passwordHash, contact });
    return serializeAccount(created, adminRepository.idField, ROLES.ADMIN);
  },

  async registerUser({ userID, name, password, contact }) {
    const passwordHash = await hashPassword(password);
    const created = await userRepository.create({
      id: userID,
      name,
      passwordHash,
      contact,
    });
    return serializeAccount(created, userRepository.idField, ROLES.USER);
  },

  async getProfile(id, role) {
    const entry = ROLE_REPO_MAP[role];
    if (!entry) {
      throw new ApiError(401, "Invalid session role.");
    }
    const account = await entry.repo.findPublicById(id);
    if (!account) {
      throw new ApiError(404, "Authenticated account no longer exists.");
    }
    return serializeAccount(account, entry.repo.idField, role);
  },
};
