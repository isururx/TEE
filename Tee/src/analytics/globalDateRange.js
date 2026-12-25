const STORAGE_KEY = "tee.module04.analytics.dateRange";

function formatDate(value) {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

export function getPresetDateRange(preset, reference = new Date()) {
  // Use the user's local calendar date so presets match date-input values.
  const today = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate(),
  );
  const start = new Date(today);
  const end = new Date(today);

  switch (preset) {
    case "yesterday":
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;
    case "last7":
      start.setDate(start.getDate() - 6);
      break;
    case "last30":
      start.setDate(start.getDate() - 29);
      break;
    case "thisMonth":
      start.setDate(1);
      break;
    case "previousMonth":
      start.setDate(1);
      start.setMonth(start.getMonth() - 1);
      end.setDate(0);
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
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(year, month - 1, day);
    return parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day;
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
