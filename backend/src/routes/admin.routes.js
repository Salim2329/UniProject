import { Router } from "express";
import * as admin from "../controllers/admin.controller.js";
import { adminOnly, protect } from "../middleware/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

router.use(protect, adminOnly);

router.get("/stats", asyncHandler(admin.stats));
router.get("/users", asyncHandler(admin.users));
router.patch("/users/:id/role", asyncHandler(admin.setRole));
router.get("/projects", asyncHandler(admin.projects));

export default router;
