import { Router } from "express";
import * as memberships from "../controllers/membership.controller.js";
import { protect } from "../middleware/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);

router.get("/", asyncHandler(memberships.list));
router.post("/", asyncHandler(memberships.create));
router.patch("/:id", asyncHandler(memberships.respond));
router.delete("/:id", asyncHandler(memberships.cancel));

export default router;
