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

function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function validateUnitRows(rows, label) {
  if (!Array.isArray(rows) || !rows.every((row) =>
    row && typeof row.unit === "string" && isNumber(row.quantity)
  )) {
    throw new Error(`The inventory report contains invalid ${label} data.`);
  }
}

function validateItemRows(rows) {
  if (!Array.isArray(rows) || !rows.every((row) =>
    row && Number.isInteger(row.item_id) &&
    typeof row.item_name === "string" &&
    typeof row.category === "string" &&
    typeof row.unit === "string" &&
    isNumber(row.quantity_consumed)
  )) {
    throw new Error("The inventory report contains invalid item data.");
  }
}

function validateCategoryRows(rows) {
  if (!Array.isArray(rows) || !rows.every((row) =>
    row && typeof row.category === "string" &&
    typeof row.unit === "string" &&
    isNumber(row.quantity_consumed)
  )) {
    throw new Error("The inventory report contains invalid category data.");
  }
}

function validateTrendRows(rows) {
  if (!Array.isArray(rows) || !rows.every((row) =>
    row && typeof row.period === "string" &&
    ["IN", "OUT"].includes(row.movement_type) &&
    typeof row.unit === "string" &&
    isNumber(row.quantity)
  )) {
    throw new Error("The inventory report contains invalid trend data.");
  }
}

function validateInventoryAnalytics(data) {
  if (
    !data || typeof data !== "object" || Array.isArray(data) ||
    !data.period || typeof data.period.start_date !== "string" ||
    typeof data.period.end_date !== "string" ||
    !data.overview || !Number.isInteger(data.overview.movement_count) ||
    !Number.isInteger(data.overview.stock_in_movement_count) ||
    !Number.isInteger(data.overview.stock_out_movement_count) ||
    !Number.isInteger(data.overview.invalid_quantity_records_count) ||
    typeof data.cost_analytics_available !== "boolean" ||
    typeof data.cost_analytics_note !== "string" ||
    !data.filters || typeof data.filters !== "object"
  ) {
    throw new Error("The inventory report response is missing required fields.");
  }

  validateUnitRows(data.overview.stock_consumed_by_unit, "consumed stock");
  validateUnitRows(data.overview.stock_received_by_unit, "received stock");
  validateItemRows(data.overview.most_consumed_items);
  validateItemRows(data.consumption_by_item);
  validateCategoryRows(data.consumption_by_category);
  if (
    !Array.isArray(data.available_items) ||
    !data.available_items.every((item) => Number.isInteger(item.item_id) && typeof item.item_name === "string") ||
    !Array.isArray(data.available_categories) ||
    !data.available_categories.every((category) => typeof category === "string") ||
    !Array.isArray(data.available_suppliers) ||
    !data.available_suppliers.every((supplier) => Number.isInteger(supplier.supplier_id) && typeof supplier.supplier_name === "string")
  ) {
    throw new Error("The inventory report contains invalid filter options.");
  }
  if (!Array.isArray(data.data_quality_notes) || !data.data_quality_notes.every((note) => typeof note === "string")) {
    throw new Error("The inventory report contains invalid data quality notes.");
  }
  if (!Array.isArray(data.recent_movements) || !data.recent_movements.every((row) =>
    row && Number.isInteger(row.movement_id) && Number.isInteger(row.item_id) &&
    typeof row.item_name === "string" && ["IN", "OUT"].includes(row.movement_type) &&
    isNumber(row.quantity) && typeof row.unit === "string" &&
    typeof row.timestamp === "string" &&
    (row.purpose === null || typeof row.purpose === "string") &&
    (row.recorded_by_name === null || typeof row.recorded_by_name === "string")
  )) {
    throw new Error("The inventory report contains invalid recent movement data.");
  }

  if (!data.trends || typeof data.trends !== "object") {
    throw new Error("The inventory report is missing trend data.");
  }
  ["daily", "weekly", "monthly"].forEach((key) => validateTrendRows(data.trends[key]));
  return data;
}

export async function getInventoryConsumptionAnalytics(filters = {}) {
  const query = buildQuery(filters);
  const response = await authFetch(
    `${API_BASE_URL}/api/analytics/inventory-consumption${query ? `?${query}` : ""}`,
    { headers: { Accept: "application/json" } },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to load inventory consumption analytics.",
    );
  }
  return validateInventoryAnalytics(data);
}


export async function getInventoryItems() {
  const response = await authFetch(`${API_BASE_URL}/api/inventory`, {
    headers: { Accept: "application/json" },
  });
  const data = await response.json().catch(() => []);
  if (!response.ok || !Array.isArray(data)) {
    throw new Error("Unable to load inventory item filter options.");
  }
  return data.filter((item) => Number.isInteger(item.id) && typeof item.name === "string");
}

export async function getInventorySuppliers() {
  const response = await authFetch(`${API_BASE_URL}/api/suppliers`, {
    headers: { Accept: "application/json" },
  });
  const data = await response.json().catch(() => []);
  if (!response.ok || !Array.isArray(data)) {
    throw new Error("Unable to load supplier filter options.");
  }
  return data.filter((supplier) => Number.isInteger(supplier.id) && typeof supplier.name === "string");
}
