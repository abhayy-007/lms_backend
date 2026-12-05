import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import { rentController } from "../controllers/rentController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize(ROLES.STAFF));

router.get("/pending", rentController.listPendingExtensions);
router.post("/:rentID/action", rentController.handleExtension);

export default router;
