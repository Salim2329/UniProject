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

const OTHER_FIELDS = ["titre", "description", "priorite", "deadline", "assignedTo"];

// L'assigné doit être le propriétaire ou un membre accepté du projet
const isAssignable = async (project, userId) => {
  if (isSameId(userId, project.owner)) return true;
  const memberIds = await getMemberProjectIds(userId);
  return memberIds.has(String(project._id));
};

// Tâche visible seulement par l'équipe de son projet, sinon null
const findAccessibleTask = async (id, user) => {
  const task = await Task.findById(id);
  if (!task) return null;
  const project = await Project.findById(task.projectId);
  if (!project) return null;
  const memberProjectIds = await getMemberProjectIds(user.id);
  if (!isProjectTeam(project, user, memberProjectIds)) return null;
  return { task, project };
};

// Créateur de la tâche, propriétaire du projet ou admin
const canManageTask = (task, project, user) =>
  user.role === "admin" ||
  isSameId(task.owner, user.id) ||
  isSameId(project.owner, user.id);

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
    if (assignedTo && !(await isAssignable(project, assignedTo))) {
      return res
        .status(400)
        .json({ message: "L'utilisateur assigné n'est pas membre du projet." });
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

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const found = await findAccessibleTask(id, req.user);
    if (!found) {
      return res.status(404).json({ message: "Tâche introuvable." });
    }
    const { task, project } = found;

    const canManage = canManageTask(task, project, req.user);
    const isAssignee = isSameId(task.assignedTo, req.user.id);

    if (!canManage) {
      if (!isAssignee) {
        return res
          .status(403)
          .json({ message: "Vous n'avez pas le droit de modifier cette tâche." });
      }
      if (OTHER_FIELDS.some((field) => req.body[field] !== undefined)) {
        return res
          .status(403)
          .json({ message: "L'utilisateur assigné peut seulement modifier le statut." });
      }
    }

    // Mise à jour partielle : seulement les champs fournis.
    // projectId et owner sont volontairement ignorés.
    const maj = {};

    if (req.body.titre !== undefined) {
      if (!isFilled(req.body.titre)) {
        return res.status(400).json({ message: "Le titre ne peut pas être vide." });
      }
      maj.titre = req.body.titre;
    }
    if (req.body.description !== undefined) {
      if (typeof req.body.description !== "string") {
        return res.status(400).json({ message: "Description invalide." });
      }
      maj.description = req.body.description;
    }
    if (req.body.priorite !== undefined) {
      if (!PRIORITES.includes(req.body.priorite)) {
        return res.status(400).json({ message: "Priorité invalide." });
      }
      maj.priorite = req.body.priorite;
    }
    if (req.body.statut !== undefined) {
      if (!STATUTS.includes(req.body.statut)) {
        return res.status(400).json({ message: "Statut invalide." });
      }
      maj.statut = req.body.statut;
    }
    if (req.body.deadline !== undefined) {
      if (req.body.deadline === null) {
        maj.deadline = null;
      } else {
        const date = new Date(req.body.deadline);
        if (!isFilled(req.body.deadline) || isNaN(date)) {
          return res.status(400).json({ message: "Date invalide." });
        }
        maj.deadline = date;
      }
    }
    if (req.body.assignedTo !== undefined) {
      if (req.body.assignedTo === null) {
        maj.assignedTo = null;
      } else {
        if (!isValidId(req.body.assignedTo)) {
          return res.status(400).json({ message: "Identifiant invalide." });
        }
        if (!(await isAssignable(project, req.body.assignedTo))) {
          return res
            .status(400)
            .json({ message: "L'utilisateur assigné n'est pas membre du projet." });
        }
        maj.assignedTo = req.body.assignedTo;
      }
    }

    if (Object.keys(maj).length === 0) {
      return res.status(400).json({ message: "Aucun champ à modifier." });
    }

    const updated = await Task.findOneAndUpdate({ _id: id }, maj, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Tâche introuvable." });
    }

    res.json({ task: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const found = await findAccessibleTask(id, req.user);
    if (!found) {
      return res.status(404).json({ message: "Tâche introuvable." });
    }

    if (!canManageTask(found.task, found.project, req.user)) {
      return res
        .status(403)
        .json({ message: "Vous n'avez pas le droit de supprimer cette tâche." });
    }

    await Task.findOneAndDelete({ _id: id });

    res.json({ message: "Tâche supprimée." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};