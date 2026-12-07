import mongoose from "mongoose";
import Membership from "../models/Membership.js";
import Project from "../models/Project.js";
import HttpError from "../utils/HttpError.js";
import { requireId } from "../utils/validators.js";

export const sameId = (a, b) => a != null && b != null && String(a._id ?? a) === String(b._id ?? b);

export const getMemberProjectIds = (userId) =>
  Membership.distinct("projectId", { member: userId, statut: "accepted" });

export const isAcceptedMember = async (projectId, userId) =>
  Boolean(await Membership.exists({ projectId, member: userId, statut: "accepted" }));

export const getProjectAccess = async (project, user) => {
  const isAdmin = user.role === "admin";
  const isOwner = sameId(project.owner, user.id);
  const isSupervisor = sameId(project.supervisorId, user.id);
  const isMember = !isOwner && (await isAcceptedMember(project._id, user.id));
  const isTeam = isAdmin || isOwner || isSupervisor || isMember;

  return {
    isAdmin,
    isOwner,
    isSupervisor,
    isMember,
    isTeam,
    canView: isTeam || project.visibility === "public",
    canManage: isAdmin || isOwner,
    canContribute: isOwner || isMember,
  };
};

export const loadVisibleProject = async (projectId, user) => {
  requireId(projectId);
  const project = await Project.findById(projectId);
  if (!project) throw HttpError.notFound("Projet introuvable.");
  const access = await getProjectAccess(project, user);
  if (!access.canView) throw HttpError.notFound("Projet introuvable.");
  return { project, access };
};

export const visibleProjectsFilter = async (user) => {
  if (user.role === "admin") return {};
  const memberIds = await getMemberProjectIds(user.id);
  const userId = new mongoose.Types.ObjectId(user.id);
  return {
    $or: [
      { visibility: "public" },
      { owner: userId },
      { supervisorId: userId },
      { _id: { $in: memberIds } },
    ],
  };
};

export const teamProjectIds = async (user) => {
  const memberIds = await getMemberProjectIds(user.id);
  const owned = await Project.find(
    { $or: [{ owner: user.id }, { supervisorId: user.id }] },
    { _id: 1 }
  ).lean();
  return [...memberIds, ...owned.map((p) => p._id)];
};
