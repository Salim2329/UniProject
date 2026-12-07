import { Router } from "express";
import * as projects from "../controllers/project.controller.js";
import { adminOnly, protect } from "../middleware/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);

router.get("/", asyncHandler(projects.list));
router.post("/", asyncHandler(projects.create));
router.get("/supervised", asyncHandler(projects.listSupervised));
router.get("/:id", asyncHandler(projects.detail));
router.patch("/:id", asyncHandler(projects.update));
router.delete("/:id", asyncHandler(projects.remove));
router.get("/:id/requests", asyncHandler(projects.requests));
router.delete("/:id/members/:userId", asyncHandler(projects.removeMember));
router.put("/:id/supervisor", adminOnly, asyncHandler(projects.setSupervisor));

export default router;
