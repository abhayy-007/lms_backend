import {
  EXTENSION_DAYS,
  EXTENSION_STATUS,
  RENTAL_DURATION_DAYS,
} from "../constants/roles.js";
import { bookRepository } from "../repositories/bookRepository.js";
import { rentRepository } from "../repositories/rentRepository.js";
import { userRepository } from "../repositories/userRepository.js";
import { ApiError } from "../utils/ApiError.js";
import { addDaysToIsoDate, formatIsoDate } from "../utils/date.js";

function mapRental(doc, bookNamesMap) {
  return {
    rentID: doc._id.toString(),
    bookID: doc.Book_ID,
    bookName: bookNamesMap.get(doc.Book_ID) || "Unknown",
    borrowerName: doc.Borrower_Name,
    borrowerContact: doc.Borrower_Contact,
    userID: doc.User_ID,
    rentDate: doc.Rent_Date,
    dueDate: doc.Due_Date,
    returned: Boolean(doc.Returned),
    returnDate: doc.Return_Date ?? null,
    extensionRequested: Boolean(doc.Extension_Requested),
    extensionStatus: doc.Extension_Status ?? null,
    extensionRequestDate: doc.Extension_Request_Date ?? null,
  };
}

async function enrichRentals(docs) {
  const bookNamesMap = await bookRepository.findNamesByIds(
    docs.map((doc) => doc.Book_ID)
  );
  return docs.map((doc) => mapRental(doc, bookNamesMap));
}

export const rentService = {
  async rentBook({ bookID, userID }) {
    const user = await userRepository.findPublicById(userID);
    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    const decremented = await bookRepository.decrementCopiesIfAvailable(bookID);
    if (!decremented) {
      throw new ApiError(
        400,
        "Unable to rent the book. Either the book ID is invalid or no copies are available."
      );
    }

    const rentDate = formatIsoDate();
    const dueDate = addDaysToIsoDate(rentDate, RENTAL_DURATION_DAYS);

    try {
      const created = await rentRepository.create({
        bookID,
        borrowerName: user.Name,
        borrowerContact: user.Contact,
        userID,
        rentDate,
        dueDate,
      });

      return {
        rentID: created._id.toString(),
        bookID,
        userID,
        userName: user.Name,
        rentDate,
        dueDate,
      };
    } catch (error) {
      // Restore book inventory if inserting the rental document fails.
      await bookRepository.incrementCopies(bookID);
      throw error;
    }
  },

  async returnBook(rentID) {
    const rental = await rentRepository.findById(rentID);
    if (!rental) {
      throw new ApiError(404, "Failed to return book. Invalid Rent ID.");
    }
    if (rental.Returned) {
      throw new ApiError(400, "This book has already been returned.");
    }

    const updated = await rentRepository.markReturned(rentID, formatIsoDate());
    if (!updated) {
      throw new ApiError(400, "This book has already been returned.");
    }

    await bookRepository.incrementCopies(rental.Book_ID);
  },

  async getAllRentals({ activeOnly = false } = {}) {
    const docs = await rentRepository.findAll();
    const filtered = activeOnly ? docs.filter((doc) => !doc.Returned) : docs;
    return enrichRentals(filtered);
  },

  async getRentalsByUser(userID) {
    const docs = await rentRepository.findByUserId(userID);
    return enrichRentals(docs);
  },

  async requestExtension(rentID, userID) {
    const rental = await rentRepository.findById(rentID);
    if (!rental) {
      throw new ApiError(404, "Rental record not found.");
    }
    if (rental.User_ID !== userID) {
      throw new ApiError(403, "You can only request extensions for your own rentals.");
    }
    if (rental.Returned) {
      throw new ApiError(400, "Cannot extend a book that has already been returned.");
    }
    if (rental.Extension_Status === EXTENSION_STATUS.PENDING) {
      throw new ApiError(400, "An extension request is already pending for this rental.");
    }
    if (rental.Extension_Status === EXTENSION_STATUS.APPROVED) {
      throw new ApiError(400, "An extension has already been approved for this rental.");
    }

    await rentRepository.requestExtension(rentID, formatIsoDate());
  },

  async getPendingExtensions() {
    const docs = await rentRepository.findPendingExtensions();
    return enrichRentals(docs);
  },

  async handleExtension(rentID, action) {
    if (action !== "approve" && action !== "reject") {
      throw new ApiError(400, "Action must be 'approve' or 'reject'.");
    }

    const rental = await rentRepository.findById(rentID);
    if (!rental) {
      throw new ApiError(404, "Rental record not found.");
    }
    if (rental.Returned) {
      throw new ApiError(400, "Cannot process extension for a returned book.");
    }
    if (rental.Extension_Status !== EXTENSION_STATUS.PENDING) {
      throw new ApiError(400, "No pending extension request found for this rental.");
    }

    if (action === "approve") {
      const newDueDate = addDaysToIsoDate(rental.Due_Date, EXTENSION_DAYS);
      await rentRepository.resolveExtension(
        rentID,
        EXTENSION_STATUS.APPROVED,
        newDueDate
      );
      return { status: EXTENSION_STATUS.APPROVED, dueDate: newDueDate };
    }

    await rentRepository.resolveExtension(rentID, EXTENSION_STATUS.REJECTED);
    return { status: EXTENSION_STATUS.REJECTED, dueDate: rental.Due_Date };
  },
};
