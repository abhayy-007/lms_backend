import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import { userController } from "../controllers/userController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, authorize(ROLES.STAFF, ROLES.ADMIN), userController.list);

export default router;
