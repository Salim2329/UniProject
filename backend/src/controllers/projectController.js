import mongoose from "mongoose";
import Project from "../models/Project.js";

const STATUTS = ["planifie", "en_cours", "termine"];
const VISIBILITIES = ["public", "private"];

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

const isSameId = (a, b) => a != null && b != null && String(a) === String(b);

// Règle unique de visibilité.
// Phase 4 : ajouter ici les membres acceptés.
const canViewProject = (project, user) =>
  project.visibility === "public" ||
  user.role === "admin" ||
  isSameId(project.owner, user.id) ||
  isSameId(project.supervisorId, user.id);

export const createProject = async (req, res) => {
  try {
    const { titre, description, categorie, dateDebut, deadline, statut, visibility } = req.body;

    if (![titre, description, categorie, dateDebut, deadline].every(isFilled)) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }

    const debut = new Date(dateDebut);
    const fin = new Date(deadline);
    if (isNaN(debut) || isNaN(fin)) {
      return res.status(400).json({ message: "Date invalide." });
    }
    if (fin < debut) {
      return res
        .status(400)
        .json({ message: "La date limite ne peut pas précéder la date de début." });
    }

    if (statut !== undefined && !STATUTS.includes(statut)) {
      return res.status(400).json({ message: "Statut invalide." });
    }
    if (visibility !== undefined && !VISIBILITIES.includes(visibility)) {
      return res.status(400).json({ message: "Visibilité invalide." });
    }

    // Objet construit champ par champ : owner vient du token, jamais du corps
    const data = {
      titre,
      description,
      categorie,
      dateDebut: debut,
      deadline: fin,
      owner: req.user.id,
    };
    if (statut !== undefined) data.statut = statut;
    if (visibility !== undefined) data.visibility = visibility;

    const project = await Project.create(data);
    res.status(201).json({ project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getProjects = async (req, res) => {
  try {
    const { filter } = req.query;

    if (filter !== undefined && filter !== "public" && filter !== "mine") {
      return res.status(400).json({ message: "Filtre invalide." });
    }

    const all = await Project.find().sort({ createdAt: -1 });
    let projects = all.filter((p) => canViewProject(p, req.user));

    if (filter === "public") {
      projects = projects.filter((p) => p.visibility === "public");
    } else if (filter === "mine") {
      projects = projects.filter((p) => isSameId(p.owner, req.user.id));
    }

    res.json({ projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const project = await Project.findById(id);

    // Même réponse si le projet n'existe pas ou n'est pas accessible
    if (!project || !canViewProject(project, req.user)) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    res.json({ project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};