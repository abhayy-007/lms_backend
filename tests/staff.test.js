import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { setDatabaseForTesting } from "../src/config/db.js";
import { staffService } from "../src/services/staffService.js";
import { authService } from "../src/services/authService.js";
import { createInMemoryDb } from "./helpers/inMemoryDb.js";

describe("staffService", () => {
  beforeEach(() => {
    setDatabaseForTesting(createInMemoryDb());
  });

  it("adds, lists without passwords, authenticates, and deletes staff", async () => {
    await staffService.addStaff({
      staffID: "S001",
      name: "John Doe",
      password: "password123",
      contact: "1234567890",
    });

    const list = await staffService.getAllStaff();
    assert.equal(list.length, 1);
    assert.deepEqual(list[0], {
      staffID: "S001",
      name: "John Doe",
      contact: "1234567890",
    });

    const { user } = await authService.loginAdminOrStaff({
      userType: "staff",
      id: "S001",
      password: "password123",
    });
    assert.equal(user.role, "staff");

    await assert.rejects(
      () =>
        staffService.addStaff({
          staffID: "S001",
          name: "Dup",
          password: "x",
          contact: "111",
        }),
      { statusCode: 409 }
    );

    await staffService.deleteStaff("S001");
    assert.equal((await staffService.getAllStaff()).length, 0);

    await assert.rejects(() => staffService.deleteStaff("INVALID_ID"), {
      statusCode: 404,
    });
  });
});
