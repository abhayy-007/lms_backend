import { bookRepository } from "../repositories/bookRepository.js";
import { ApiError } from "../utils/ApiError.js";

function mapBook(doc) {
  return {
    bookID: doc.Book_ID,
    category: doc.Category,
    name: doc.Name,
    author: doc.Author,
    copies: doc.Copies,
  };
}

export const bookService = {
  async getAllBooks() {
    const docs = await bookRepository.findAll();
    return docs.map(mapBook);
  },

  async addBook({ bookID, category, name, author, copies }) {
    const created = await bookRepository.create({
      bookID,
      category,
      name,
      author,
      copies,
    });
    return mapBook(created);
  },

  async updateCopies(bookID, copies) {
    const updated = await bookRepository.updateCopies(bookID, copies);
    if (!updated) {
      throw new ApiError(404, "Failed to update book copies. Book ID not found.");
    }
  },

  async deleteBook(bookID) {
    const deleted = await bookRepository.deleteById(bookID);
    if (!deleted) {
      throw new ApiError(404, "Failed to delete book. Book ID not found.");
    }
  },
};
