import express from "express";
import { getUsers, getStats } from "../controllers/admin.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Toutes les routes d'administration : protect PUIS adminOnly
router.use(protect, adminOnly);

router.get("/users", getUsers);
router.get("/stats", getStats);

export default router;