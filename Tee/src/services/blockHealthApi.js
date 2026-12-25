import { API_BASE_URL, authFetch } from "./authFetch.js";

function isDateString(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day;
}

function isDetection(value) {
  return Boolean(
    value &&
    Number.isInteger(value.detection_id) &&
    typeof value.disease_name === "string" &&
    typeof value.detected_at === "string" &&
    Number.isFinite(Date.parse(value.detected_at)) &&
    Number.isFinite(value.confidence_score) &&
    typeof value.is_healthy === "boolean"
  );
}

function isBlockHealthItem(block) {
  return Boolean(
    block &&
    Number.isInteger(block.block_id) &&
    Number.isFinite(block.area) &&
    typeof block.supervisor_name === "string" &&
    typeof block.health_status === "string" &&
    typeof block.health_status_reason === "string" &&
    Number.isInteger(block.recent_detection_count) &&
    Number.isInteger(block.selected_detection_count) &&
    (block.latest_detection === null || isDetection(block.latest_detection)) &&
    Array.isArray(block.recent_detections) &&
    block.recent_detections.every(isDetection) &&
    block.worker_coverage &&
    Number.isInteger(block.worker_coverage.total_assigned_workers) &&
    Number.isInteger(block.worker_coverage.active_assigned_workers) &&
    typeof block.worker_coverage.low_coverage === "boolean" &&
    Number.isInteger(block.worker_coverage.threshold) &&
    Array.isArray(block.recent_harvests) &&
    block.recent_harvests.every((record) =>
      record &&
      Number.isInteger(record.record_id) &&
      typeof record.harvest_date === "string" &&
      (record.quantity_kg === null || Number.isFinite(record.quantity_kg))
    ) &&
    Array.isArray(block.recent_activities) &&
    block.recent_activities.every((activity) =>
      activity &&
      Number.isInteger(activity.activity_id) &&
      typeof activity.title === "string" &&
      (activity.timestamp === null || activity.timestamp === undefined ||
        (typeof activity.timestamp === "string" && Number.isFinite(Date.parse(activity.timestamp))))
    )
  );
}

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
    typeof data.generated_at !== "string" ||
    !Number.isFinite(Date.parse(data.generated_at)) ||
    !Number.isInteger(data.lookback_days) ||
    data.lookback_days <= 0 ||
    !isDateString(data.detection_window_start) ||
    !isDateString(data.detection_window_end) ||
    data.detection_window_start > data.detection_window_end ||
    !isDateString(data.selected_date_start) ||
    !isDateString(data.selected_date_end) ||
    data.selected_date_start > data.selected_date_end ||
    data.map_type !== "non_geographic_block_overview" ||
    typeof data.geographic_map_available !== "boolean" ||
    typeof data.geographic_map_note !== "string" ||
    !Number.isInteger(data.low_worker_coverage_threshold) ||
    data.low_worker_coverage_threshold <= 0 ||
    !Array.isArray(data.blocks) ||
    !data.blocks.every(isBlockHealthItem) ||
    !Number.isInteger(data.total_blocks) ||
    data.total_blocks !== data.blocks.length ||
    !(data.total_unassigned_workers === null ||
      (Number.isInteger(data.total_unassigned_workers) && data.total_unassigned_workers >= 0)) ||
    !Array.isArray(data.health_status_rules) ||
    !data.health_status_rules.every((rule) => typeof rule === "string") ||
    !Array.isArray(data.data_quality_notes) ||
    !data.data_quality_notes.every((note) => typeof note === "string")
  ) {
    throw new Error("The plantation block health response is invalid.");
  }
  return data;
}
