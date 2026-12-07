import { Router } from "express";
import * as auth from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
const limiter = authLimiter();

router.post("/signup", limiter, asyncHandler(auth.signup));
router.post("/login", limiter, asyncHandler(auth.login));
router.get("/me", protect, asyncHandler(auth.me));
router.patch("/me", protect, asyncHandler(auth.updateMe));
router.put("/me/password", protect, limiter, asyncHandler(auth.changePassword));

export default router;
