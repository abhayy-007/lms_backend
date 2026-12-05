import { Router } from "express";
import authRoutes from "./authRoutes.js";
import bookRoutes from "./bookRoutes.js";
import extensionRoutes from "./extensionRoutes.js";
import rentRoutes from "./rentRoutes.js";
import staffRoutes from "./staffRoutes.js";
import userRoutes from "./userRoutes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

router.use("/auth", authRoutes);
router.use("/staff", staffRoutes);
router.use("/books", bookRoutes);
router.use("/users", userRoutes);
router.use("/rentals", rentRoutes);
router.use("/extensions", extensionRoutes);

export default router;
