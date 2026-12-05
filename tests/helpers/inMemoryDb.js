import { ObjectId } from "mongodb";

function valuesEqual(a, b) {
  if (a instanceof ObjectId && b instanceof ObjectId) {
    return a.equals(b);
  }
  return a === b;
}

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    const val = doc[key];
    if (condition && typeof condition === "object" && !(condition instanceof ObjectId)) {
      if ("$gt" in condition && !(val > condition.$gt)) return false;
      if ("$in" in condition && !condition.$in.some((item) => valuesEqual(val, item))) {
        return false;
      }
      continue;
    }
    if (!valuesEqual(val, condition)) return false;
  }
  return true;
}

function applyProjection(doc, projection) {
  if (!projection) return { ...doc };
  const keys = Object.keys(projection);
  const isExclusion = keys.some((k) => projection[k] === 0);

  if (isExclusion) {
    const copy = { ...doc };
    for (const k of keys) {
      if (projection[k] === 0) delete copy[k];
    }
    return copy;
  }

  const copy = { _id: doc._id };
  for (const k of keys) {
    if (projection[k]) copy[k] = doc[k];
  }
  return copy;
}

class InMemoryCollection {
  constructor() {
    this.docs = [];
    this.uniqueFields = [];
  }

  async createIndex(spec, options = {}) {
    if (options.unique) {
      this.uniqueFields.push(Object.keys(spec));
    }
  }

  async insertOne(doc) {
    for (const fields of this.uniqueFields) {
      const duplicate = this.docs.find((existing) =>
        fields.every((f) => valuesEqual(existing[f], doc[f]))
      );
      if (duplicate) {
        const err = new Error("E11000 duplicate key error");
        err.code = 11000;
        throw err;
      }
    }
    const stored = { _id: doc._id || new ObjectId(), ...doc };
    this.docs.push(stored);
    return { insertedId: stored._id };
  }

  async findOne(filter = {}, options = {}) {
    const found = this.docs.find((doc) => matchesFilter(doc, filter));
    return found ? applyProjection(found, options.projection) : null;
  }

  find(filter = {}, options = {}) {
    let results = this.docs
      .filter((doc) => matchesFilter(doc, filter))
      .map((doc) => applyProjection(doc, options.projection));

    const cursor = {
      sort(sortSpec) {
        const entries = Object.entries(sortSpec);
        results = [...results].sort((a, b) => {
          for (const [field, dir] of entries) {
            const av = a[field] instanceof ObjectId ? a[field].toString() : a[field];
            const bv = b[field] instanceof ObjectId ? b[field].toString() : b[field];
            if (av < bv) return -1 * dir;
            if (av > bv) return 1 * dir;
          }
          return 0;
        });
        return cursor;
      },
      async toArray() {
        return results;
      },
    };
    return cursor;
  }

  async updateOne(filter, update) {
    const index = this.docs.findIndex((doc) => matchesFilter(doc, filter));
    if (index === -1) return { matchedCount: 0, modifiedCount: 0 };

    const target = { ...this.docs[index] };
    let modified = false;

    if (update.$set) {
      for (const [k, v] of Object.entries(update.$set)) {
        if (!valuesEqual(target[k], v)) modified = true;
        target[k] = v;
      }
    }
    if (update.$inc) {
      for (const [k, delta] of Object.entries(update.$inc)) {
        target[k] = (target[k] ?? 0) + delta;
        modified = true;
      }
    }

    this.docs[index] = target;
    return { matchedCount: 1, modifiedCount: modified ? 1 : 0 };
  }

  async deleteOne(filter) {
    const index = this.docs.findIndex((doc) => matchesFilter(doc, filter));
    if (index === -1) return { deletedCount: 0 };
    this.docs.splice(index, 1);
    return { deletedCount: 1 };
  }
}

export function createInMemoryDb() {
  const collections = new Map();
  const db = {
    collection(name) {
      if (!collections.has(name)) {
        collections.set(name, new InMemoryCollection());
      }
      return collections.get(name);
    },
  };
  // Initialize unique indexes matching db.js
  collections.set("Admin", new InMemoryCollection());
  collections.get("Admin").createIndex({ User_ID: 1 }, { unique: true });
  collections.set("Staff", new InMemoryCollection());
  collections.get("Staff").createIndex({ Staff_ID: 1 }, { unique: true });
  collections.set("Users", new InMemoryCollection());
  collections.get("Users").createIndex({ User_ID: 1 }, { unique: true });
  collections.set("Books", new InMemoryCollection());
  collections.get("Books").createIndex({ Book_ID: 1 }, { unique: true });
  collections.set("Rent", new InMemoryCollection());
  return db;
}
