import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import { authController } from "../controllers/authController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.post("/admin-staff/login", authController.loginAdminOrStaff);
router.post("/user/login", authController.loginUser);
router.post(
  "/admin/register",
  authenticate,
  authorize(ROLES.ADMIN),
  authController.registerAdmin
);
router.post("/user/register", authController.registerUser);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);

export default router;
