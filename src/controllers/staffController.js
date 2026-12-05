import { requireNonEmptyStrings } from "../middleware/validate.js";
import { staffService } from "../services/staffService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const staffController = {
  list: asyncHandler(async (_req, res) => {
    const staff = await staffService.getAllStaff();
    return res.status(200).json({ staff });
  }),

  create: asyncHandler(async (req, res) => {
    const { staffID, name, password, contact } = requireNonEmptyStrings(req.body, [
      "staffID",
      "name",
      "password",
      "contact",
    ]);
    const created = await staffService.addStaff({ staffID, name, password, contact });
    return res.status(201).json({
      message: "Staff member added successfully.",
      staff: created,
    });
  }),

  remove: asyncHandler(async (req, res) => {
    const staffID = req.params.staffID?.trim();
    await staffService.deleteStaff(staffID);
    return res.status(200).json({ message: "Staff member deleted successfully." });
  }),
};
