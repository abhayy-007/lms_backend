import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { setDatabaseForTesting } from "../src/config/db.js";
import { COLLECTIONS } from "../src/constants/roles.js";
import { seedDatabase } from "../src/seed/seedData.js";
import { createInMemoryDb } from "./helpers/inMemoryDb.js";

describe("seedDatabase", () => {
  let db;

  beforeEach(() => {
    db = createInMemoryDb();
    setDatabaseForTesting(db);
  });

  it("inserts dummy records across all 5 collections idempotently", async () => {
    const first = await seedDatabase();
    assert.deepEqual(first, {
      admins: 2,
      staff: 3,
      users: 4,
      books: 8,
      rentals: 4,
    });

    const second = await seedDatabase();
    assert.deepEqual(second, {
      admins: 0,
      staff: 0,
      users: 0,
      books: 0,
      rentals: 0,
    });

    const books = await db.collection(COLLECTIONS.BOOKS).find().toArray();
    assert.equal(books.length, 8);
  });
});
