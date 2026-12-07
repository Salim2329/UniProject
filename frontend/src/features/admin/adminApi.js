import { api } from "../../lib/api.js";

export const adminApi = {
  stats: () => api.get("/admin/stats").then((r) => r.stats),
  users: (q) => api.get("/admin/users", { q }).then((r) => r.users),
  setRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.user),
  projects: () => api.get("/admin/projects").then((r) => r.projects),
};
