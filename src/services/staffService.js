import { staffRepository } from "../repositories/staffRepository.js";
import { ApiError } from "../utils/ApiError.js";
import { hashPassword } from "../utils/password.js";

function mapStaff(doc) {
  return {
    staffID: doc.Staff_ID,
    name: doc.Name,
    contact: doc.Contact,
  };
}

export const staffService = {
  async getAllStaff() {
    const docs = await staffRepository.findAllPublic();
    return docs.map(mapStaff);
  },

  async addStaff({ staffID, name, password, contact }) {
    const passwordHash = await hashPassword(password);
    const created = await staffRepository.create({
      id: staffID,
      name,
      passwordHash,
      contact,
    });
    return mapStaff(created);
  },

  async deleteStaff(staffID) {
    const deleted = await staffRepository.deleteById(staffID);
    if (!deleted) {
      throw new ApiError(404, "Failed to delete staff. Staff ID may not exist.");
    }
  },
};
