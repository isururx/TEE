import { API_BASE_URL, authFetch } from "./authFetch.js";

export async function getPlantationBlockHealth(filters = {}) {
  const params = new URLSearchParams();
  const { block_id: blockId, start_date: startDate, end_date: endDate } = filters;
  if (blockId !== "" && blockId !== null && blockId !== undefined) {
    params.set("block_id", String(blockId));
  }
  if (startDate) params.set("start_date", startDate);
  if (endDate) params.set("end_date", endDate);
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
    typeof data.selected_date_start !== "string" ||
    typeof data.selected_date_end !== "string" ||
    !Number.isInteger(data.total_blocks) ||
    !(data.total_unassigned_workers === null || Number.isInteger(data.total_unassigned_workers)) ||
    !Array.isArray(data.health_status_rules) ||
    !Array.isArray(data.data_quality_notes)
  ) {
    throw new Error("The plantation block health response is invalid.");
  }
  return data;
}
