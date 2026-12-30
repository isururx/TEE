import { formatNum } from "../common/dashboardFormatters.js";

export default function MonthlyYieldChart({ points }) {
  if (!points || points.length === 0) {
    return (
      <div
        className="text-muted"
        style={{
          fontSize: "var(--fs-xs)",
          padding: "var(--space-6) var(--space-4)",
          textAlign: "center",
          background: "var(--color-bg)",
          borderRadius: "var(--radius-md)",
        }}
      >
        No monthly harvest records found for this date range.
      </div>
    );
  }

  const recentPoints = points.slice(-6);
  const maxVal = Math.max(1, ...recentPoints.map((p) => Number(p.harvested_quantity_kg) || 0));

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${recentPoints.length}, minmax(0, 1fr))`,
        gap: "var(--space-3)",
        alignItems: "end",
        height: 140,
        padding: "var(--space-3) var(--space-2) var(--space-2)",
        background: "var(--color-bg)",
        borderRadius: "var(--radius-md)",
      }}
    >
      {recentPoints.map((point) => {
        const val = Number(point.harvested_quantity_kg) || 0;
        const pct = Math.max(8, Math.round((val / maxVal) * 100));
        return (
          <div
            key={point.period}
            title={`${point.period}: ${formatNum(val.toFixed(1))} kg`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              height: "100%",
              gap: 6,
            }}
          >
            <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--color-text-secondary)" }}>
              {val >= 1000 ? `${(val / 1000).toFixed(1)}t` : `${Math.round(val)}`}
            </span>
            <div
              style={{
                width: "100%",
                maxWidth: 34,
                height: `${pct}%`,
                minHeight: 8,
                borderRadius: "6px 6px 2px 2px",
                background: "linear-gradient(180deg, #2E7D32 0%, #66BB6A 100%)",
                transition: "height 0.25s ease",
              }}
            />
            <span
              style={{
                fontSize: "10px",
                color: "var(--color-text-muted)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "100%",
              }}
            >
              {point.period}
            </span>
          </div>
        );
      })}
    </div>
  );
}
