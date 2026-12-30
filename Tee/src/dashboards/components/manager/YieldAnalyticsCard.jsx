import { TrendingUp } from "lucide-react";
import { formatNum } from "../common/dashboardFormatters.js";
import MonthlyYieldChart from "./MonthlyYieldChart.jsx";

export default function YieldAnalyticsCard({ yieldReport, overview, onNavigate }) {
  const topBlockYields = (yieldReport?.block_yields || []).slice(0, 4);
  const maxBlockYield = Math.max(1, ...topBlockYields.map((b) => Number(b.harvested_quantity_kg) || 0));
  const yieldChange = yieldReport?.previous_period?.change_percent;
  const totalHarvested = Number(yieldReport?.total_harvested_quantity_kg ?? overview?.total_harvest_kg ?? 0).toFixed(1);

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div className="flex-between" style={{ flexWrap: "wrap", gap: 8 }}>
        <h3
          style={{
            fontSize: "var(--fs-md)",
            fontWeight: "var(--fw-semibold)",
            color: "var(--color-text-primary)",
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            margin: 0,
          }}
        >
          <TrendingUp size={18} color="var(--color-primary)" />
          Yield Analytics
        </h3>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate("yieldProductivity")}
          style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
        >
          Full Yield Report →
        </button>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          padding: "10px 14px",
          background: "#F1F9F1",
          border: "1px solid #C8E6C9",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div>
          <div className="text-muted" style={{ fontSize: "11px" }}>Total Harvested (Period)</div>
          <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "#111827" }}>
            {formatNum(totalHarvested)} kg
          </div>
        </div>
        {yieldChange !== null && yieldChange !== undefined && (
          <span className={yieldChange >= 0 ? "badge-success" : "badge-warning"} style={{ fontSize: "11px" }}>
            {yieldChange >= 0 ? `+${yieldChange}%` : `${yieldChange}%`} vs prev period
          </span>
        )}
      </div>

      <div>
        <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
          Monthly Production Trend
        </div>
        <MonthlyYieldChart points={yieldReport?.monthly_trend || []} />
      </div>

      <div>
        <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
          Block-wise Yield Comparison
        </div>
        {topBlockYields.length === 0 ? (
          <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
            No block harvest quantities recorded for this date range.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {topBlockYields.map((row) => {
              const pct = Math.round(((Number(row.harvested_quantity_kg) || 0) / maxBlockYield) * 100);
              return (
                <div key={row.block_id}>
                  <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 3 }}>
                    <span style={{ fontWeight: 600 }}>Block {row.block_id}</span>
                    <span className="text-muted">
                      {formatNum(Number(row.harvested_quantity_kg).toFixed(1))} kg
                      {row.yield_per_hectare != null ? ` (${formatNum(Number(row.yield_per_hectare).toFixed(0))} kg/ha)` : ""}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
