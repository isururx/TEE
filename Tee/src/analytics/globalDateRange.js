const STORAGE_KEY = "tee.module04.analytics.dateRange";

function formatDate(value) {
  return [
    value.getUTCFullYear(),
    String(value.getUTCMonth() + 1).padStart(2, "0"),
    String(value.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

export function getPresetDateRange(preset, reference = new Date()) {
  const today = new Date(Date.UTC(
    reference.getUTCFullYear(),
    reference.getUTCMonth(),
    reference.getUTCDate(),
  ));
  const start = new Date(today);
  const end = new Date(today);

  switch (preset) {
    case "yesterday":
      start.setUTCDate(start.getUTCDate() - 1);
      end.setUTCDate(end.getUTCDate() - 1);
      break;
    case "last7":
      start.setUTCDate(start.getUTCDate() - 6);
      break;
    case "last30":
      start.setUTCDate(start.getUTCDate() - 29);
      break;
    case "thisMonth":
      start.setUTCDate(1);
      break;
    case "previousMonth":
      start.setUTCDate(1);
      start.setUTCMonth(start.getUTCMonth() - 1);
      end.setUTCDate(0);
      break;
    case "today":
    default:
      break;
  }

  return { start_date: formatDate(start), end_date: formatDate(end) };
}

export function isValidGlobalDateRange(range) {
  if (!range || typeof range.start_date !== "string" || typeof range.end_date !== "string") return false;
  const validDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && formatDate(parsed) === value;
  };
  return validDate(range.start_date) && validDate(range.end_date) && range.start_date <= range.end_date;
}

export function getInitialGlobalDateRange() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    if (isValidGlobalDateRange(saved)) return saved;
  } catch {
    // Storage may be unavailable; use the standard default.
  }
  return getPresetDateRange("last30");
}

export function saveGlobalDateRange(range) {
  if (!isValidGlobalDateRange(range)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(range));
  } catch {
    // Filtering still works for the current page if storage is unavailable.
  }
}

export function identifyDatePreset(range) {
  for (const preset of ["today", "yesterday", "last7", "last30", "thisMonth", "previousMonth"]) {
    const candidate = getPresetDateRange(preset);
    if (candidate.start_date === range?.start_date && candidate.end_date === range?.end_date) return preset;
  }
  return "custom";
}
