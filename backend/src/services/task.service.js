import Task, { PRIORITES, TASK_STATUTS } from "../models/Task.js";
import HttpError from "../utils/HttpError.js";
import {
  escapeRegex,
  isFilled,
  optionalText,
  requireDate,
  requireEnum,
  requireId,
  requireText,
} from "../utils/validators.js";
import {
  getProjectAccess,
  isAcceptedMember,
  loadVisibleProject,
  sameId,
  teamProjectIds,
} from "./access.service.js";
import Project from "../models/Project.js";

const TITLE = { label: "Le titre", max: 120 };
const DESCRIPTION = { label: "La description", max: 2000 };
const MANAGER_FIELDS = ["titre", "description", "priorite", "deadline", "assignedTo"];

const withPeople = (query) =>
  query
    .populate("assignedTo", "nom")
    .populate("owner", "nom")
    .populate("projectId", "titre");

const parseDeadline = (value) => (value === null || value === "" ? null : requireDate(value, "L'échéance"));

const resolveAssignee = async (project, value) => {
  if (value === null || value === "") return null;
  requireId(value);
  const eligible = sameId(value, project.owner) || (await isAcceptedMember(project._id, value));
  if (!eligible) throw HttpError.badRequest("La personne assignée n'est pas membre du projet.");
  return value;
};

const loadTask = async (user, taskId) => {
  requireId(taskId);
  const task = await Task.findById(taskId);
  if (!task) throw HttpError.notFound("Tâche introuvable.");
  const project = await Project.findById(task.projectId);
  if (!project) throw HttpError.notFound("Tâche introuvable.");
  const access = await getProjectAccess(project, user);
  if (!access.isTeam) throw HttpError.notFound("Tâche introuvable.");
  return { task, project, access };
};

// Gestion complète : admin, propriétaire du projet, ou créateur encore membre.
const canManageTask = (task, access, user) =>
  access.isAdmin || access.isOwner || (access.isMember && sameId(task.owner, user.id));

export const listTasks = async (user, query) => {
  const filter = {};

  if (query.projectId !== undefined) {
    const { project, access } = await loadVisibleProject(query.projectId, user);
    if (!access.isTeam) throw HttpError.forbidden("Accès réservé à l'équipe du projet.");
    filter.projectId = project._id;
  } else if (user.role !== "admin") {
    filter.projectId = { $in: await teamProjectIds(user) };
  }

  if (query.statut !== undefined) {
    filter.statut = requireEnum(query.statut, TASK_STATUTS, "Statut invalide.");
  }
  if (query.priorite !== undefined) {
    filter.priorite = requireEnum(query.priorite, PRIORITES, "Priorité invalide.");
  }
  if (query.assignedTo === "me") filter.assignedTo = user.id;
  else if (query.assignedTo === "none") filter.assignedTo = null;
  else if (query.assignedTo !== undefined) filter.assignedTo = requireId(query.assignedTo);
  if (isFilled(query.q)) filter.titre = new RegExp(escapeRegex(query.q.trim()), "i");

  return withPeople(Task.find(filter).sort({ statut: 1, deadline: 1, createdAt: -1 }));
};

export const createTask = async (user, body) => {
  const { project, access } = await loadVisibleProject(body.projectId, user);
  if (!access.canContribute) {
    throw HttpError.forbidden("Seuls le propriétaire et les membres du projet peuvent créer des tâches.");
  }

  const data = {
    titre: requireText(body.titre, TITLE),
    description: optionalText(body.description, DESCRIPTION),
    projectId: project._id,
    owner: user.id,
  };
  if (body.priorite !== undefined) data.priorite = requireEnum(body.priorite, PRIORITES, "Priorité invalide.");
  if (body.statut !== undefined) data.statut = requireEnum(body.statut, TASK_STATUTS, "Statut invalide.");
  if (body.deadline !== undefined) data.deadline = parseDeadline(body.deadline);
  if (body.assignedTo !== undefined) data.assignedTo = await resolveAssignee(project, body.assignedTo);

  const task = await Task.create(data);
  return withPeople(Task.findById(task._id));
};

export const updateTask = async (user, taskId, body) => {
  const { task, project, access } = await loadTask(user, taskId);
  const canManage = canManageTask(task, access, user);
  const isAssignee = sameId(task.assignedTo, user.id);

  if (!canManage) {
    if (!isAssignee) throw HttpError.forbidden("Vous n'avez pas le droit de modifier cette tâche.");
    if (MANAGER_FIELDS.some((field) => body[field] !== undefined)) {
      throw HttpError.forbidden("La personne assignée peut seulement changer le statut.");
    }
  }

  let changed = false;
  if (body.titre !== undefined) {
    task.titre = requireText(body.titre, TITLE);
    changed = true;
  }
  if (body.description !== undefined) {
    task.description = optionalText(body.description, DESCRIPTION);
    changed = true;
  }
  if (body.priorite !== undefined) {
    task.priorite = requireEnum(body.priorite, PRIORITES, "Priorité invalide.");
    changed = true;
  }
  if (body.statut !== undefined) {
    task.statut = requireEnum(body.statut, TASK_STATUTS, "Statut invalide.");
    changed = true;
  }
  if (body.deadline !== undefined) {
    task.deadline = parseDeadline(body.deadline);
    changed = true;
  }
  if (body.assignedTo !== undefined) {
    task.assignedTo = await resolveAssignee(project, body.assignedTo);
    changed = true;
  }
  if (!changed) throw HttpError.badRequest("Aucun champ à modifier.");

  await task.save();
  return withPeople(Task.findById(task._id));
};

export const deleteTask = async (user, taskId) => {
  const { task, access } = await loadTask(user, taskId);
  if (!canManageTask(task, access, user)) {
    throw HttpError.forbidden("Vous n'avez pas le droit de supprimer cette tâche.");
  }
  await task.deleteOne();
};
