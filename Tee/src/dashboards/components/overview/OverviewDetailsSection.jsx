import { formatOverviewNumber } from "./overviewValidators.js";
import { OverviewComparisonCard } from "./OverviewMetricCard.jsx";

export default function OverviewDetailsSection({ data, periodLength }) {
  const comparison = data?.period_comparison;
  const isSupervisorScope =
    data.role_scope === "supervised_blocks" || data.role_scope === "selected_supervised_block";

  return (
    <>
      {isSupervisorScope && (
        <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
          <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>
            Workers in Your Supervised Blocks
          </h3>
          {!data.supervised_workers?.length ? (
            <p className="text-muted" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>
              No worker records are currently assigned to your supervised blocks.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {data.supervised_workers.map((worker) => (
                <div key={worker.worker_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-2) var(--space-3)", background: "var(--color-bg)", borderRadius: "var(--radius-md)" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>{worker.name}</div>
                    <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Worker #{worker.worker_id} · Block {worker.block_id ?? "Unassigned"}</div>
                  </div>
                  <span className="text-muted" style={{ fontSize: "var(--fs-xs)", textTransform: "capitalize" }}>{worker.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
        <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>Task Completion Overview</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "var(--space-3)" }}>
          {[
            ["Completed", data.task_completion.completed],
            ["Pending", data.task_completion.pending],
            ["In progress", data.task_completion.in_progress],
            ["Other statuses", data.task_completion.other],
          ].map(([label, value]) => (
            <div key={label} style={{ padding: "var(--space-3)", background: "var(--color-bg)", borderRadius: "var(--radius-md)" }}>
              <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{label}</div>
              <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "var(--color-text-primary)" }}>{formatOverviewNumber(value)}</div>
            </div>
          ))}
        </div>
      </div>

      {comparison && (
        <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
          <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>Period Comparison</h3>
          <p className="text-muted" style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-xs)" }}>
            Current {periodLength}-day period compared with the immediately preceding {periodLength}-day period.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--space-3)" }}>
            <OverviewComparisonCard title="Disease detections" current={comparison.disease_detections.current} previous={comparison.disease_detections.previous} change={comparison.disease_detections.change_percent} />
            <OverviewComparisonCard title="Harvested quantity" current={comparison.harvested_kg.current} previous={comparison.harvested_kg.previous} change={comparison.harvested_kg.change_percent} suffix=" kg" />
            {comparison.task_completion_rate && (
              <OverviewComparisonCard title="Task completion rate" current={comparison.task_completion_rate.current} previous={comparison.task_completion_rate.previous} change={comparison.task_completion_rate.change_percentage_points} suffix=" pp" />
            )}
          </div>
        </div>
      )}

      <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
        <div className="flex-between" style={{ gap: "var(--space-3)", marginBottom: "var(--space-3)" }}>
          <h3 style={{ margin: 0, fontSize: "var(--fs-md)", fontWeight: 600 }}>Recent Activity</h3>
          <span className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{data.period.start_date} – {data.period.end_date}</span>
        </div>
        {data.recent_activity.length === 0 ? (
          <p className="text-muted" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>No activity was recorded for this period.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {data.recent_activity.slice(0, 5).map((item) => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-3)", padding: "var(--space-2) 0", borderBottom: "1px solid var(--color-border)" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600 }}>{item.action}</div>
                  <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{item.actor || "System"}{item.block_id ? ` · Block ${item.block_id}` : ""}</div>
                  {item.details && <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{item.details}</div>}
                </div>
                <time className="text-muted" style={{ fontSize: "var(--fs-xs)", whiteSpace: "nowrap" }}>{item.timestamp ? new Date(item.timestamp).toLocaleString() : "—"}</time>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-muted" style={{ fontSize: "var(--fs-xs)", margin: "8px 0 0" }}>
        Recorded detection summary: {formatOverviewNumber(data.estate_health_summary.diseased_detections)} disease and {formatOverviewNumber(data.estate_health_summary.healthy_detections)} healthy detection records during the selected period. This is a historical count, not a live or predictive estate health score.
      </p>
    </>
  );
}
