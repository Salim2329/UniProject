import { getDashboard } from "../services/dashboard.service.js";

export const show = async (req, res) => {
  res.json({ dashboard: await getDashboard(req.user) });
};
