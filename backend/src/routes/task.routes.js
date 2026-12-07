import { Router } from "express";
import * as tasks from "../controllers/task.controller.js";
import { protect } from "../middleware/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);

router.get("/", asyncHandler(tasks.list));
router.post("/", asyncHandler(tasks.create));
router.patch("/:id", asyncHandler(tasks.update));
router.delete("/:id", asyncHandler(tasks.remove));

export default router;
