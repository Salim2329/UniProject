import { api } from "../../lib/api.js";

export const tasksApi = {
  list: (params) => api.get("/tasks", params).then((r) => r.tasks),
  create: (data) => api.post("/tasks", data).then((r) => r.task),
  update: (id, data) => api.patch(`/tasks/${id}`, data).then((r) => r.task),
  remove: (id) => api.delete(`/tasks/${id}`),
};
