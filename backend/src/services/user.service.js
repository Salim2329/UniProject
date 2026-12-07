import User from "../models/User.js";
import Membership from "../models/Membership.js";
import Project from "../models/Project.js";
import { escapeRegex, isFilled, requireId } from "../utils/validators.js";

const SEARCH_LIMIT = 10;

export const searchUsers = async (currentUser, { q, projectId }) => {
  if (!isFilled(q) || q.trim().length < 2) return [];

  const pattern = new RegExp(escapeRegex(q.trim()), "i");
  const excluded = [currentUser.id];

  if (projectId !== undefined) {
    requireId(projectId);
    const project = await Project.findById(projectId, { owner: 1 }).lean();
    if (project) {
      const busy = await Membership.distinct("member", {
        projectId,
        statut: { $in: ["pending", "accepted"] },
      });
      excluded.push(project.owner, ...busy);
    }
  }

  const users = await User.find(
    { _id: { $nin: excluded }, $or: [{ nom: pattern }, { email: pattern }] },
    { nom: 1, email: 1 }
  )
    .sort({ nom: 1 })
    .limit(SEARCH_LIMIT)
    .lean();

  return users.map((u) => ({ id: String(u._id), nom: u.nom, email: u.email }));
};
