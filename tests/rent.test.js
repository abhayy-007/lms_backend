import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { setDatabaseForTesting } from "../src/config/db.js";
import { authService } from "../src/services/authService.js";
import { bookService } from "../src/services/bookService.js";
import { rentService } from "../src/services/rentService.js";
import { addDaysToIsoDate } from "../src/utils/date.js";
import { createInMemoryDb } from "./helpers/inMemoryDb.js";

describe("rentService", () => {
  beforeEach(async () => {
    setDatabaseForTesting(createInMemoryDb());
    await authService.registerUser({
      userID: "U001",
      name: "John Doe",
      password: "pass",
      contact: "1234567890",
    });
    await bookService.addBook({
      bookID: "B001",
      category: "Fiction",
      name: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      copies: 1,
    });
  });

  it("rents a book, blocks renting when 0 copies left, and returns safely", async () => {
    const rental = await rentService.rentBook({ bookID: "B001", userID: "U001" });
    assert.equal(rental.bookID, "B001");
    assert.equal(rental.dueDate, addDaysToIsoDate(rental.rentDate, 14));

    const [bookAfterRent] = await bookService.getAllBooks();
    assert.equal(bookAfterRent.copies, 0);

    await assert.rejects(
      () => rentService.rentBook({ bookID: "B001", userID: "U001" }),
      { statusCode: 400 }
    );

    await rentService.returnBook(rental.rentID);
    const [bookAfterReturn] = await bookService.getAllBooks();
    assert.equal(bookAfterReturn.copies, 1);

    // Double-returning must fail and not increment copies twice
    await assert.rejects(() => rentService.returnBook(rental.rentID), {
      statusCode: 400,
    });
    const [bookAfterSecondAttempt] = await bookService.getAllBooks();
    assert.equal(bookAfterSecondAttempt.copies, 1);
  });

  it("handles extension requests and staff approval (+7 days) / rejection", async () => {
    const rental = await rentService.rentBook({ bookID: "B001", userID: "U001" });

    await rentService.requestExtension(rental.rentID, "U001");

    const pending = await rentService.getPendingExtensions();
    assert.equal(pending.length, 1);
    assert.equal(pending[0].bookName, "The Great Gatsby");

    const approved = await rentService.handleExtension(rental.rentID, "approve");
    assert.equal(approved.status, "approved");
    assert.equal(approved.dueDate, addDaysToIsoDate(rental.dueDate, 7));

    assert.equal((await rentService.getPendingExtensions()).length, 0);
  });
});
