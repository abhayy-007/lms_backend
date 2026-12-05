import { COLLECTIONS } from "../constants/roles.js";
import { createAccountRepository } from "./accountRepositoryFactory.js";

export const userRepository = createAccountRepository({
  collectionName: COLLECTIONS.USERS,
  idField: "User_ID",
  entityLabel: "User",
});
