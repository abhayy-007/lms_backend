import { getCollection, getDatabase } from "../config/db.js";
import { COLLECTIONS, EXTENSION_STATUS, RENTAL_DURATION_DAYS } from "../constants/roles.js";
import { addDaysToIsoDate, formatIsoDate } from "../utils/date.js";
import { hashPassword } from "../utils/password.js";

export const SAMPLE_CREDENTIALS = {
  admins: [
    { id: "admin01", name: "Alex Morgan", password: "Admin@123", contact: "9876543210" },
    { id: "admin02", name: "Priya Sharma", password: "Admin@123", contact: "9876501234" },
  ],
  staff: [
    { staffID: "staff01", name: "Ravi Kumar", password: "Staff@123", contact: "9123456780" },
    { staffID: "staff02", name: "Elena Rostova", password: "Staff@123", contact: "9123456781" },
    { staffID: "staff03", name: "Marcus Chen", password: "Staff@123", contact: "9123456782" },
  ],
  users: [
    { userID: "user01", name: "Aarav Patel", password: "User@123", contact: "9001122334" },
    { userID: "user02", name: "Sofia Verma", password: "User@123", contact: "9001122335" },
    { userID: "user03", name: "Liam O'Connor", password: "User@123", contact: "9001122336" },
    { userID: "user04", name: "Neha Gupta", password: "User@123", contact: "9001122337" },
  ],
};

export const SAMPLE_BOOKS = [
  { bookID: "BK101", category: "Computer Science", name: "Clean Code", author: "Robert C. Martin", copies: 5 },
  { bookID: "BK102", category: "Computer Science", name: "Introduction to Algorithms", author: "Thomas H. Cormen", copies: 3 },
  { bookID: "BK103", category: "Fiction", name: "The Great Gatsby", author: "F. Scott Fitzgerald", copies: 4 },
  { bookID: "BK104", category: "Science", name: "A Brief History of Time", author: "Stephen Hawking", copies: 2 },
  { bookID: "BK105", category: "History", name: "Sapiens", author: "Yuval Noah Harari", copies: 6 },
  { bookID: "BK106", category: "Self-Help", name: "Atomic Habits", author: "James Clear", copies: 5 },
  { bookID: "BK107", category: "Literature", name: "1984", author: "George Orwell", copies: 3 },
  { bookID: "BK108", category: "Fiction", name: "To Kill a Mockingbird", author: "Harper Lee", copies: 0 },
];

/**
 * Idempotently insert an item only if `filter` does not already match a document.
 */
async function insertIfAbsent(collection, filter, doc) {
  const existing = await collection.findOne(filter);
  if (existing) return false;
  await collection.insertOne(doc);
  return true;
}

/**
 * Seed sample Admin, Staff, Users, Books, and Rent records without duplicating
 * or overwriting existing data in MongoDB.
 */
export async function seedDatabase() {
  await getDatabase();

  const adminCol = await getCollection(COLLECTIONS.ADMIN);
  const staffCol = await getCollection(COLLECTIONS.STAFF);
  const userCol = await getCollection(COLLECTIONS.USERS);
  const bookCol = await getCollection(COLLECTIONS.BOOKS);
  const rentCol = await getCollection(COLLECTIONS.RENT);

  const summary = { admins: 0, staff: 0, users: 0, books: 0, rentals: 0 };

  for (const admin of SAMPLE_CREDENTIALS.admins) {
    const inserted = await insertIfAbsent(
      adminCol,
      { User_ID: admin.id },
      {
        User_ID: admin.id,
        Name: admin.name,
        Password: await hashPassword(admin.password),
        Contact: admin.contact,
      }
    );
    if (inserted) summary.admins += 1;
  }

  for (const staff of SAMPLE_CREDENTIALS.staff) {
    const inserted = await insertIfAbsent(
      staffCol,
      { Staff_ID: staff.staffID },
      {
        Staff_ID: staff.staffID,
        Name: staff.name,
        Password: await hashPassword(staff.password),
        Contact: staff.contact,
      }
    );
    if (inserted) summary.staff += 1;
  }

  for (const user of SAMPLE_CREDENTIALS.users) {
    const inserted = await insertIfAbsent(
      userCol,
      { User_ID: user.userID },
      {
        User_ID: user.userID,
        Name: user.name,
        Password: await hashPassword(user.password),
        Contact: user.contact,
      }
    );
    if (inserted) summary.users += 1;
  }

  for (const book of SAMPLE_BOOKS) {
    const inserted = await insertIfAbsent(
      bookCol,
      { Book_ID: book.bookID },
      {
        Book_ID: book.bookID,
        Category: book.category,
        Name: book.name,
        Author: book.author,
        Copies: book.copies,
      }
    );
    if (inserted) summary.books += 1;
  }

  const today = formatIsoDate();
  const fiveDaysAgo = addDaysToIsoDate(today, -5);
  const twentyDaysAgo = addDaysToIsoDate(today, -20);
  const fourDaysAgo = addDaysToIsoDate(today, -4);

  const sampleRentals = [
    {
      Book_ID: "BK101",
      Borrower_Name: "Aarav Patel",
      Borrower_Contact: "9001122334",
      User_ID: "user01",
      Rent_Date: today,
      Due_Date: addDaysToIsoDate(today, RENTAL_DURATION_DAYS),
      Returned: false,
      Return_Date: null,
      Extension_Requested: false,
      Extension_Status: null,
      Extension_Request_Date: null,
    },
    {
      Book_ID: "BK103",
      Borrower_Name: "Aarav Patel",
      Borrower_Contact: "9001122334",
      User_ID: "user01",
      Rent_Date: fiveDaysAgo,
      Due_Date: addDaysToIsoDate(fiveDaysAgo, RENTAL_DURATION_DAYS),
      Returned: false,
      Return_Date: null,
      Extension_Requested: true,
      Extension_Status: EXTENSION_STATUS.PENDING,
      Extension_Request_Date: today,
    },
    {
      Book_ID: "BK104",
      Borrower_Name: "Sofia Verma",
      Borrower_Contact: "9001122335",
      User_ID: "user02",
      Rent_Date: fiveDaysAgo,
      Due_Date: addDaysToIsoDate(fiveDaysAgo, RENTAL_DURATION_DAYS + 7),
      Returned: false,
      Return_Date: null,
      Extension_Requested: true,
      Extension_Status: EXTENSION_STATUS.APPROVED,
      Extension_Request_Date: fourDaysAgo,
    },
    {
      Book_ID: "BK105",
      Borrower_Name: "Liam O'Connor",
      Borrower_Contact: "9001122336",
      User_ID: "user03",
      Rent_Date: twentyDaysAgo,
      Due_Date: addDaysToIsoDate(twentyDaysAgo, RENTAL_DURATION_DAYS),
      Returned: true,
      Return_Date: fourDaysAgo,
      Extension_Requested: false,
      Extension_Status: null,
      Extension_Request_Date: null,
    },
  ];

  for (const rental of sampleRentals) {
    const inserted = await insertIfAbsent(
      rentCol,
      { User_ID: rental.User_ID, Book_ID: rental.Book_ID, Rent_Date: rental.Rent_Date },
      rental
    );
    if (inserted) summary.rentals += 1;
  }

  return summary;
}
