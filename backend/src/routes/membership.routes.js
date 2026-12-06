import express from "express";
import {
  createMembership,
  getMemberships,
  respondToMembership,
} from "../controllers/membership.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Toutes les routes de ce fichier exigent d'être connecté (R7.8)
router.use(protect);

router.get("/", getMemberships);
router.post("/", createMembership);
router.put("/:id", respondToMembership);

export default router;