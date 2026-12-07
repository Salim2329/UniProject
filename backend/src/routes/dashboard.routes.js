import { Router } from "express";
import * as dashboard from "../controllers/dashboard.controller.js";
import { protect } from "../middleware/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

router.get("/", protect, asyncHandler(dashboard.show));

export default router;
