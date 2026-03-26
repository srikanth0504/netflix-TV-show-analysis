import axios from "axios";

const API_BASE = "http://localhost:5001/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

export async function fetchFilters() {
  const res = await api.get("/filters");
  return res.data;
}

export async function fetchDashboard(filters = {}) {
  const res = await api.post("/dashboard", filters);
  return res.data;
}

export async function healthCheck() {
  const res = await api.get("/health");
  return res.data;
}
