import { closeDatabase } from "../config/db.js";
import { seedDatabase } from "./seedData.js";

async function run() {
  try {
    const inserted = await seedDatabase();
    console.log("Database seed completed:", inserted);
  } catch (error) {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}

run();
