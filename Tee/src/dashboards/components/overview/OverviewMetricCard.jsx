import { formatOverviewNumber } from "./overviewValidators.js";

export function OverviewMetricCard({ label, value, detail }) {
  return (
    <article className="card" style={{ padding: "var(--space-4)", minWidth: 0 }}>
      <div style={{ color: "var(--color-text-secondary)", fontSize: "var(--fs-xs)", fontWeight: 600, textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ color: "var(--color-text-primary)", fontSize: "var(--fs-2xl)", fontWeight: 700, margin: "8px 0 4px" }}>
        {value}
      </div>
      <div style={{ color: "var(--color-text-secondary)", fontSize: "var(--fs-xs)" }}>
        {detail}
      </div>
    </article>
  );
}

export function OverviewComparisonCard({ title, current, previous, change, suffix = "" }) {
  return (
    <div style={{ padding: "var(--space-3)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", minWidth: 0 }}>
      <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", fontWeight: 600 }}>{title}</div>
      <div style={{ fontSize: "var(--fs-lg)", color: "var(--color-text-primary)", fontWeight: 700, margin: "6px 0" }}>
        {formatOverviewNumber(current)}{suffix}
      </div>
      <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
        Previous: {formatOverviewNumber(previous)}{suffix}
      </div>
      <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", marginTop: 4 }}>
        Change: {change == null ? "No previous-period baseline" : `${change > 0 ? "+" : ""}${change}${suffix === " pp" ? " pp" : "%"}`}
      </div>
    </div>
  );
}
