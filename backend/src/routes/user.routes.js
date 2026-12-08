import express from "express";
import { searchUserByEmail } from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Toutes les routes de ce fichier exigent d'être connecté (R7.8)
router.use(protect);

router.get("/search", searchUserByEmail);

export default router;