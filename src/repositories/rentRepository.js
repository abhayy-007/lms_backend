import { ObjectId } from "mongodb";
import { getCollection } from "../config/db.js";
import { COLLECTIONS, EXTENSION_STATUS } from "../constants/roles.js";
import { ApiError } from "../utils/ApiError.js";

function toObjectId(id) {
  if (!id || !ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid Rent ID format.");
  }
  return new ObjectId(id);
}

export const rentRepository = {
  async create({ bookID, borrowerName, borrowerContact, userID, rentDate, dueDate }) {
    const col = await getCollection(COLLECTIONS.RENT);
    const doc = {
      Book_ID: bookID,
      Borrower_Name: borrowerName,
      Borrower_Contact: borrowerContact,
      User_ID: userID,
      Rent_Date: rentDate,
      Due_Date: dueDate,
      Returned: false,
      Return_Date: null,
      Extension_Requested: false,
      Extension_Status: null,
      Extension_Request_Date: null,
    };
    const result = await col.insertOne(doc);
    return { ...doc, _id: result.insertedId };
  },

  async findById(rentID) {
    const col = await getCollection(COLLECTIONS.RENT);
    return col.findOne({ _id: toObjectId(rentID) });
  },

  async findAll() {
    const col = await getCollection(COLLECTIONS.RENT);
    return col.find({}).sort({ Rent_Date: -1, _id: -1 }).toArray();
  },

  async findByUserId(userID) {
    const col = await getCollection(COLLECTIONS.RENT);
    return col.find({ User_ID: userID }).sort({ Rent_Date: -1, _id: -1 }).toArray();
  },

  async findPendingExtensions() {
    const col = await getCollection(COLLECTIONS.RENT);
    return col.find({ Extension_Status: EXTENSION_STATUS.PENDING }).toArray();
  },

  async markReturned(rentID, returnDate) {
    const col = await getCollection(COLLECTIONS.RENT);
    const result = await col.updateOne(
      { _id: toObjectId(rentID), Returned: false },
      { $set: { Returned: true, Return_Date: returnDate } }
    );
    return result.modifiedCount > 0;
  },

  async requestExtension(rentID, requestDate) {
    const col = await getCollection(COLLECTIONS.RENT);
    const result = await col.updateOne(
      { _id: toObjectId(rentID), Returned: false },
      {
        $set: {
          Extension_Requested: true,
          Extension_Status: EXTENSION_STATUS.PENDING,
          Extension_Request_Date: requestDate,
        },
      }
    );
    return result.modifiedCount > 0;
  },

  async resolveExtension(rentID, status, newDueDate = null) {
    const col = await getCollection(COLLECTIONS.RENT);
    const updateFields = { Extension_Status: status };
    if (newDueDate) {
      updateFields.Due_Date = newDueDate;
    }
    const result = await col.updateOne(
      { _id: toObjectId(rentID) },
      { $set: updateFields }
    );
    return result.matchedCount > 0;
  },
};
