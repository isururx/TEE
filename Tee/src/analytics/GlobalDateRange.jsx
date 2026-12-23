import { useEffect, useMemo, useState } from "react";
import {
  getPresetDateRange,
  identifyDatePreset,
  isValidGlobalDateRange,
} from "./globalDateRange.js";
import "./globalDateRange.css";

const PRESETS = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["last7", "Last 7 days"],
  ["last30", "Last 30 days"],
  ["thisMonth", "This month"],
  ["previousMonth", "Previous month"],
  ["custom", "Custom date range"],
];

export default function GlobalDateRange({
  value,
  onChange,
  onApply,
  onClear,
  loading = false,
  clearLabel = "Clear filters",
}) {
  const selectedPreset = useMemo(() => identifyDatePreset(value), [value]);
  const [preset, setPreset] = useState(selectedPreset);
  const valid = isValidGlobalDateRange(value);

  useEffect(() => {
    setPreset(selectedPreset);
  }, [selectedPreset]);

  function changePreset(next) {
    setPreset(next);
    if (next !== "custom") onChange(getPresetDateRange(next));
  }

  function changeDate(key, nextValue) {
    setPreset("custom");
    onChange({ ...value, [key]: nextValue });
  }

  function submit(event) {
    event.preventDefault();
    if (valid && !loading) onApply();
  }

  return (
    <form className="global-date-range" onSubmit={submit}>
      <label>
        Date range
        <select value={preset} onChange={(event) => changePreset(event.target.value)}>
          {PRESETS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label>
        Start date
        <input
          type="date"
          value={value?.start_date || ""}
          max={value?.end_date || undefined}
          onChange={(event) => changeDate("start_date", event.target.value)}
          required
        />
      </label>
      <label>
        End date
        <input
          type="date"
          value={value?.end_date || ""}
          min={value?.start_date || undefined}
          onChange={(event) => changeDate("end_date", event.target.value)}
          required
        />
      </label>
      <div className="global-date-range-actions">
        <button type="submit" disabled={!valid || loading}>
          {loading ? "Refreshing…" : "Apply"}
        </button>
        <button type="button" className="secondary" onClick={onClear} disabled={loading}>
          {clearLabel}
        </button>
      </div>
      {!valid && (
        <p className="global-date-range-error" role="alert">
          Select valid dates and ensure the start date is on or before the end date.
        </p>
      )}
    </form>
  );
}
