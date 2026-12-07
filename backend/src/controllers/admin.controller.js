import * as adminService from "../services/admin.service.js";

export const stats = async (req, res) => {
  res.json({ stats: await adminService.getStats() });
};

export const users = async (req, res) => {
  res.json({ users: await adminService.listUsers(req.query) });
};

export const setRole = async (req, res) => {
  res.json({ user: await adminService.setUserRole(req.user, req.params.id, req.body) });
};

export const projects = async (req, res) => {
  res.json({ projects: await adminService.listAllProjects() });
};
