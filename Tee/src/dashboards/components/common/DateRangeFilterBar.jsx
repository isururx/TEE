import { RefreshCw } from "lucide-react";
import {
  getPresetDateRange,
  identifyDatePreset,
  isValidGlobalDateRange,
} from "../../../analytics/globalDateRange.js";

const controlStyle = {
  height: 32,
  padding: "0 8px",
  fontSize: "12px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--color-border)",
  background: "var(--color-bg)",
  color: "var(--color-text-primary)",
};

export default function DateRangeFilterBar({
  value,
  onChange,
  onApply,
  onReset,
  onRefresh,
  isRefreshing = false,
}) {
  const valid = isValidGlobalDateRange(value);

  return (
    <section
      className="card"
      style={{
        padding: "8px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "8px",
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !isRefreshing) onApply();
        }}
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
          flex: "1 1 auto",
          minWidth: 0,
        }}
      >
        <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-text-secondary)", marginRight: 2 }}>
          Period:
        </span>
        <select
          aria-label="Date range preset"
          value={identifyDatePreset(value)}
          onChange={(e) => {
            if (e.target.value !== "custom") {
              onChange(getPresetDateRange(e.target.value));
            }
          }}
          style={controlStyle}
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="last7">Last 7 days</option>
          <option value="last30">Last 30 days</option>
          <option value="thisMonth">This month</option>
          <option value="previousMonth">Previous month</option>
          <option value="custom">Custom</option>
        </select>
        <input
          aria-label="Start date"
          type="date"
          value={value?.start_date || ""}
          max={value?.end_date || undefined}
          onChange={(e) => onChange((prev) => ({ ...prev, start_date: e.target.value }))}
          style={controlStyle}
          required
        />
        <span className="text-muted" style={{ fontSize: "12px" }}>to</span>
        <input
          aria-label="End date"
          type="date"
          value={value?.end_date || ""}
          min={value?.start_date || undefined}
          onChange={(e) => onChange((prev) => ({ ...prev, end_date: e.target.value }))}
          style={controlStyle}
          required
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={!valid || isRefreshing}
          style={{ height: 32, padding: "0 12px", fontSize: "12px" }}
        >
          Apply
        </button>
        <button
          type="button"
          className="btn-outline"
          disabled={isRefreshing}
          onClick={onReset}
          style={{ height: 32, padding: "0 10px", fontSize: "12px" }}
        >
          Reset
        </button>
      </form>

      <button
        type="button"
        className="btn-ghost"
        onClick={onRefresh}
        disabled={isRefreshing}
        style={{ height: 32, padding: "0 10px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 5 }}
      >
        <RefreshCw size={13} />
        <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
      </button>
    </section>
  );
}
