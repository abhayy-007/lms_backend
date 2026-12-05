import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { setDatabaseForTesting } from "../src/config/db.js";
import { COLLECTIONS } from "../src/constants/roles.js";
import { authService } from "../src/services/authService.js";
import { verifyAuthToken } from "../src/utils/jwt.js";
import { createInMemoryDb } from "./helpers/inMemoryDb.js";

describe("authService", () => {
  let db;

  beforeEach(() => {
    db = createInMemoryDb();
    setDatabaseForTesting(db);
  });

  it("registers and authenticates an admin with hashed password and JWT", async () => {
    const created = await authService.registerAdmin({
      id: "A001",
      name: "Alice Admin",
      password: "secret",
      contact: "9998887776",
    });

    assert.equal(created.id, "A001");
    assert.equal(created.role, "admin");

    const stored = await db.collection(COLLECTIONS.ADMIN).findOne({ User_ID: "A001" });
    assert.notEqual(stored.Password, "secret");

    const { user, token } = await authService.loginAdminOrStaff({
      userType: "admin",
      id: "A001",
      password: "secret",
    });

    assert.equal(user.id, "A001");
    const claims = verifyAuthToken(token);
    assert.equal(claims.sub, "A001");
    assert.equal(claims.role, "admin");
  });

  it("rejects duplicate user registration and invalid credentials", async () => {
    await authService.registerUser({
      userID: "U001",
      name: "Bob User",
      password: "pw1",
      contact: "1234567890",
    });

    await assert.rejects(
      () =>
        authService.registerUser({
          userID: "U001",
          name: "Duplicate",
          password: "pw2",
          contact: "0000000000",
        }),
      { statusCode: 409 }
    );

    await assert.rejects(
      () => authService.loginUser({ userID: "U001", password: "wrong" }),
      { statusCode: 401 }
    );
  });

  it("supports legacy plaintext passwords migrated from lmsdb", async () => {
    await db.collection(COLLECTIONS.ADMIN).insertOne({
      User_ID: "legacy@123",
      Name: "Legacy Admin",
      Password: "@legacyPassword",
      Contact: "0123456789",
    });

    const { user } = await authService.loginAdminOrStaff({
      userType: "admin",
      id: "legacy@123",
      password: "@legacyPassword",
    });
    assert.equal(user.id, "legacy@123");
    assert.equal(user.role, "admin");
  });
});
