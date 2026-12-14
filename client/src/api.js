const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request("/health"),
  getProfile: () => request("/profile"),
  updateProfile: (payload) =>
    request("/profile", { method: "PUT", body: JSON.stringify(payload) }),
  syncHandle: (handle, targetRating, refreshCatalog = false) =>
    request("/profile/sync", {
      method: "POST",
      body: JSON.stringify({ handle, targetRating, refreshCatalog })
    }),
  seedDemo: () => request("/profile/demo", { method: "POST" }),
  getDashboard: () => request("/analytics/dashboard"),
  getRecommendations: (topic = "all", limit = 12) =>
    request(`/analytics/recommendations?topic=${encodeURIComponent(topic)}&limit=${limit}`),
  getProblems: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        qs.set(k, String(v));
      }
    }
    return request(`/problems?${qs.toString()}`);
  },
  createProblem: (payload) =>
    request("/problems", { method: "POST", body: JSON.stringify(payload) }),
  updateProblem: (id, payload) =>
    request(`/problems/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteProblem: (id) =>
    request(`/problems/${id}`, { method: "DELETE" })
};
