import { MongoClient } from "mongodb";
import { env } from "./env.js";
import { COLLECTIONS } from "../constants/roles.js";

/**
 * Reuse MongoDB connections across warm serverless invocations (Vercel)
 * while still supporting clean startup/shutdown in traditional Node servers.
 */
const cache = globalThis.__lmsMongoCache || {
  client: null,
  db: null,
  connectPromise: null,
  indexesReady: false,
  overrideDb: null,
};
globalThis.__lmsMongoCache = cache;

async function ensureIndexes(db) {
  if (cache.indexesReady) return;
  await Promise.all([
    db.collection(COLLECTIONS.ADMIN).createIndex({ User_ID: 1 }, { unique: true }),
    db.collection(COLLECTIONS.STAFF).createIndex({ Staff_ID: 1 }, { unique: true }),
    db.collection(COLLECTIONS.USERS).createIndex({ User_ID: 1 }, { unique: true }),
    db.collection(COLLECTIONS.BOOKS).createIndex({ Book_ID: 1 }, { unique: true }),
    db.collection(COLLECTIONS.RENT).createIndex({ User_ID: 1, Rent_Date: -1 }),
    db.collection(COLLECTIONS.RENT).createIndex({ Extension_Status: 1 }),
  ]);
  cache.indexesReady = true;
}

/**
 * Connect to MongoDB and return the active database handle.
 * @returns {Promise<import("mongodb").Db>}
 */
export async function getDatabase() {
  if (cache.overrideDb) {
    return cache.overrideDb;
  }
  if (cache.db) {
    return cache.db;
  }

  if (!cache.connectPromise) {
    const client = new MongoClient(env.mongodbUri, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 15000,
    });
    cache.connectPromise = client
      .connect()
      .then(async (connectedClient) => {
        const db = connectedClient.db(env.mongodbDb);
        await ensureIndexes(db);
        cache.client = connectedClient;
        cache.db = db;
        return db;
      })
      .catch((error) => {
        cache.connectPromise = null;
        throw error;
      });
  }

  return cache.connectPromise;
}

/**
 * Convenience helper to retrieve a typed collection handle.
 * @param {string} name
 */
export async function getCollection(name) {
  const db = await getDatabase();
  return db.collection(name);
}

/**
 * Inject an in-memory or test database instance during unit/integration tests.
 * Pass `null` to clear the override.
 */
export function setDatabaseForTesting(mockDb) {
  cache.overrideDb = mockDb;
}

/**
 * Close the MongoDB connection pool (used during graceful local shutdown).
 */
export async function closeDatabase() {
  if (cache.client) {
    await cache.client.close();
    cache.client = null;
    cache.db = null;
    cache.connectPromise = null;
    cache.indexesReady = false;
  }
}
