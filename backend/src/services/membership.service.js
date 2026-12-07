import Membership, { MEMBERSHIP_TYPES } from "../models/Membership.js";
import User from "../models/User.js";
import HttpError from "../utils/HttpError.js";
import { requireEnum, requireId } from "../utils/validators.js";
import { loadVisibleProject, sameId } from "./access.service.js";

const BOXES = ["received", "sent"];
const RESPONSES = ["accepted", "rejected"];

const populateMembership = (query) =>
  query
    .populate("projectId", "titre visibility statut")
    .populate("sender", "nom")
    .populate("recipient", "nom")
    .populate("member", "nom email");

const assertNoActiveMembership = async (projectId, memberId) => {
  const active = await Membership.findOne({
    projectId,
    member: memberId,
    statut: { $in: ["pending", "accepted"] },
  });
  if (active?.statut === "accepted") {
    throw HttpError.conflict("Cette personne est déjà membre du projet.");
  }
  if (active) {
    throw HttpError.conflict("Une invitation ou une demande est déjà en attente pour ce projet.");
  }
};

export const createMembership = async (user, { projectId, type, recipientId }) => {
  requireEnum(type, MEMBERSHIP_TYPES, "Type invalide.");
  const { project, access } = await loadVisibleProject(projectId, user);

  let recipient;
  let member;

  if (type === "invitation") {
    if (!access.isOwner) throw HttpError.forbidden("Seul le propriétaire du projet peut inviter.");
    requireId(recipientId);
    if (sameId(recipientId, user.id)) {
      throw HttpError.badRequest("Vous ne pouvez pas vous inviter vous-même.");
    }
    if (!(await User.exists({ _id: recipientId }))) {
      throw HttpError.notFound("Utilisateur introuvable.");
    }
    recipient = recipientId;
    member = recipientId;
  } else {
    if (access.isOwner) throw HttpError.badRequest("Vous êtes déjà propriétaire de ce projet.");
    if (project.visibility !== "public") {
      throw HttpError.forbidden("Les demandes d'adhésion ne sont possibles que sur un projet public.");
    }
    recipient = project.owner;
    member = user.id;
  }

  await assertNoActiveMembership(project._id, member);

  try {
    const membership = await Membership.create({
      projectId: project._id,
      type,
      sender: user.id,
      recipient,
      member,
    });
    return populateMembership(Membership.findById(membership._id));
  } catch (err) {
    if (err.code === 11000) {
      throw HttpError.conflict("Une invitation ou une demande est déjà en attente pour ce projet.");
    }
    throw err;
  }
};

export const listMemberships = async (user, { box, statut }) => {
  const filter = {};
  if (box !== undefined) requireEnum(box, BOXES, "Filtre invalide.");
  if (box === "received") filter.recipient = user.id;
  else if (box === "sent") filter.sender = user.id;
  else filter.$or = [{ recipient: user.id }, { sender: user.id }];

  if (statut !== undefined) {
    filter.statut = requireEnum(statut, ["pending", "accepted", "rejected"], "Statut invalide.");
  }

  const memberships = await populateMembership(Membership.find(filter).sort({ createdAt: -1 }));
  return memberships.filter((m) => m.projectId);
};

const findInvolvedMembership = async (user, id) => {
  requireId(id);
  const membership = await Membership.findById(id);
  if (!membership || (!sameId(membership.sender, user.id) && !sameId(membership.recipient, user.id))) {
    throw HttpError.notFound("Invitation ou demande introuvable.");
  }
  return membership;
};

export const respondToMembership = async (user, id, { statut }) => {
  requireEnum(statut, RESPONSES, "Statut invalide.");
  const membership = await findInvolvedMembership(user, id);

  if (!sameId(membership.recipient, user.id)) {
    throw HttpError.forbidden("Seul le destinataire peut répondre.");
  }

  const updated = await Membership.findOneAndUpdate(
    { _id: membership._id, statut: "pending" },
    { $set: { statut } },
    { returnDocument: "after" }
  );
  if (!updated) throw HttpError.conflict("Cette demande a déjà été traitée.");

  return populateMembership(Membership.findById(updated._id));
};

export const cancelMembership = async (user, id) => {
  const membership = await findInvolvedMembership(user, id);

  if (!sameId(membership.sender, user.id)) {
    throw HttpError.forbidden("Seul l'expéditeur peut annuler.");
  }

  const deleted = await Membership.findOneAndDelete({ _id: membership._id, statut: "pending" });
  if (!deleted) throw HttpError.conflict("Seule une demande en attente peut être annulée.");
};
