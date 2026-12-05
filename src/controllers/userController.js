import { userRepository } from "../repositories/userRepository.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const userController = {
  list: asyncHandler(async (_req, res) => {
    const docs = await userRepository.findAllPublic();
    const users = docs.map((doc) => ({
      userID: doc.User_ID,
      name: doc.Name,
      contact: doc.Contact,
    }));
    return res.status(200).json({ users });
  }),
};
