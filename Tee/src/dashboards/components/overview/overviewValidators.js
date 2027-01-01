export const formatOverviewNumber = (value) => new Intl.NumberFormat().format(Number(value) || 0);

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isOverviewResponse(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (!value.period || typeof value.period.start_date !== "string" || typeof value.period.end_date !== "string") return false;
  if (typeof value.role_scope !== "string") return false;
  const numericFields = ["total_active_workers", "disease_detections_this_period", "total_blocks", "total_harvest_kg"];
  if (!numericFields.every((key) => isFiniteNumber(value[key]))) return false;
  if (!value.task_completion || !["total", "completed", "pending", "in_progress", "other", "completion_rate"].every((key) => isFiniteNumber(value.task_completion[key]))) return false;
  if (!value.estate_health_summary || !["detection_events", "diseased_detections", "healthy_detections"].every((key) => isFiniteNumber(value.estate_health_summary[key]))) return false;
  if (!Array.isArray(value.recent_activity) || !Array.isArray(value.available_blocks)) return false;
  if (value.supervised_workers !== undefined && (!Array.isArray(value.supervised_workers) || !value.supervised_workers.every((w) => w && isFiniteNumber(w.worker_id) && typeof w.name === "string" && typeof w.status === "string"))) return false;
  if (!value.recent_activity.every((item) => item && typeof item.id === "string" && typeof item.action === "string")) return false;
  if (!value.available_blocks.every((item) => item && isFiniteNumber(item.id) && typeof item.label === "string")) return false;
  if (value.inventory_alerts !== null && value.inventory_alerts !== undefined && !isFiniteNumber(value.inventory_alerts)) return false;
  if (value.inventory_alert_items !== null && value.inventory_alert_items !== undefined && !Array.isArray(value.inventory_alert_items)) return false;
  return true;
}
