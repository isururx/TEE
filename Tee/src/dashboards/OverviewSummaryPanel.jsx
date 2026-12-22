import React, { useCallback, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

function formatUtcDate(value) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateRange(days) {
  const end = new Date();
  const utcEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  const start = new Date(utcEnd);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return { start_date: formatUtcDate(start), end_date: formatUtcDate(utcEnd) };
}

function getCurrentWeekRange() {
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  const daysSinceMonday = (start.getUTCDay() + 6) % 7;
  start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  return { start_date: formatUtcDate(start), end_date: formatUtcDate(end) };
}

const number = (value) => new Intl.NumberFormat().format(Number(value) || 0);

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isOverviewResponse(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (!value.period || typeof value.period.start_date !== "string" || typeof value.period.end_date !== "string") return false;
  if (typeof value.role_scope !== "string") return false;
  const numericFields = ["total_active_workers", "disease_detections_this_period", "total_blocks", "total_harvest_kg"];
  if (!numericFields.every((key) => isFiniteNumber(value[key]))) return false;
  if (!value.task_completion || !["total", "completed", "pending", "in_progress", "other", "completion_rate"].every((key) => isFiniteNumber(value.task_completion[key]))) return false;
  if (!value.estate_health_summary || !["detection_events", "diseased_detections", "healthy_detections"].every((key) => isFiniteNumber(value.estate_health_summary[key]))) return false;
  if (!Array.isArray(value.recent_activity) || !Array.isArray(value.available_blocks)) return false;
  if (value.supervised_workers !== undefined && (!Array.isArray(value.supervised_workers) || !value.supervised_workers.every((worker) => worker && isFiniteNumber(worker.worker_id) && typeof worker.name === "string" && typeof worker.status === "string"))) return false;
  if (!value.recent_activity.every((item) => item && typeof item.id === "string" && typeof item.action === "string")) return false;
  if (!value.available_blocks.every((item) => item && isFiniteNumber(item.id) && typeof item.label === "string")) return false;
  if (value.inventory_alerts !== null && value.inventory_alerts !== undefined && !isFiniteNumber(value.inventory_alerts)) return false;
  if (value.inventory_alert_items !== null && value.inventory_alert_items !== undefined && !Array.isArray(value.inventory_alert_items)) return false;
  return true;
}

function MetricCard({ label, value, detail }) {
  return (
    <article className="card" style={{ padding: "var(--space-4)", minWidth: 0 }}>
      <div style={{ color: "var(--color-text-secondary)", fontSize: "var(--fs-xs)", fontWeight: 600, textTransform: "uppercase" }}>{label}</div>
      <div style={{ color: "var(--color-text-primary)", fontSize: "var(--fs-2xl)", fontWeight: 700, margin: "8px 0 4px" }}>{value}</div>
      <div style={{ color: "var(--color-text-secondary)", fontSize: "var(--fs-xs)" }}>{detail}</div>
    </article>
  );
}

function ComparisonCard({ title, current, previous, change, suffix = "" }) {
  return (
    <div style={{ padding: "var(--space-3)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", minWidth: 0 }}>
      <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", fontWeight: 600 }}>{title}</div>
      <div style={{ fontSize: "var(--fs-lg)", color: "var(--color-text-primary)", fontWeight: 700, margin: "6px 0" }}>{number(current)}{suffix}</div>
      <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Previous: {number(previous)}{suffix}</div>
      <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", marginTop: 4 }}>Change: {change == null ? "No previous-period baseline" : `${change > 0 ? "+" : ""}${change}${suffix === " pp" ? " pp" : "%"}`}</div>
    </div>
  );
}

export default function OverviewSummaryPanel({ onNavigate = () => {} }) {
  const [periodDays, setPeriodDays] = useState("week");
  const [customStartDate, setCustomStartDate] = useState(() => getCurrentWeekRange().start_date);
  const [customEndDate, setCustomEndDate] = useState(() => getCurrentWeekRange().end_date);
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const dateRange = useMemo(() => periodDays === "custom" ? { start_date: customStartDate, end_date: customEndDate } : periodDays === "week" ? getCurrentWeekRange() : getDateRange(Number(periodDays)), [periodDays, customStartDate, customEndDate]);
  const periodLength = useMemo(() => {
    const start = new Date(dateRange.start_date + "T00:00:00Z");
    const end = new Date(dateRange.end_date + "T00:00:00Z");
    return Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start ? 0 : Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
  }, [dateRange]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadOverview = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      if (!dateRange.start_date || !dateRange.end_date || dateRange.start_date > dateRange.end_date) throw new Error("Please select a valid date range. The start date must be on or before the end date.");
      const query = new URLSearchParams(dateRange);
      if (selectedBlockId) query.set("block_id", selectedBlockId);
      const response = await authFetch(`${API_BASE_URL}/api/analytics/overview?${query.toString()}`, { signal });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || "Unable to load the estate overview.");
      if (!isOverviewResponse(result)) throw new Error("The overview API returned data in an unexpected format. Please try again later.");
      setData(result);
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setData(null);
        setError(requestError.message || "Unable to load the estate overview.");
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [dateRange, selectedBlockId]);

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview, reloadKey]);

  const alerts = useMemo(() => {
    if (!data) return [];
    const items = [];
    if (data.inventory_alerts > 0) {
      items.push({ key: "inventory", title: `${number(data.inventory_alerts)} inventory item(s) are at or below minimum stock.`, detail: "Review the inventory module and arrange replenishment where required." });
    }
    if (data.estate_health_summary?.diseased_detections > 0) {
      items.push({ key: "disease", title: `${number(data.estate_health_summary.diseased_detections)} disease detection record(s) were recorded in this period.`, detail: "Review the disease analytics and affected blocks." });
    }
    if (data.task_completion?.pending > 0) {
      items.push({ key: "tasks", title: `${number(data.task_completion.pending)} task(s) are pending.`, detail: "Review task assignments and progress." });
    }
    return items;
  }, [data]);

  const comparison = data?.period_comparison;
  const cards = [
    { label: "Active workers", value: number(data?.total_active_workers), detail: "Active workers assigned within your authorised scope" },
    { label: "Disease detections", value: number(data?.disease_detections_this_period), detail: periodDays === "week" ? "Recorded events · current calendar week" : `Recorded events · ${periodLength} day(s)` },
    { label: "Inventory alerts", value: data?.inventory_alerts == null ? "N/A" : number(data.inventory_alerts), detail: data?.inventory_alerts == null ? "Not available for this data scope" : "Items at or below minimum stock" },
    { label: "Plantation blocks", value: number(data?.total_blocks), detail: "Blocks in your authorised scope" },
    { label: "Harvested quantity", value: `${number(data?.total_harvest_kg)} kg`, detail: `Recorded harvest · ${periodLength} day(s)` },
    { label: "Task completion", value: `${Number(data?.task_completion?.completion_rate || 0).toFixed(1)}%`, detail: `${number(data?.task_completion?.completed)} of ${number(data?.task_completion?.total)} recorded tasks completed` },
  ];

  return (
    <section aria-label="Estate overview" aria-busy={loading} style={{ marginBottom: "var(--space-6)" }}>
      <div className="flex-between" style={{ flexWrap: "wrap", gap: "var(--space-3)", marginBottom: "var(--space-3)" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 700, color: "var(--color-text-primary)" }}>Estate Overview</h2>
          <p className="text-muted" style={{ margin: "4px 0 0", fontSize: "var(--fs-xs)" }}>
            {data?.role_scope === "supervised_blocks" ? "Your supervised blocks" : data?.role_scope === "selected_supervised_block" ? "Selected supervised block" : data?.role_scope === "selected_block" ? "Selected plantation block" : "Live operational summary"} · All figures use recorded system data.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          {data?.available_blocks?.length > 0 && (
            <>
              <label htmlFor="overview-block" className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Block</label>
              <select id="overview-block" value={selectedBlockId} onChange={(event) => setSelectedBlockId(event.target.value)} style={{ minHeight: 36, border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "4px 10px", background: "var(--color-surface)", color: "var(--color-text-primary)" }}>
                <option value="">All authorised blocks</option>
                {data.available_blocks.map((block) => (
                  <option key={block.id} value={String(block.id)}>{block.label}</option>
                ))}
              </select>
            </>
          )}
          <label htmlFor="overview-period" className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Period</label>
          <select id="overview-period" value={periodDays} onChange={(event) => setPeriodDays(event.target.value)} style={{ minHeight: 36, border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "4px 10px", background: "var(--color-surface)", color: "var(--color-text-primary)" }}>
            <option value="week">This week</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="custom">Custom range</option>
          </select>
          {periodDays === "custom" && (
            <>
              <label htmlFor="overview-start-date" className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>From</label>
              <input id="overview-start-date" type="date" value={customStartDate} max={customEndDate || undefined} onChange={(event) => setCustomStartDate(event.target.value)} style={{ minHeight: 36, border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "4px 8px", background: "var(--color-surface)", color: "var(--color-text-primary)" }} />
              <label htmlFor="overview-end-date" className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>To</label>
              <input id="overview-end-date" type="date" value={customEndDate} min={customStartDate || undefined} onChange={(event) => setCustomEndDate(event.target.value)} style={{ minHeight: 36, border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "4px 8px", background: "var(--color-surface)", color: "var(--color-text-primary)" }} />
            </>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("analytics")}>Detailed Analytics</button>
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
          <MetricCard key={card.label} label={card.label} value={loading ? "…" : error ? "—" : card.value} detail={card.detail} />
        ))}
      </div>

      {data && !loading && (
        <>
          {(data.role_scope === "supervised_blocks" || data.role_scope === "selected_supervised_block") && (
            <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
              <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>Workers in Your Supervised Blocks</h3>
              {!data.supervised_workers?.length ? (
                <p className="text-muted" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>No worker records are currently assigned to your supervised blocks.</p>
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
            <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>Estate Alerts & Items to Review</h3>
            {alerts.length === 0 ? (
              <p className="text-muted" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>No alert conditions were identified from the available overview data for this period.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                {alerts.map((item) => (
                  <div key={item.key} style={{ padding: "var(--space-3)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }}>
                    <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>{item.title}</div>
                    <div className="text-muted" style={{ fontSize: "var(--fs-xs)", marginTop: 4 }}>{item.detail}</div>
                  </div>
                ))}
              </div>
            )}
            {data.inventory_alert_items?.length > 0 && (
              <div style={{ marginTop: "var(--space-3)" }}>
                <div className="text-muted" style={{ fontSize: "var(--fs-xs)", marginBottom: "var(--space-2)" }}>
                  Stock items requiring attention · {number(data.inventory_out_of_stock_count)} out of stock · {number(data.inventory_low_stock_count)} low stock
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {data.inventory_alert_items.map((item) => (
                    <div key={item.item_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-2) var(--space-3)", background: "var(--color-bg)", borderRadius: "var(--radius-md)" }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>{item.name}</div>
                        <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Minimum: {number(item.minimum_threshold)} {item.unit}</div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontSize: "var(--fs-sm)", fontWeight: 700, color: item.severity === "critical" ? "var(--color-danger)" : "var(--color-warning, #B7791F)" }}>{number(item.quantity)} {item.unit}</div>
                        <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{item.severity === "critical" ? "Out of stock" : "Low stock"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {data.inventory_alerts == null && (
              <p className="text-muted" style={{ margin: "var(--space-2) 0 0", fontSize: "var(--fs-xs)" }}>
                Inventory alert details are unavailable for this role or selected block because stock records are not linked to individual blocks.
              </p>
            )}
          </div>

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
                  <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "var(--color-text-primary)" }}>{number(value)}</div>
                </div>
              ))}
            </div>
          </div>

          {comparison && (
            <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
              <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>Period Comparison</h3>
              <p className="text-muted" style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-xs)" }}>Current {periodLength}-day period compared with the immediately preceding {periodLength}-day period.</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--space-3)" }}>
                <ComparisonCard title="Disease detections" current={comparison.disease_detections.current} previous={comparison.disease_detections.previous} change={comparison.disease_detections.change_percent} />
                <ComparisonCard title="Harvested quantity" current={comparison.harvested_kg.current} previous={comparison.harvested_kg.previous} change={comparison.harvested_kg.change_percent} suffix=" kg" />
                {comparison.task_completion_rate && (
                  <ComparisonCard title="Task completion rate" current={comparison.task_completion_rate.current} previous={comparison.task_completion_rate.previous} change={comparison.task_completion_rate.change_percentage_points} suffix=" pp" />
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
            Recorded detection summary: {number(data.estate_health_summary.diseased_detections)} disease and {number(data.estate_health_summary.healthy_detections)} healthy detection records during the selected period. This is a historical count, not a live or predictive estate health score.
          </p>
        </>
      )}
    </section>
  );
}
