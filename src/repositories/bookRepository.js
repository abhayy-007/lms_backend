import { getCollection } from "../config/db.js";
import { COLLECTIONS } from "../constants/roles.js";
import { ApiError } from "../utils/ApiError.js";

export const bookRepository = {
  async findAll() {
    const col = await getCollection(COLLECTIONS.BOOKS);
    return col.find({}).toArray();
  },

  async findById(bookID) {
    const col = await getCollection(COLLECTIONS.BOOKS);
    return col.findOne({ Book_ID: bookID });
  },

  async findNamesByIds(bookIDs) {
    const uniqueIds = [...new Set(bookIDs.filter(Boolean))];
    if (uniqueIds.length === 0) return new Map();

    const col = await getCollection(COLLECTIONS.BOOKS);
    const docs = await col
      .find({ Book_ID: { $in: uniqueIds } }, { projection: { Book_ID: 1, Name: 1 } })
      .toArray();
    return new Map(docs.map((doc) => [doc.Book_ID, doc.Name]));
  },

  async create({ bookID, category, name, author, copies }) {
    const col = await getCollection(COLLECTIONS.BOOKS);
    const doc = {
      Book_ID: bookID,
      Category: category,
      Name: name,
      Author: author,
      Copies: copies,
    };
    try {
      await col.insertOne(doc);
      return doc;
    } catch (err) {
      if (err?.code === 11000) {
        throw new ApiError(409, `Book ID '${bookID}' already exists.`);
      }
      throw err;
    }
  },

  async updateCopies(bookID, copies) {
    const col = await getCollection(COLLECTIONS.BOOKS);
    const result = await col.updateOne(
      { Book_ID: bookID },
      { $set: { Copies: copies } }
    );
    return result.matchedCount > 0;
  },

  async deleteById(bookID) {
    const col = await getCollection(COLLECTIONS.BOOKS);
    const result = await col.deleteOne({ Book_ID: bookID });
    return result.deletedCount > 0;
  },

  async decrementCopiesIfAvailable(bookID) {
    const col = await getCollection(COLLECTIONS.BOOKS);
    const result = await col.updateOne(
      { Book_ID: bookID, Copies: { $gt: 0 } },
      { $inc: { Copies: -1 } }
    );
    return result.modifiedCount > 0;
  },

  async incrementCopies(bookID) {
    const col = await getCollection(COLLECTIONS.BOOKS);
    await col.updateOne({ Book_ID: bookID }, { $inc: { Copies: 1 } });
  },
};
