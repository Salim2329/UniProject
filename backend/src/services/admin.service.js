import User, { ROLES } from "../models/User.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Membership from "../models/Membership.js";
import HttpError from "../utils/HttpError.js";
import { escapeRegex, isFilled, requireEnum, requireId } from "../utils/validators.js";
import { sameId } from "./access.service.js";
import { toPublicUser } from "./auth.service.js";

const countBy = async (Model, field) => {
  const rows = await Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
};

export const getStats = async () => {
  const [roles, visibility, projectStatus, taskStatus, pendingMemberships, supervised] =
    await Promise.all([
      countBy(User, "role"),
      countBy(Project, "visibility"),
      countBy(Project, "statut"),
      countBy(Task, "statut"),
      Membership.countDocuments({ statut: "pending" }),
      Project.countDocuments({ supervisorId: { $ne: null } }),
    ]);

  const sum = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);

  return {
    totalUsers: sum(roles),
    admins: roles.admin ?? 0,
    totalProjects: sum(visibility),
    publicProjects: visibility.public ?? 0,
    privateProjects: visibility.private ?? 0,
    supervisedProjects: supervised,
    projectsByStatut: {
      planifie: projectStatus.planifie ?? 0,
      en_cours: projectStatus.en_cours ?? 0,
      termine: projectStatus.termine ?? 0,
    },
    totalTasks: sum(taskStatus),
    tasksByStatut: {
      a_faire: taskStatus.a_faire ?? 0,
      en_cours: taskStatus.en_cours ?? 0,
      terminee: taskStatus.terminee ?? 0,
    },
    pendingMemberships,
  };
};

export const listUsers = async ({ q }) => {
  const filter = {};
  if (isFilled(q)) {
    const pattern = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [{ nom: pattern }, { email: pattern }];
  }

  const [users, owned] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }),
    countBy(Project, "owner"),
  ]);

  return users.map((u) => ({ ...toPublicUser(u), projects: owned[String(u._id)] ?? 0 }));
};

export const setUserRole = async (admin, userId, { role }) => {
  requireId(userId);
  requireEnum(role, ROLES, "Rôle invalide.");
  if (sameId(userId, admin.id)) {
    throw HttpError.badRequest("Vous ne pouvez pas modifier votre propre rôle.");
  }

  const user = await User.findById(userId);
  if (!user) throw HttpError.notFound("Utilisateur introuvable.");
  user.role = role;
  await user.save();
  return toPublicUser(user);
};

export const listAllProjects = () =>
  Project.find()
    .sort({ createdAt: -1 })
    .populate("owner", "nom email")
    .populate("supervisorId", "nom email");
