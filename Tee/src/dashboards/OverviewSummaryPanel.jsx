import React, { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

function getDateRange(days) {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - (days - 1));
  const format = (value) => {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return \`\${year}-\${month}-\${day}\`;
  };
  return { start_date: format(start), end_date: format(end) };
}

const number = (value) => new Intl.NumberFormat().format(Number(value) || 0);

function MetricCard({ label, value, detail }) {
  return (
    <article className="card" style={{ padding: "var(--space-4)", minWidth: 0 }}>
      <div style={{ color: "var(--color-text-secondary)", fontSize: "var(--fs-xs)", fontWeight: 600, textTransform: "uppercase" }}>{label}</div>
      <div style={{ color: "var(--color-text-primary)", fontSize: "var(--fs-2xl)", fontWeight: 700, margin: "8px 0 4px" }}>{value}</div>
      <div style={{ color: "var(--color-text-secondary)", fontSize: "var(--fs-xs)" }}>{detail}</div>
    </article>
  );
}

export default function OverviewSummaryPanel() {
  const [periodDays, setPeriodDays] = useState("7");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadOverview = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const range = getDateRange(Number(periodDays));
      const query = new URLSearchParams(range);
      const response = await authFetch(\`\${API_BASE_URL}/api/analytics/overview?\${query.toString()}\`, { signal });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.detail || "Unable to load the estate overview.");
      }
      setData(result);
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setData(null);
        setError(requestError.message || "Unable to load the estate overview.");
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [periodDays]);

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview, reloadKey]);

  const cards = [
    { label: "Active workers", value: data ? number(data.total_active_workers) : "—", detail: "Currently active and assigned in scope" },
    { label: "Disease detections", value: data ? number(data.disease_detections_this_period) : "—", detail: \`Recorded events · last \${periodDays} days\` },
    { label: "Inventory alerts", value: data?.inventory_alerts == null ? "N/A" : number(data.inventory_alerts), detail: data?.inventory_alerts == null ? "Not available for this data scope" : "Items at or below minimum stock" },
    { label: "Plantation blocks", value: data ? number(data.total_blocks) : "—", detail: "Blocks in your authorised scope" },
    { label: "Harvested quantity", value: data ? \`\${number(data.total_harvest_kg)} kg\` : "—", detail: \`Recorded harvest · last \${periodDays} days\` },
    { label: "Task completion", value: data ? \`\${data.task_completion.completion_rate}%\` : "—", detail: \`\${number(data?.task_completion.completed)} of \${number(data?.task_completion.total)} recorded tasks\` },
  ];

  return (
    <section aria-label="Estate overview" style={{ marginBottom: "var(--space-6)" }}>
      <div className="flex-between" style={{ flexWrap: "wrap", gap: "var(--space-3)", marginBottom: "var(--space-3)" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 700, color: "var(--color-text-primary)" }}>Estate Overview</h2>
          <p className="text-muted" style={{ margin: "4px 0 0", fontSize: "var(--fs-xs)" }}>
            {data?.role_scope === "supervised_blocks" ? "Your supervised blocks" : data?.role_scope === "selected_block" ? "Selected plantation block" : "Live operational summary"} · All figures use recorded system data.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <label htmlFor="overview-period" className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Period</label>
          <select id="overview-period" value={periodDays} onChange={(event) => setPeriodDays(event.target.value)} style={{ minHeight: 36, border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "4px 10px", background: "var(--color-surface)", color: "var(--color-text-primary)" }}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((value) => value + 1)} disabled={loading}>Refresh</button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: "var(--space-3)" }}>
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((value) => value + 1)} style={{ marginLeft: 12 }}>Retry</button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: "var(--space-3)" }}>
        {cards.map((card) => (
          <MetricCard key={card.label} label={card.label} value={loading ? "…" : card.value} detail={card.detail} />
        ))}
      </div>

      {data && (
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
                    <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{item.actor || "System"}{item.block_id ? \` · Block \${item.block_id}\` : ""}</div>
                    {item.details && <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{item.details}</div>}
                  </div>
                  <time className="text-muted" style={{ fontSize: "var(--fs-xs)", whiteSpace: "nowrap" }}>{item.timestamp ? new Date(item.timestamp).toLocaleString() : "—"}</time>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {data && (
        <p className="text-muted" style={{ fontSize: "var(--fs-xs)", margin: "8px 0 0" }}>
          Estate health summary: {number(data.estate_health_summary.diseased_detections)} diseased and {number(data.estate_health_summary.healthy_detections)} healthy detection records. This is a historical count, not a predictive health score.
        </p>
      )}
    </section>
  );
}
