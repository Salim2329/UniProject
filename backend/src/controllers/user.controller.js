import { searchUsers } from "../services/user.service.js";

export const search = async (req, res) => {
  res.json({ users: await searchUsers(req.user, req.query) });
};
