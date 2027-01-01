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

function validateYieldReport(data) {
  const isFiniteNumber = (value) => typeof value === "number" && Number.isFinite(value);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("The yield report response is invalid.");
  }
  if (
    !data.period ||
    typeof data.period.start_date !== "string" ||
    typeof data.period.end_date !== "string" ||
    !isFiniteNumber(data.total_harvested_quantity_kg) ||
    !Number.isInteger(data.invalid_quantity_records_count) ||
    !data.previous_period ||
    !isFiniteNumber(data.previous_period.current_quantity_kg) ||
    !isFiniteNumber(data.previous_period.previous_quantity_kg) ||
    !(
      data.previous_period.change_percent === null ||
      isFiniteNumber(data.previous_period.change_percent)
    ) ||
    !Array.isArray(data.block_yields) ||
    !Array.isArray(data.available_blocks) ||
    !Array.isArray(data.daily_trend) ||
    !Array.isArray(data.weekly_trend) ||
    !Array.isArray(data.monthly_trend) ||
    typeof data.worker_productivity_available !== "boolean" ||
    typeof data.worker_productivity_note !== "string" ||
    !data.filters || typeof data.filters !== "object" || Array.isArray(data.filters) ||
    !data.available_blocks.every(Number.isInteger)
  ) {
    throw new Error("The yield report response is missing required fields.");
  }

  const validBlockRows = data.block_yields.every((row) =>
    Number.isInteger(row.block_id) &&
    isFiniteNumber(row.harvested_quantity_kg) &&
    (row.block_area === null || row.block_area === undefined || isFiniteNumber(row.block_area)) &&
    (row.area_unit === null || row.area_unit === undefined || typeof row.area_unit === "string") &&
    (row.yield_per_hectare === null || row.yield_per_hectare === undefined || isFiniteNumber(row.yield_per_hectare))
  );
  const validInsights = ["highest_producing_block", "lowest_producing_block"].every((key) =>
    data[key] === null || (
      data[key] && Number.isInteger(data[key].block_id) &&
      isFiniteNumber(data[key].harvested_quantity_kg)
    )
  );
  const validTrendRows = ["daily_trend", "weekly_trend", "monthly_trend"].every((key) =>
    data[key].every((row) =>
      typeof row.period === "string" && isFiniteNumber(row.harvested_quantity_kg)
    )
  );
  if (!validBlockRows || !validTrendRows || !validInsights) {
    throw new Error("The yield report contains invalid chart data.");
  }
  return data;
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
  return validateYieldReport(data);
}
