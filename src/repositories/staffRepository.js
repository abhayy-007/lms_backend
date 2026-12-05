import { COLLECTIONS } from "../constants/roles.js";
import { createAccountRepository } from "./accountRepositoryFactory.js";

export const staffRepository = createAccountRepository({
  collectionName: COLLECTIONS.STAFF,
  idField: "Staff_ID",
  entityLabel: "Staff",
});
