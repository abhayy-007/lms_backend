import { COLLECTIONS } from "../constants/roles.js";
import { createAccountRepository } from "./accountRepositoryFactory.js";

export const adminRepository = createAccountRepository({
  collectionName: COLLECTIONS.ADMIN,
  idField: "User_ID",
  entityLabel: "Admin",
});
