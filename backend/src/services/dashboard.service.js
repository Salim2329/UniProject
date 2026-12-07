import mongoose from "mongoose";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Membership from "../models/Membership.js";
import { getMemberProjectIds } from "./access.service.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const DUE_SOON_DAYS = 7;

const startOfUtcDay = () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
};

export const getDashboard = async (user) => {
  const userId = new mongoose.Types.ObjectId(user.id);
  const memberIds = await getMemberProjectIds(user.id);

  const [created, joined, supervisedCount, pendingInvitations] = await Promise.all([
    Project.find({ owner: userId }, { titre: 1, deadline: 1, statut: 1 }).lean(),
    Project.find({ _id: { $in: memberIds }, owner: { $ne: userId } }, { titre: 1, deadline: 1, statut: 1 }).lean(),
    Project.countDocuments({ supervisorId: userId }),
    Membership.countDocuments({ recipient: userId, statut: "pending" }),
  ]);

  const myProjects = [...created, ...joined];
  const projectIds = myProjects.map((p) => p._id);

  const today = startOfUtcDay();
  const soon = new Date(today.getTime() + DUE_SOON_DAYS * DAY_MS);
  const mine = { projectId: { $in: projectIds }, assignedTo: userId };
  const open = { ...mine, statut: { $ne: "terminee" } };

  const [statusCounts, overdueTasks, dueSoonTasks, progress] = await Promise.all([
    Task.aggregate([{ $match: mine }, { $group: { _id: "$statut", count: { $sum: 1 } } }]),
    Task.find({ ...open, deadline: { $ne: null, $lt: today } })
      .sort({ deadline: 1 })
      .populate("projectId", "titre"),
    Task.find({ ...open, deadline: { $gte: today, $lte: soon } })
      .sort({ deadline: 1 })
      .populate("projectId", "titre"),
    Task.aggregate([
      { $match: { projectId: { $in: projectIds } } },
      {
        $group: {
          _id: "$projectId",
          total: { $sum: 1 },
          done: { $sum: { $cond: [{ $eq: ["$statut", "terminee"] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const counts = Object.fromEntries(statusCounts.map((s) => [s._id, s.count]));
  const progressById = new Map(progress.map((p) => [String(p._id), p]));

  return {
    projectsCreated: created.length,
    projectsJoined: joined.length,
    projectsSupervised: supervisedCount,
    pendingInvitations,
    tasks: {
      aFaire: counts.a_faire ?? 0,
      enCours: counts.en_cours ?? 0,
      terminees: counts.terminee ?? 0,
      dueSoon: dueSoonTasks.length,
      overdue: overdueTasks.length,
    },
    overdueTasks,
    dueSoonTasks,
    projectsProgress: myProjects
      .map((p) => {
        const stats = progressById.get(String(p._id));
        const total = stats?.total ?? 0;
        const done = stats?.done ?? 0;
        return {
          projectId: String(p._id),
          titre: p.titre,
          statut: p.statut,
          deadline: p.deadline,
          totalTasks: total,
          doneTasks: done,
          progress: total === 0 ? 0 : Math.round((done / total) * 100),
        };
      })
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline)),
  };
};
