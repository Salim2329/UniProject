import { api } from "../../lib/api.js";

export const membershipsApi = {
  list: (params) => api.get("/memberships", params).then((r) => r.memberships),
  invite: (projectId, recipientId) =>
    api.post("/memberships", { projectId, type: "invitation", recipientId }).then((r) => r.membership),
  requestToJoin: (projectId) =>
    api.post("/memberships", { projectId, type: "demande" }).then((r) => r.membership),
  respond: (id, statut) => api.patch(`/memberships/${id}`, { statut }).then((r) => r.membership),
  cancel: (id) => api.delete(`/memberships/${id}`),
  searchUsers: (q, projectId) => api.get("/users/search", { q, projectId }).then((r) => r.users),
};
