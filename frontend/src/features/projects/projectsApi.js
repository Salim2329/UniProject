import { api } from "../../lib/api.js";

export const projectsApi = {
  list: (params) => api.get("/projects", params).then((r) => r.projects),
  supervised: () => api.get("/projects/supervised").then((r) => r.projects),
  get: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post("/projects", data).then((r) => r.project),
  update: (id, data) => api.patch(`/projects/${id}`, data).then((r) => r.project),
  remove: (id) => api.delete(`/projects/${id}`),
  requests: (id) => api.get(`/projects/${id}/requests`).then((r) => r.memberships),
  removeMember: (id, userId) => api.delete(`/projects/${id}/members/${userId}`),
  setSupervisor: (id, supervisorId) =>
    api.put(`/projects/${id}/supervisor`, { supervisorId }).then((r) => r.project),
};
