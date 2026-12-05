import { parseIntegerField, requireNonEmptyStrings } from "../middleware/validate.js";
import { bookService } from "../services/bookService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const bookController = {
  list: asyncHandler(async (_req, res) => {
    const books = await bookService.getAllBooks();
    return res.status(200).json({ books });
  }),

  create: asyncHandler(async (req, res) => {
    const { bookID, category, name, author } = requireNonEmptyStrings(req.body, [
      "bookID",
      "category",
      "name",
      "author",
    ]);
    const copies = parseIntegerField(req.body?.copies, "copies", { min: 0 });
    const book = await bookService.addBook({ bookID, category, name, author, copies });
    return res.status(201).json({ message: "Book added successfully.", book });
  }),

  updateCopies: asyncHandler(async (req, res) => {
    const bookID = req.params.bookID?.trim();
    const copies = parseIntegerField(req.body?.copies, "copies", { min: 1 });
    await bookService.updateCopies(bookID, copies);
    return res.status(200).json({ message: "Book copies updated successfully." });
  }),

  remove: asyncHandler(async (req, res) => {
    const bookID = req.params.bookID?.trim();
    await bookService.deleteBook(bookID);
    return res.status(200).json({ message: "Book deleted successfully." });
  }),
};
