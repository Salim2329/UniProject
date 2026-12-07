import * as membershipService from "../services/membership.service.js";

export const list = async (req, res) => {
  res.json({ memberships: await membershipService.listMemberships(req.user, req.query) });
};

export const create = async (req, res) => {
  res
    .status(201)
    .json({ membership: await membershipService.createMembership(req.user, req.body) });
};

export const respond = async (req, res) => {
  res.json({
    membership: await membershipService.respondToMembership(req.user, req.params.id, req.body),
  });
};

export const cancel = async (req, res) => {
  await membershipService.cancelMembership(req.user, req.params.id);
  res.json({ message: "Demande annulée." });
};
