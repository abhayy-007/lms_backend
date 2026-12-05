import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import { bookController } from "../controllers/bookController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", bookController.list);
router.post("/", authorize(ROLES.STAFF), bookController.create);
router.patch("/:bookID/copies", authorize(ROLES.STAFF), bookController.updateCopies);
router.delete("/:bookID", authorize(ROLES.STAFF), bookController.remove);

export default router;
