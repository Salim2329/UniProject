import express from "express";
import { createProject, getProjects, getProjectById } from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Toutes les routes de ce fichier exigent d'être connecté (R7.8)
router.use(protect);

router.get("/", getProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);

export default router;