import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import {
  canViewProject,
  getMemberProjectIds,
  isProjectTeam,
  isSameId,
} from "./project.controller.js";

const PRIORITES = ["faible", "moyenne", "elevee"];
const STATUTS = ["a_faire", "en_cours", "terminee"];

const isFilled = (value) => typeof value === "string" && value.trim() !== "";
const isValidId = (value) => typeof value === "string" && mongoose.isValidObjectId(value);

export const createTask = async (req, res) => {
  try {
    const { projectId, titre, description, priorite, statut, deadline, assignedTo } = req.body;

    if (!isValidId(projectId)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    if (!isFilled(titre)) {
      return res.status(400).json({ message: "Le titre est obligatoire." });
    }
    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({ message: "Description invalide." });
    }
    if (priorite !== undefined && !PRIORITES.includes(priorite)) {
      return res.status(400).json({ message: "Priorité invalide." });
    }
    if (statut !== undefined && !STATUTS.includes(statut)) {
      return res.status(400).json({ message: "Statut invalide." });
    }

    let date;
    if (deadline !== undefined && deadline !== null) {
      date = new Date(deadline);
      if (!isFilled(deadline) || isNaN(date)) {
        return res.status(400).json({ message: "Date invalide." });
      }
    }

    if (assignedTo !== undefined && assignedTo !== null && !isValidId(assignedTo)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const project = await Project.findById(projectId);
    const memberProjectIds = await getMemberProjectIds(req.user.id);
    if (!project || !canViewProject(project, req.user, memberProjectIds)) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    // Création réservée au propriétaire et aux membres acceptés
    const isOwner = isSameId(project.owner, req.user.id);
    const isMember = memberProjectIds.has(String(project._id));
    if (!isOwner && !isMember) {
      return res.status(403).json({
        message: "Seuls le propriétaire et les membres du projet peuvent créer des tâches.",
      });
    }

    // L'assigné doit être le propriétaire ou un membre accepté
    if (assignedTo) {
      const assigneeIsOwner = isSameId(assignedTo, project.owner);
      const assigneeProjects = await getMemberProjectIds(assignedTo);
      if (!assigneeIsOwner && !assigneeProjects.has(String(project._id))) {
        return res
          .status(400)
          .json({ message: "L'utilisateur assigné n'est pas membre du projet." });
      }
    }

    // Objet construit champ par champ : owner vient du token, jamais du corps
    const data = { titre, projectId: project._id, owner: req.user.id };
    if (description !== undefined) data.description = description;
    if (priorite !== undefined) data.priorite = priorite;
    if (statut !== undefined) data.statut = statut;
    if (date) data.deadline = date;
    if (assignedTo) data.assignedTo = assignedTo;

    const task = await Task.create(data);
    res.status(201).json({ task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getTasks = async (req, res) => {
  try {
    const { projectId } = req.query;
    const memberProjectIds = await getMemberProjectIds(req.user.id);

    // Cas 1 : les tâches d'un seul projet
    if (projectId !== undefined) {
      if (!isValidId(projectId)) {
        return res.status(400).json({ message: "Identifiant invalide." });
      }

      const project = await Project.findById(projectId);
      if (!project || !canViewProject(project, req.user, memberProjectIds)) {
        return res.status(404).json({ message: "Projet introuvable." });
      }
      if (!isProjectTeam(project, req.user, memberProjectIds)) {
        return res.status(403).json({ message: "Accès réservé à l'équipe du projet." });
      }

      const tasks = await Task.find({ projectId }).sort({ createdAt: -1 });
      return res.json({ tasks });
    }

    // Cas 2 : toutes les tâches des projets de l'équipe de l'utilisateur
    const projects = await Project.find();
    const allowed = new Set(
      projects
        .filter((p) => isProjectTeam(p, req.user, memberProjectIds))
        .map((p) => String(p._id))
    );

    const all = await Task.find().sort({ createdAt: -1 });
    const tasks = all.filter((t) => allowed.has(String(t.projectId)));

    res.json({ tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};