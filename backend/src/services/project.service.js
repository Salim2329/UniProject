import Project, { PROJECT_STATUTS, VISIBILITIES } from "../models/Project.js";
import Membership from "../models/Membership.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import HttpError from "../utils/HttpError.js";
import {
  escapeRegex,
  isFilled,
  requireDate,
  requireEnum,
  requireId,
  requireText,
} from "../utils/validators.js";
import {
  getMemberProjectIds,
  loadVisibleProject,
  sameId,
  visibleProjectsFilter,
} from "./access.service.js";

const USER_SUMMARY = "nom";
const FILTERS = ["all", "public", "mine", "joined"];

const TEXT_FIELDS = {
  titre: { label: "Le titre", max: 120 },
  description: { label: "La description", max: 2000 },
  categorie: { label: "La catégorie", max: 60 },
};

const withPeople = (query) =>
  query.populate("owner", USER_SUMMARY).populate("supervisorId", USER_SUMMARY);

const assertDateOrder = (debut, fin) => {
  if (fin < debut) {
    throw HttpError.badRequest("La date limite ne peut pas précéder la date de début.");
  }
};

export const listProjects = async (user, { filter = "all", q }) => {
  requireEnum(filter, FILTERS, "Filtre invalide.");

  const conditions = [await visibleProjectsFilter(user)];
  if (filter === "public") conditions.push({ visibility: "public" });
  if (filter === "mine") conditions.push({ owner: user.id });
  if (filter === "joined") conditions.push({ _id: { $in: await getMemberProjectIds(user.id) } });
  if (isFilled(q)) {
    const pattern = new RegExp(escapeRegex(q.trim()), "i");
    conditions.push({ $or: [{ titre: pattern }, { categorie: pattern }] });
  }

  return withPeople(Project.find({ $and: conditions }).sort({ createdAt: -1 }));
};

export const listSupervisedProjects = (user) =>
  withPeople(Project.find({ supervisorId: user.id }).sort({ deadline: 1 }));

export const createProject = async (user, body) => {
  const data = {
    titre: requireText(body.titre, TEXT_FIELDS.titre),
    description: requireText(body.description, TEXT_FIELDS.description),
    categorie: requireText(body.categorie, TEXT_FIELDS.categorie),
    dateDebut: requireDate(body.dateDebut, "La date de début"),
    deadline: requireDate(body.deadline, "La date limite"),
    owner: user.id,
  };
  assertDateOrder(data.dateDebut, data.deadline);
  if (body.statut !== undefined) {
    data.statut = requireEnum(body.statut, PROJECT_STATUTS, "Statut invalide.");
  }
  if (body.visibility !== undefined) {
    data.visibility = requireEnum(body.visibility, VISIBILITIES, "Visibilité invalide.");
  }

  const project = await Project.create(data);
  return withPeople(Project.findById(project._id));
};

const listMembers = async (projectId) => {
  const memberships = await Membership.find({ projectId, statut: "accepted" })
    .populate("member", "nom email")
    .sort({ updatedAt: 1 });

  return memberships
    .filter((m) => m.member)
    .map((m) => ({ membershipId: m.id, user: m.member, joinedAt: m.updatedAt }));
};

export const getProjectDetail = async (user, projectId) => {
  const { project, access } = await loadVisibleProject(projectId, user);

  const [populated, members, pending] = await Promise.all([
    withPeople(Project.findById(project._id)),
    listMembers(project._id),
    Membership.findOne({ projectId: project._id, member: user.id, statut: "pending" }),
  ]);

  return {
    project: populated,
    members,
    viewer: {
      ...access,
      pendingMembership: pending ? { id: pending.id, type: pending.type } : null,
    },
  };
};

export const updateProject = async (user, projectId, body) => {
  const { project, access } = await loadVisibleProject(projectId, user);
  if (!access.canManage) {
    throw HttpError.forbidden("Vous n'avez pas le droit de modifier ce projet.");
  }

  let changed = false;
  for (const [field, rules] of Object.entries(TEXT_FIELDS)) {
    if (body[field] !== undefined) {
      project[field] = requireText(body[field], rules);
      changed = true;
    }
  }
  if (body.dateDebut !== undefined) {
    project.dateDebut = requireDate(body.dateDebut, "La date de début");
    changed = true;
  }
  if (body.deadline !== undefined) {
    project.deadline = requireDate(body.deadline, "La date limite");
    changed = true;
  }
  if (body.statut !== undefined) {
    project.statut = requireEnum(body.statut, PROJECT_STATUTS, "Statut invalide.");
    changed = true;
  }
  if (body.visibility !== undefined) {
    project.visibility = requireEnum(body.visibility, VISIBILITIES, "Visibilité invalide.");
    changed = true;
  }
  if (!changed) throw HttpError.badRequest("Aucun champ à modifier.");
  assertDateOrder(project.dateDebut, project.deadline);

  await project.save();
  return withPeople(Project.findById(project._id));
};

export const deleteProject = async (user, projectId) => {
  const { project, access } = await loadVisibleProject(projectId, user);
  if (!access.canManage) {
    throw HttpError.forbidden("Vous n'avez pas le droit de supprimer ce projet.");
  }

  await Promise.all([
    Task.deleteMany({ projectId: project._id }),
    Membership.deleteMany({ projectId: project._id }),
  ]);
  await project.deleteOne();
};

export const removeMember = async (user, projectId, memberId) => {
  requireId(memberId);
  const { project, access } = await loadVisibleProject(projectId, user);

  const leaving = sameId(memberId, user.id);
  if (!leaving && !access.isOwner) {
    throw HttpError.forbidden("Seul le propriétaire peut retirer un membre.");
  }
  if (sameId(memberId, project.owner)) {
    throw HttpError.badRequest("Le propriétaire ne peut pas quitter son propre projet.");
  }

  const removed = await Membership.findOneAndDelete({
    projectId: project._id,
    member: memberId,
    statut: "accepted",
  });
  if (!removed) throw HttpError.notFound("Ce membre ne fait pas partie du projet.");

  await Task.updateMany(
    { projectId: project._id, assignedTo: memberId },
    { $set: { assignedTo: null } }
  );
};

export const listProjectRequests = async (user, projectId) => {
  const { project, access } = await loadVisibleProject(projectId, user);
  if (!access.isOwner) {
    throw HttpError.forbidden("Réservé au propriétaire du projet.");
  }

  return Membership.find({ projectId: project._id, statut: "pending" })
    .populate("member", "nom email")
    .populate("sender", USER_SUMMARY)
    .sort({ createdAt: -1 });
};

export const setSupervisor = async (projectId, supervisorId) => {
  requireId(projectId);
  if (supervisorId === undefined) {
    throw HttpError.badRequest("Le champ supervisorId est obligatoire (null pour retirer).");
  }

  const project = await Project.findById(projectId);
  if (!project) throw HttpError.notFound("Projet introuvable.");

  if (supervisorId === null) {
    project.supervisorId = null;
  } else {
    requireId(supervisorId);
    if (sameId(supervisorId, project.owner)) {
      throw HttpError.badRequest("Le propriétaire ne peut pas encadrer son propre projet.");
    }
    if (!(await User.exists({ _id: supervisorId }))) {
      throw HttpError.notFound("Utilisateur introuvable.");
    }
    project.supervisorId = supervisorId;
  }

  await project.save();
  return withPeople(Project.findById(project._id));
};
