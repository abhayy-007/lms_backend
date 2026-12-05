import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import { staffController } from "../controllers/staffController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get("/", staffController.list);
router.post("/", staffController.create);
router.delete("/:staffID", staffController.remove);

export default router;
