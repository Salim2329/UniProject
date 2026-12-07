import * as projectService from "../services/project.service.js";

export const list = async (req, res) => {
  res.json({ projects: await projectService.listProjects(req.user, req.query) });
};

export const listSupervised = async (req, res) => {
  res.json({ projects: await projectService.listSupervisedProjects(req.user) });
};

export const create = async (req, res) => {
  res.status(201).json({ project: await projectService.createProject(req.user, req.body) });
};

export const detail = async (req, res) => {
  res.json(await projectService.getProjectDetail(req.user, req.params.id));
};

export const update = async (req, res) => {
  res.json({ project: await projectService.updateProject(req.user, req.params.id, req.body) });
};

export const remove = async (req, res) => {
  await projectService.deleteProject(req.user, req.params.id);
  res.json({ message: "Projet supprimé." });
};

export const removeMember = async (req, res) => {
  await projectService.removeMember(req.user, req.params.id, req.params.userId);
  res.json({ message: "Membre retiré du projet." });
};

export const requests = async (req, res) => {
  res.json({ memberships: await projectService.listProjectRequests(req.user, req.params.id) });
};

export const setSupervisor = async (req, res) => {
  res.json({
    project: await projectService.setSupervisor(req.params.id, req.body.supervisorId),
  });
};
