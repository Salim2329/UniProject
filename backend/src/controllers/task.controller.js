import * as taskService from "../services/task.service.js";

export const list = async (req, res) => {
  res.json({ tasks: await taskService.listTasks(req.user, req.query) });
};

export const create = async (req, res) => {
  res.status(201).json({ task: await taskService.createTask(req.user, req.body) });
};

export const update = async (req, res) => {
  res.json({ task: await taskService.updateTask(req.user, req.params.id, req.body) });
};

export const remove = async (req, res) => {
  await taskService.deleteTask(req.user, req.params.id);
  res.json({ message: "Tâche supprimée." });
};
