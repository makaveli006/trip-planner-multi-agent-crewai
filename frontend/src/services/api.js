import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const agentApi = {
  list: () => api.get("/agents/"),
  get: (id) => api.get(`/agents/${id}`),
  create: (data) => api.post("/agents/", data),
  update: (id, data) => api.put(`/agents/${id}`, data),
  delete: (id) => api.delete(`/agents/${id}`),
};

export const teamApi = {
  list: () => api.get("/teams/"),
  get: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post("/teams/", data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
};

export const tripApi = {
  list: () => api.get("/trips/"),
  get: (id) => api.get(`/trips/${id}`),
  create: (data) => api.post("/trips/", data),
  delete: (id) => api.delete(`/trips/${id}`),
  retry: (id) => api.patch(`/trips/${id}/retry`),
  sendReport: (id, recipients) =>
    api.post(`/trips/${id}/send-report`, { recipients }),
};

export default api;
