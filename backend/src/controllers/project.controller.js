import mongoose from "mongoose";
import Project from "../models/Project.js";
import Membership from "../models/Membership.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

const STATUTS = ["planifie", "en_cours", "termine"];
const VISIBILITIES = ["public", "private"];

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

export const isSameId = (a, b) => a != null && b != null && String(a) === String(b);

// Règle unique de visibilité.
// Phase 4 : ajouter ici les membres acceptés.
// Ids des projets dont l'utilisateur est membre accepté :
// invité (invitation) ou demandeur (demande)
export const getMemberProjectIds = async (userId) => {
  const invitations = await Membership.find({
    targetUserId: userId,
    type: "invitation",
    statut: "accepted",
  });
  const demandes = await Membership.find({
    owner: userId,
    type: "demande",
    statut: "accepted",
  });
  return new Set([...invitations, ...demandes].map((m) => String(m.projectId)));
};

// Règle unique de visibilité
// Équipe du projet : propriétaire, membre accepté, encadrant, admin
export const isProjectTeam = (project, user, memberProjectIds) =>
  user.role === "admin" ||
  isSameId(project.owner, user.id) ||
  isSameId(project.supervisorId, user.id) ||
  memberProjectIds.has(String(project._id));

// Règle unique de visibilité d'un projet
export const canViewProject = (project, user, memberProjectIds) =>
  project.visibility === "public" || isProjectTeam(project, user, memberProjectIds);

// Résumé public d'un utilisateur : jamais d'e-mail ni de mot de passe
const getUserSummary = async (userId) => {
  if (!userId) return null;
  const user = await User.findById(userId);
  return user ? { id: user._id, nom: user.nom } : null;
};

// Membres acceptés d'un projet : invité (invitation) ou demandeur (demande)
const getProjectMembers = async (projectId) => {
  const invitations = await Membership.find({
    projectId,
    type: "invitation",
    statut: "accepted",
  });
  const demandes = await Membership.find({
    projectId,
    type: "demande",
    statut: "accepted",
  });

  const ids = new Set([
    ...invitations.map((m) => String(m.targetUserId)),
    ...demandes.map((m) => String(m.owner)),
  ]);

  const members = [];
  for (const id of ids) {
    const summary = await getUserSummary(id);
    if (summary) members.push(summary);
  }
  return members;
};

const TEXT_FIELDS = ["titre", "description", "categorie"];

// Seuls le propriétaire et l'admin gèrent un projet
const canManageProject = (project, user) =>
  user.role === "admin" || isSameId(project.owner, user.id);

const parseDate = (value) => {
  if (!isFilled(value)) return null;
  const date = new Date(value);
  return isNaN(date) ? null : date;
};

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
    const memberProjectIds = await getMemberProjectIds(req.user.id);
    let projects = all.filter((p) => canViewProject(p, req.user, memberProjectIds));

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
    const memberProjectIds = await getMemberProjectIds(req.user.id);
    if (!project || !canViewProject(project, req.user, memberProjectIds)) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    const owner = await getUserSummary(project.owner);
    const supervisor = await getUserSummary(project.supervisorId);
    const members = await getProjectMembers(project._id);

    res.json({ project, owner, supervisor, members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const project = await Project.findById(id);
    const memberProjectIds = await getMemberProjectIds(req.user.id);
    if (!project || !canViewProject(project, req.user, memberProjectIds)) {
      return res.status(404).json({ message: "Projet introuvable." });
    }
    if (!canManageProject(project, req.user)) {
      return res
        .status(403)
        .json({ message: "Vous n'avez pas le droit de modifier ce projet." });
    }

    // Mise à jour partielle : seulement les champs fournis.
    // owner et supervisorId sont volontairement ignorés.
    const maj = {};

    for (const field of TEXT_FIELDS) {
      if (req.body[field] !== undefined) {
        if (!isFilled(req.body[field])) {
          return res
            .status(400)
            .json({ message: "Les champs fournis ne peuvent pas être vides." });
        }
        maj[field] = req.body[field];
      }
    }

    if (req.body.dateDebut !== undefined) {
      const debut = parseDate(req.body.dateDebut);
      if (!debut) return res.status(400).json({ message: "Date invalide." });
      maj.dateDebut = debut;
    }
    if (req.body.deadline !== undefined) {
      const fin = parseDate(req.body.deadline);
      if (!fin) return res.status(400).json({ message: "Date invalide." });
      maj.deadline = fin;
    }

    // Cohérence des dates, en tenant compte des valeurs déjà enregistrées
    const debutFinal = maj.dateDebut ?? project.dateDebut;
    const finFinal = maj.deadline ?? project.deadline;
    if (finFinal < debutFinal) {
      return res
        .status(400)
        .json({ message: "La date limite ne peut pas précéder la date de début." });
    }

    if (req.body.statut !== undefined) {
      if (!STATUTS.includes(req.body.statut)) {
        return res.status(400).json({ message: "Statut invalide." });
      }
      maj.statut = req.body.statut;
    }
    if (req.body.visibility !== undefined) {
      if (!VISIBILITIES.includes(req.body.visibility)) {
        return res.status(400).json({ message: "Visibilité invalide." });
      }
      maj.visibility = req.body.visibility;
    }

    if (Object.keys(maj).length === 0) {
      return res.status(400).json({ message: "Aucun champ à modifier." });
    }

    const updated = await Project.findOneAndUpdate({ _id: id }, maj, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    res.json({ project: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const project = await Project.findById(id);
    const memberProjectIds = await getMemberProjectIds(req.user.id);
    if (!project || !canViewProject(project, req.user, memberProjectIds)) {
      return res.status(404).json({ message: "Projet introuvable." });
    }
    if (!canManageProject(project, req.user)) {
      return res
        .status(403)
        .json({ message: "Vous n'avez pas le droit de supprimer ce projet." });
    }

    // Phases 4 et 5 : supprimer aussi ses memberships et ses tâches
    // avec un filtre précis { projectId: id }
    await Project.findOneAndDelete({ _id: id });

    // Supprimer aussi ses adhésions (filtre précis, jamais de filtre vide)
    await Membership.deleteMany({ projectId: id });
    await Task.deleteMany({ projectId: id });

    res.json({ message: "Projet supprimé." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
export const setSupervisor = async (req, res) => {
  try {
    const { id } = req.params;
    const { supervisorId } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    if (supervisorId === undefined) {
      return res.status(400).json({
        message: "Le champ supervisorId est obligatoire (null pour retirer l'encadrant).",
      });
    }
    if (
      supervisorId !== null &&
      (typeof supervisorId !== "string" || !mongoose.isValidObjectId(supervisorId))
    ) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    if (supervisorId !== null) {
      const user = await User.findById(supervisorId);
      if (!user) {
        return res.status(404).json({ message: "Utilisateur introuvable." });
      }
    }

    const updated = await Project.findOneAndUpdate(
      { _id: id },
      { supervisorId },
      { returnDocument: "after", runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    res.json({ project: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getSupervisedProjects = async (req, res) => {
  try {
    const projects = await Project.find({ supervisorId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};