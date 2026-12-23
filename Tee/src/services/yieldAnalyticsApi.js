import { API_BASE_URL, authFetch } from "./authFetch.js";

function buildQuery(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  return params.toString();
}

export async function getYieldProductivityReport(filters = {}) {
  const query = buildQuery(filters);
  const response = await authFetch(
    `${API_BASE_URL}/api/analytics/yield-productivity${query ? `?${query}` : ""}`,
    { headers: { Accept: "application/json" } },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to load yield and productivity reports.",
    );
  }
  return data;
}
