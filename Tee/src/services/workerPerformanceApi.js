import { API_BASE_URL, authFetch } from "./authFetch.js";

function buildQuery(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  });
  return params.toString();
}

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
const isCount = (value) => Number.isInteger(value) && value >= 0;

function validateWorkerPerformance(data) {
  if (
    !data || typeof data !== "object" || Array.isArray(data) ||
    !data.period || typeof data.period.start_date !== "string" ||
    typeof data.period.end_date !== "string" ||
    !data.summary || !isCount(data.summary.total_assigned_tasks) ||
    !isCount(data.summary.completed_tasks) ||
    !isCount(data.summary.pending_tasks) ||
    !isCount(data.summary.remaining_tasks) ||
    !isCount(data.summary.in_progress_tasks) ||
    !isCount(data.summary.failed_tasks) ||
    !(data.summary.task_completion_rate === null || isNumber(data.summary.task_completion_rate)) ||
    !data.attendance || data.attendance.total_working_days !== null ||
    !isCount(data.attendance.present_days) ||
    !isCount(data.attendance.absent_days) ||
    !isCount(data.attendance.leave_days) ||
    !isCount(data.attendance.recorded_days) ||
    data.attendance.attendance_percentage !== null ||
    typeof data.attendance.attendance_percentage_note !== "string"
  ) {
    throw new Error("The worker performance report is missing required fields.");
  }

  if (!Array.isArray(data.worker_performance) || !data.worker_performance.every((row) =>
    row && Number.isInteger(row.worker_id) && typeof row.worker_name === "string" &&
    isCount(row.total_assigned_tasks) && isCount(row.completed_tasks) &&
    isCount(row.pending_tasks) && isCount(row.remaining_tasks) &&
    isCount(row.in_progress_tasks) && isCount(row.failed_tasks) &&
    (row.task_completion_rate === null || isNumber(row.task_completion_rate)) &&
    isCount(row.present_days) && isCount(row.absent_days) &&
    isCount(row.leave_days) && isCount(row.on_time_days) &&
    isCount(row.late_days) && isCount(row.recorded_attendance_days)
  )) {
    throw new Error("The worker performance report contains invalid worker rows.");
  }
  if (!Array.isArray(data.attendance_trend) || !data.attendance_trend.every((point) =>
    point && typeof point.date === "string" &&
    isCount(point.assigned_tasks) && isCount(point.completed_tasks) &&
    isCount(point.on_time_attendance) && isCount(point.late_attendance) &&
    isCount(point.absent_attendance)
  )) {
    throw new Error("The worker performance report contains invalid trend data.");
  }
  if (!Array.isArray(data.block_productivity) || !data.block_productivity.every((row) =>
    row && Number.isInteger(row.block_id) && isNumber(row.harvest_quantity_kg)
  )) {
    throw new Error("The worker performance report contains invalid block productivity data.");
  }
  if (
    !Array.isArray(data.available_workers) ||
    !Array.isArray(data.available_blocks) ||
    !Array.isArray(data.available_supervisors) ||
    !Array.isArray(data.data_quality_notes) ||
    !data.data_quality_notes.every((note) => typeof note === "string") ||
    typeof data.worker_harvest_note !== "string" ||
    typeof data.team_comparison_note !== "string"
  ) {
    throw new Error("The worker performance report contains invalid filter or reporting notes.");
  }
  return data;
}

export async function getWorkerPerformanceAnalytics(filters = {}) {
  const query = buildQuery(filters);
  const response = await authFetch(
    `${API_BASE_URL}/api/analytics/worker-performance${query ? `?${query}` : ""}`,
    { headers: { Accept: "application/json" } },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to load worker performance analytics.",
    );
  }
  return validateWorkerPerformance(data);
}
