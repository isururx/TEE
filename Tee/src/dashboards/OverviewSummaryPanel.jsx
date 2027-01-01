import { useCallback, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import GlobalDateRange from "../analytics/GlobalDateRange.jsx";
import { getInitialGlobalDateRange, getPresetDateRange, saveGlobalDateRange } from "../analytics/globalDateRange.js";
import { formatOverviewNumber, isOverviewResponse } from "./components/overview/overviewValidators.js";
import { OverviewMetricCard } from "./components/overview/OverviewMetricCard.jsx";
import OverviewAlertsSection from "./components/overview/OverviewAlertsSection.jsx";
import OverviewDetailsSection from "./components/overview/OverviewDetailsSection.jsx";

export default function OverviewSummaryPanel({ onNavigate = () => {} }) {
  const [dateRange, setDateRange] = useState(getInitialGlobalDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(getInitialGlobalDateRange);
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    saveGlobalDateRange(appliedDateRange);
  }, [appliedDateRange]);

  const periodLength = useMemo(() => {
    const start = new Date(appliedDateRange.start_date + "T00:00:00Z");
    const end = new Date(appliedDateRange.end_date + "T00:00:00Z");
    return Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start
      ? 0
      : Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
  }, [appliedDateRange]);

  const loadOverview = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      if (!appliedDateRange.start_date || !appliedDateRange.end_date || appliedDateRange.start_date > appliedDateRange.end_date) {
        throw new Error("Please select a valid date range. The start date must be on or before the end date.");
      }
      const query = new URLSearchParams(appliedDateRange);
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
  }, [appliedDateRange, selectedBlockId]);

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview, reloadKey]);

  const alerts = useMemo(() => {
    if (!data) return [];
    const items = [];
    if (data.inventory_alerts > 0) items.push({ key: "inventory", title: `${formatOverviewNumber(data.inventory_alerts)} inventory item(s) are at or below minimum stock.`, detail: "Review the inventory module and arrange replenishment where required." });
    if (data.estate_health_summary?.diseased_detections > 0) items.push({ key: "disease", title: `${formatOverviewNumber(data.estate_health_summary.diseased_detections)} disease detection record(s) were recorded in this period.`, detail: "Review the disease analytics and affected blocks." });
    if (data.task_completion?.pending > 0) items.push({ key: "tasks", title: `${formatOverviewNumber(data.task_completion.pending)} task(s) are pending.`, detail: "Review task assignments and progress." });
    return items;
  }, [data]);

  const cards = [
    { label: "Active workers", value: formatOverviewNumber(data?.total_active_workers), detail: "Active workers assigned within your authorised scope" },
    { label: "Disease detections", value: formatOverviewNumber(data?.disease_detections_this_period), detail: `Recorded events · ${periodLength} day(s)` },
    { label: "Inventory alerts", value: data?.inventory_alerts == null ? "N/A" : formatOverviewNumber(data.inventory_alerts), detail: data?.inventory_alerts == null ? "Not available for this data scope" : "Items at or below minimum stock" },
    { label: "Plantation blocks", value: formatOverviewNumber(data?.total_blocks), detail: "Blocks in your authorised scope" },
    { label: "Harvested quantity", value: `${formatOverviewNumber(data?.total_harvest_kg)} kg`, detail: `Recorded harvest · ${periodLength} day(s)` },
    { label: "Task completion", value: `${Number(data?.task_completion?.completion_rate || 0).toFixed(1)}%`, detail: `${formatOverviewNumber(data?.task_completion?.completed)} of ${formatOverviewNumber(data?.task_completion?.total)} recorded tasks completed` },
  ];

  const scopeLabel =
    data?.role_scope === "supervised_blocks"
      ? "Your supervised blocks"
      : data?.role_scope === "selected_supervised_block"
        ? "Selected supervised block"
        : data?.role_scope === "selected_block"
          ? "Selected plantation block"
          : "Live operational summary";

  return (
    <section aria-label="Estate overview" aria-busy={loading} style={{ marginBottom: "var(--space-6)" }}>
      <div className="flex-between" style={{ flexWrap: "wrap", gap: "var(--space-3)", marginBottom: "var(--space-3)" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 700, color: "var(--color-text-primary)" }}>Estate Overview</h2>
          <p className="text-muted" style={{ margin: "4px 0 0", fontSize: "var(--fs-xs)" }}>{scopeLabel} · All figures use recorded system data.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          {data?.available_blocks?.length > 0 && (
            <>
              <label htmlFor="overview-block" className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Block</label>
              <select id="overview-block" value={selectedBlockId} onChange={(e) => setSelectedBlockId(e.target.value)} style={{ minHeight: 36, border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "4px 10px", background: "var(--color-surface)", color: "var(--color-text-primary)" }}>
                <option value="">All authorised blocks</option>
                {data.available_blocks.map((block) => <option key={block.id} value={String(block.id)}>{block.label}</option>)}
              </select>
            </>
          )}
          <GlobalDateRange value={dateRange} onChange={setDateRange} onApply={() => setAppliedDateRange(dateRange)} onClear={() => { const defaults = getPresetDateRange("last30"); setDateRange(defaults); setAppliedDateRange(defaults); }} loading={loading} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("analytics")}>Detailed Analytics</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((v) => v + 1)} disabled={loading}>Refresh</button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: "var(--space-3)" }}>
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((v) => v + 1)} style={{ marginLeft: 12 }}>Retry</button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: "var(--space-3)" }}>
        {cards.map((card) => (
          <OverviewMetricCard key={card.label} label={card.label} value={loading ? "…" : error ? "—" : card.value} detail={card.detail} />
        ))}
      </div>

      {data && !loading && (
        <>
          <OverviewAlertsSection data={data} alerts={alerts} />
          <OverviewDetailsSection data={data} periodLength={periodLength} />
        </>
      )}
    </section>
  );
}
