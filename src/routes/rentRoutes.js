import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import { rentController } from "../controllers/rentController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/my", authorize(ROLES.USER), rentController.listMine);
router.post(
  "/:rentID/extension-request",
  authorize(ROLES.USER),
  rentController.requestExtension
);

router.get("/", authorize(ROLES.STAFF), rentController.listAll);
router.post("/", authorize(ROLES.STAFF), rentController.rentBook);
router.post("/:rentID/return", authorize(ROLES.STAFF), rentController.returnBook);

export default router;
