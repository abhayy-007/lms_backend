import { requireNonEmptyStrings } from "../middleware/validate.js";
import { rentService } from "../services/rentService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const rentController = {
  rentBook: asyncHandler(async (req, res) => {
    const { bookID, userID } = requireNonEmptyStrings(req.body, [
      "bookID",
      "userID",
    ]);
    const rental = await rentService.rentBook({ bookID, userID });
    return res.status(201).json({
      message: "Book rented successfully!",
      rental,
    });
  }),

  returnBook: asyncHandler(async (req, res) => {
    const rentID = req.params.rentID?.trim();
    await rentService.returnBook(rentID);
    return res.status(200).json({ message: "Book returned successfully!" });
  }),

  listAll: asyncHandler(async (req, res) => {
    const activeOnly = req.query.active === "true";
    const rentals = await rentService.getAllRentals({ activeOnly });
    return res.status(200).json({ rentals });
  }),

  listMine: asyncHandler(async (req, res) => {
    const rentals = await rentService.getRentalsByUser(req.user.id);
    return res.status(200).json({ rentals });
  }),

  requestExtension: asyncHandler(async (req, res) => {
    const rentID = req.params.rentID?.trim();
    await rentService.requestExtension(rentID, req.user.id);
    return res.status(200).json({ message: "Extension request submitted." });
  }),

  listPendingExtensions: asyncHandler(async (_req, res) => {
    const requests = await rentService.getPendingExtensions();
    return res.status(200).json({ requests });
  }),

  handleExtension: asyncHandler(async (req, res) => {
    const rentID = req.params.rentID?.trim();
    const { action } = requireNonEmptyStrings(req.body, ["action"]);
    const result = await rentService.handleExtension(rentID, action.toLowerCase());
    return res.status(200).json({
      message: `Extension ${result.status}.`,
      ...result,
    });
  }),
};
