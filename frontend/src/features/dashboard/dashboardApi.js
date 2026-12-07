import { api } from "../../lib/api.js";

export const dashboardApi = {
  get: () => api.get("/dashboard").then((r) => r.dashboard),
};
