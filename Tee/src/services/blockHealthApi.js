import { API_BASE_URL, authFetch } from "./authFetch.js";

export async function getPlantationBlockHealth(blockId = "") {
  const params = new URLSearchParams();
  if (blockId !== "" && blockId !== null && blockId !== undefined) {
    params.set("block_id", String(blockId));
  }
  const query = params.toString();
  const response = await authFetch(
    `${API_BASE_URL}/api/analytics/block-health${query ? `?${query}` : ""}`,
    { headers: { Accept: "application/json" } },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to load plantation block health.",
    );
  }
  if (
    !data ||
    !Array.isArray(data.blocks) ||
    !Number.isInteger(data.total_blocks) ||
    !(data.total_unassigned_workers === null || Number.isInteger(data.total_unassigned_workers)) ||
    !Array.isArray(data.health_status_rules) ||
    !Array.isArray(data.data_quality_notes)
  ) {
    throw new Error("The plantation block health response is invalid.");
  }
  return data;
}
