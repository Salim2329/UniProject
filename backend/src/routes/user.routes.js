import { Router } from "express";
import * as users from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);
router.get("/search", asyncHandler(users.search));

export default router;
