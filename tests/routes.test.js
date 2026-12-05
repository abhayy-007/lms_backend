import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import app from "../src/app.js";
import { setDatabaseForTesting } from "../src/config/db.js";
import { authService } from "../src/services/authService.js";
import { createInMemoryDb } from "./helpers/inMemoryDb.js";

describe("HTTP API & RBAC integration", () => {
  let server;
  let baseUrl;

  before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(async () => {
    setDatabaseForTesting(createInMemoryDb());
    await authService.registerAdmin({
      id: "A1",
      name: "Primary Admin",
      password: "pw",
      contact: "1112223334",
    });
  });

  async function api(path, { method = "GET", body, token } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, headers: res.headers, data: json };
  }

  it("enforces role permissions and full Admin -> Staff -> User rental workflow", async () => {
    // 1. Unauthenticated access blocked (including admin creation)
    const unauth = await api("/books");
    assert.equal(unauth.status, 401);

    const unauthAdminCreate = await api("/auth/admin/register", {
      method: "POST",
      body: { id: "A2", name: "Rogue Admin", password: "pw", contact: "1112223334" },
    });
    assert.equal(unauthAdminCreate.status, 401);

    // 2. Login primary Admin and verify only an authorized Admin can create another Admin
    const loginAdmin = await api("/auth/admin-staff/login", {
      method: "POST",
      body: { userType: "admin", id: "A1", password: "pw" },
    });
    assert.equal(loginAdmin.status, 200);
    assert.match(loginAdmin.headers.get("set-cookie") || "", /jwt=/);
    const adminToken = loginAdmin.data.token;

    const createAdmin2 = await api("/auth/admin/register", {
      method: "POST",
      token: adminToken,
      body: { id: "A2", name: "Second Admin", password: "pw2", contact: "2223334445" },
    });
    assert.equal(createAdmin2.status, 201);

    const loginAdmin2 = await api("/auth/admin-staff/login", {
      method: "POST",
      body: { userType: "admin", id: "A2", password: "pw2" },
    });
    assert.equal(loginAdmin2.status, 200);

    // 3. Admin adds Staff
    const addStaff = await api("/staff", {
      method: "POST",
      token: adminToken,
      body: { staffID: "S1", name: "Staff", password: "spw", contact: "5556667778" },
    });
    assert.equal(addStaff.status, 201);

    // 4. Register & login User
    await api("/auth/user/register", {
      method: "POST",
      body: { userID: "U1", name: "Reader", password: "upw", contact: "9990001112" },
    });
    const loginUser = await api("/auth/user/login", {
      method: "POST",
      body: { userID: "U1", password: "upw" },
    });
    const userToken = loginUser.data.token;

    // User cannot access admin or staff-only endpoints (including admin creation)
    assert.equal(
      (await api("/staff", { token: userToken })).status,
      403
    );
    assert.equal(
      (
        await api("/auth/admin/register", {
          method: "POST",
          token: userToken,
          body: { id: "A3", name: "User Escalation", password: "pw", contact: "0000000000" },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await api("/books", {
          method: "POST",
          token: userToken,
          body: { bookID: "B1", category: "CS", name: "JS", author: "A", copies: 2 },
        })
      ).status,
      403
    );

    // 5. Staff logs in, cannot create admins, adds book, rents to U1
    const loginStaff = await api("/auth/admin-staff/login", {
      method: "POST",
      body: { userType: "staff", id: "S1", password: "spw" },
    });
    const staffToken = loginStaff.data.token;

    assert.equal(
      (
        await api("/auth/admin/register", {
          method: "POST",
          token: staffToken,
          body: { id: "A4", name: "Staff Escalation", password: "pw", contact: "0000000000" },
        })
      ).status,
      403
    );

    assert.equal(
      (
        await api("/books", {
          method: "POST",
          token: staffToken,
          body: { bookID: "B1", category: "CS", name: "Clean Code", author: "Martin", copies: 2 },
        })
      ).status,
      201
    );

    const rentRes = await api("/rentals", {
      method: "POST",
      token: staffToken,
      body: { bookID: "B1", userID: "U1" },
    });
    assert.equal(rentRes.status, 201);
    const rentID = rentRes.data.rental.rentID;

    // 6. User views dashboard & requests extension
    const myRentals = await api("/rentals/my", { token: userToken });
    assert.equal(myRentals.status, 200);
    assert.equal(myRentals.data.rentals[0].bookName, "Clean Code");

    const extReq = await api(`/rentals/${rentID}/extension-request`, {
      method: "POST",
      token: userToken,
    });
    assert.equal(extReq.status, 200);

    // 7. Staff approves extension & returns book
    const extAction = await api(`/extensions/${rentID}/action`, {
      method: "POST",
      token: staffToken,
      body: { action: "approve" },
    });
    assert.equal(extAction.status, 200);
    assert.equal(extAction.data.status, "approved");

    const retRes = await api(`/rentals/${rentID}/return`, {
      method: "POST",
      token: staffToken,
    });
    assert.equal(retRes.status, 200);
  });
});
