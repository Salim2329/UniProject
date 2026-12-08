import mongoose from "mongoose";
import Membership from "../models/Membership.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { canViewProject, getMemberProjectIds, isSameId } from "./project.controller.js";

const TYPES = ["invitation", "demande"];

const isValidId = (value) => typeof value === "string" && mongoose.isValidObjectId(value);

// Statut actif ("accepted" ou "pending") du futur membre sur ce projet, sinon null.
// Futur membre : l'invité (invitation) ou le demandeur (demande).
const findActiveStatus = async (projectId, userId) => {
  const invitations = await Membership.find({
    projectId,
    targetUserId: userId,
    type: "invitation",
  });
  const demandes = await Membership.find({
    projectId,
    owner: userId,
    type: "demande",
  });
  const all = [...invitations, ...demandes];

  if (all.some((m) => m.statut === "accepted")) return "accepted";
  if (all.some((m) => m.statut === "pending")) return "pending";
  return null;
};

export const createMembership = async (req, res) => {
  try {
    const { projectId, type, targetUserId } = req.body;

    if (!TYPES.includes(type)) {
      return res.status(400).json({ message: "Type invalide." });
    }
    if (!isValidId(projectId)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const project = await Project.findById(projectId);
    const memberProjectIds = await getMemberProjectIds(req.user.id);
    if (!project || !canViewProject(project, req.user, memberProjectIds)) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    let futureMemberId; // celui qui deviendrait membre
    let destinataireId; // targetUserId enregistré

    if (type === "invitation") {
      if (!isSameId(project.owner, req.user.id)) {
        return res
          .status(403)
          .json({ message: "Seul le propriétaire du projet peut inviter." });
      }
      if (!isValidId(targetUserId)) {
        return res.status(400).json({ message: "Identifiant invalide." });
      }
      if (isSameId(targetUserId, req.user.id)) {
        return res
          .status(400)
          .json({ message: "Vous ne pouvez pas vous inviter vous-même." });
      }

      const invited = await User.findById(targetUserId);
      if (!invited) {
        return res.status(404).json({ message: "Utilisateur introuvable." });
      }

      futureMemberId = invited._id;
      destinataireId = invited._id;
    } else {
      if (isSameId(project.owner, req.user.id)) {
        return res
          .status(400)
          .json({ message: "Vous êtes déjà le propriétaire de ce projet." });
      }
      if (project.visibility !== "public") {
        return res.status(403).json({
          message: "Les demandes d'adhésion ne sont possibles que sur un projet public.",
        });
      }

      futureMemberId = req.user.id;
      destinataireId = project.owner; // décidé par le serveur
    }

    const active = await findActiveStatus(project._id, futureMemberId);
    if (active === "accepted") {
      return res.status(409).json({ message: "L'utilisateur est déjà membre de ce projet." });
    }
    if (active === "pending") {
      return res
        .status(409)
        .json({ message: "Une invitation ou une demande est déjà en attente pour ce projet." });
    }

    const membership = await Membership.create({
      projectId: project._id,
      targetUserId: destinataireId,
      type,
      owner: req.user.id,
    });

    res.status(201).json({ membership });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getMemberships = async (req, res) => {
  try {
    const { filter } = req.query;

    if (filter !== undefined && filter !== "received" && filter !== "sent") {
      return res.status(400).json({ message: "Filtre invalide." });
    }

    const received =
      filter === "sent" ? [] : await Membership.find({ targetUserId: req.user.id });
    const sent = filter === "received" ? [] : await Membership.find({ owner: req.user.id });

    // Fusion sans doublon, puis tri du plus récent au plus ancien
    const unique = new Map();
    [...received, ...sent].forEach((m) => unique.set(String(m._id), m));
    const sorted = [...unique.values()].sort((a, b) => b.createdAt - a.createdAt);
    const memberships = await addDetails(sorted);

    res.json({ memberships });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
// Ajoute le titre du projet et les noms des deux personnes (sans e-mail).
// Réponse construite à la main, chaque recherche n'est faite qu'une fois.
const addDetails = async (memberships) => {
  const titles = new Map();
  const names = new Map();

  const projectTitle = async (id) => {
    const key = String(id);
    if (!titles.has(key)) {
      const project = await Project.findById(id);
      titles.set(key, project ? project.titre : null);
    }
    return titles.get(key);
  };

  const userName = async (id) => {
    const key = String(id);
    if (!names.has(key)) {
      const found = await User.findById(id);
      names.set(key, found ? found.nom : null);
    }
    return names.get(key);
  };

  const result = [];
  for (const m of memberships) {
    result.push({
      _id: m._id,
      projectId: m.projectId,
      targetUserId: m.targetUserId,
      type: m.type,
      statut: m.statut,
      owner: m.owner,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
      projectTitre: await projectTitle(m.projectId),
      ownerNom: await userName(m.owner),
      targetNom: await userName(m.targetUserId),
    });
  }
  return result;
};

export const respondToMembership = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }
    if (statut !== "accepted" && statut !== "rejected") {
      return res.status(400).json({ message: "Statut invalide." });
    }

    const membership = await Membership.findById(id);

    // Invisible pour quiconque n'est ni l'initiateur ni le destinataire
    const isInitiator = isSameId(membership?.owner, req.user.id);
    const isTarget = isSameId(membership?.targetUserId, req.user.id);
    if (!membership || (!isInitiator && !isTarget)) {
      return res.status(404).json({ message: "Adhésion introuvable." });
    }

    // Seul le destinataire décide
    if (!isTarget) {
      return res.status(403).json({ message: "Seul le destinataire peut répondre." });
    }

    if (membership.statut !== "pending") {
      return res.status(409).json({ message: "Cette demande a déjà été traitée." });
    }

    const project = await Project.findById(membership.projectId);
    if (!project) {
      return res.status(404).json({ message: "Projet introuvable." });
    }

    // Le filtre sur "pending" évite une double réponse simultanée
    const updated = await Membership.findOneAndUpdate(
      { _id: id, statut: "pending" },
      { statut },
      { returnDocument: "after", runValidators: true }
    );
    if (!updated) {
      return res.status(409).json({ message: "Cette demande a déjà été traitée." });
    }

    res.json({ membership: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};