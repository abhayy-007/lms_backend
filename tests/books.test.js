import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { setDatabaseForTesting } from "../src/config/db.js";
import { bookService } from "../src/services/bookService.js";
import { createInMemoryDb } from "./helpers/inMemoryDb.js";

describe("bookService", () => {
  beforeEach(() => {
    setDatabaseForTesting(createInMemoryDb());
  });

  it("adds, updates copies, lists, and deletes books", async () => {
    const added = await bookService.addBook({
      bookID: "B001",
      category: "Fiction",
      name: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      copies: 5,
    });
    assert.equal(added.bookID, "B001");
    assert.equal(added.copies, 5);

    await bookService.updateCopies("B001", 10);
    const books = await bookService.getAllBooks();
    assert.equal(books.length, 1);
    assert.equal(books[0].copies, 10);

    await bookService.deleteBook("B001");
    assert.equal((await bookService.getAllBooks()).length, 0);

    await assert.rejects(() => bookService.deleteBook("MISSING"), {
      statusCode: 404,
    });
  });

  it("rejects duplicate Book_ID", async () => {
    await bookService.addBook({
      bookID: "B001",
      category: "Fiction",
      name: "Book 1",
      author: "Author",
      copies: 2,
    });

    await assert.rejects(
      () =>
        bookService.addBook({
          bookID: "B001",
          category: "Fiction",
          name: "Book 2",
          author: "Author",
          copies: 3,
        }),
      { statusCode: 409 }
    );
  });
});
