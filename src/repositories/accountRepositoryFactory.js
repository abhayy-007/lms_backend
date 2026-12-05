import { getCollection } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Shared MongoDB repository factory for account collections (`Admin`, `Staff`, `Users`).
 * Parameterizes collection name and ID field so account CRUD is never duplicated.
 */
export function createAccountRepository({ collectionName, idField, entityLabel }) {
  return {
    idField,

    async findById(id) {
      const col = await getCollection(collectionName);
      return col.findOne({ [idField]: id });
    },

    async findPublicById(id) {
      const col = await getCollection(collectionName);
      return col.findOne({ [idField]: id }, { projection: { Password: 0 } });
    },

    async findAllPublic() {
      const col = await getCollection(collectionName);
      return col.find({}, { projection: { Password: 0 } }).toArray();
    },

    async create({ id, name, passwordHash, contact }) {
      const col = await getCollection(collectionName);
      const doc = {
        [idField]: id,
        Name: name,
        Password: passwordHash,
        Contact: contact,
      };
      try {
        await col.insertOne(doc);
        return doc;
      } catch (err) {
        if (err?.code === 11000) {
          throw new ApiError(409, `${entityLabel} ID '${id}' already exists.`);
        }
        throw err;
      }
    },

    async deleteById(id) {
      const col = await getCollection(collectionName);
      const result = await col.deleteOne({ [idField]: id });
      return result.deletedCount > 0;
    },
  };
}
