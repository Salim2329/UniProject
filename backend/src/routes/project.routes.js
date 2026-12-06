import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  setSupervisor,
  getSupervisedProjects,
} from "../controllers/project.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Toutes les routes de ce fichier exigent d'être connecté (R7.8)
router.use(protect);

router.get("/", getProjects);
router.post("/", createProject);

// "/supervised" AVANT "/:id", sinon Express le prendrait pour un identifiant
router.get("/supervised", getSupervisedProjects);

router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

// Réservé aux administrateurs : protect (ci-dessus) puis adminOnly
router.put("/:id/supervisor", adminOnly, setSupervisor);

export default router;