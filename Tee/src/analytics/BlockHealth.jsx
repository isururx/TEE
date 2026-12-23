import { useEffect, useMemo, useState } from "react";
import { Activity, AlertCircle, AlertTriangle, CheckCircle2, ChevronRight, Clock3, Users } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { getPlantationBlockHealth } from "../services/blockHealthApi.js";
import GlobalDateRange from "./GlobalDateRange.jsx";
import { getInitialGlobalDateRange, getPresetDateRange, saveGlobalDateRange } from "./globalDateRange.js";
import "./blockHealth.css";

const STATUS_META = {
  Healthy: { label: "Healthy", className: "healthy", Icon: CheckCircle2 },
  Moderate: { label: "Moderate", className: "moderate", Icon: AlertTriangle },
  "Disease Alert": { label: "Disease Alert", className: "alert", Icon: AlertCircle },
  Critical: { label: "Critical", className: "critical", Icon: AlertCircle },
  "Insufficient Data": { label: "Insufficient Data", className: "insufficient", Icon: Clock3 },
};

function formatDate(value) {
  if (!value) return "Not recorded";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? "Not recorded"
    : parsed.toLocaleString();
}

function formatArea(value) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META["Insufficient Data"];
  const Icon = meta.Icon;
  return (
    <span className={`block-health-status ${meta.className}`}>
      <Icon size={15} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function BlockCard({ block, selected, onSelect }) {
  const coverage = block.worker_coverage;
  const latest = block.latest_detection;
  return (
    <button
      type="button"
      className={`block-health-card${selected ? " selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <div className="block-health-card-top">
        <strong>Block {block.block_id}</strong>
        <StatusBadge status={block.health_status} />
      </div>
      <div className="block-health-card-meta">
        <span>{formatArea(block.area)} area units</span>
        <span>{block.tea_variety || "Tea variety not recorded"}</span>
      </div>
      <div className="block-health-card-meta">
        <span>Supervisor: {block.supervisor_name || "Unassigned"}</span>
        <span><Users size={14} /> {coverage.active_assigned_workers}/{coverage.total_assigned_workers} active workers</span>
      </div>
      <div className="block-health-card-bottom">
        <span>{block.recent_detection_count} detections in 30 days</span>
        {coverage.low_coverage && <span className="block-health-low">Low worker coverage</span>}
        <ChevronRight size={17} />
      </div>
      {latest && (
        <p className="block-health-latest">
          Latest: {latest.disease_name} · {Math.round(latest.confidence_score * 100)}%
        </p>
      )}
    </button>
  );
}

function DetailPanel({ block, onClose, onNavigate, selectedRange }) {
  if (!block) {
    return (
      <section className="block-health-detail block-health-empty-detail">
        <Activity size={26} />
        <h2>Select a plantation block</h2>
        <p>Choose a block card to view its recent detections, worker coverage, harvest records and activity history.</p>
      </section>
    );
  }

  return (
    <section className="block-health-detail">
      <div className="block-health-detail-heading">
        <div>
          <p className="block-health-eyebrow">Selected plantation block</p>
          <h2>Block {block.block_id}</h2>
        </div>
        <button type="button" className="block-health-text-button" onClick={onClose}>Close</button>
      </div>
      <StatusBadge status={block.health_status} />
      <p className="block-health-reason">{block.health_status_reason}</p>

      <div className="block-health-detail-grid">
        <article><span>Area</span><strong>{formatArea(block.area)} (unit not defined)</strong></article>
        <article><span>Tea variety</span><strong>{block.tea_variety || "Not recorded"}</strong></article>
        <article><span>Assigned supervisor</span><strong>{block.supervisor_name}</strong></article>
        <article><span>Assigned workers</span><strong>{block.worker_coverage.total_assigned_workers}</strong></article>
        <article><span>Active assigned workers</span><strong>{block.worker_coverage.active_assigned_workers}</strong></article>
        <article><span>Recent detections</span><strong>{block.recent_detection_count}</strong></article>
      </div>

      {block.worker_coverage.low_coverage && (
        <div className="block-health-warning">
          This block has fewer than {block.worker_coverage.threshold} assigned workers.
        </div>
      )}

      <div className="block-health-section">
        <h3>Disease detections · {selectedRange.start_date} to {selectedRange.end_date}</h3>
        {block.recent_detections.length ? (
          <div className="block-health-table-wrap">
            <table className="block-health-table">
              <thead><tr><th>Disease</th><th>Date</th><th>Confidence</th><th>Result</th></tr></thead>
              <tbody>
                {block.recent_detections.map((detection) => (
                  <tr key={detection.detection_id}>
                    <td>{detection.disease_name}</td>
                    <td>{formatDate(detection.detected_at)}</td>
                    <td>{Math.round(detection.confidence_score * 100)}%</td>
                    <td>{detection.is_healthy ? "Healthy" : "Non-healthy"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="block-health-muted">No block-linked detections were recorded in the selected date range.</p>}
      </div>

      <div className="block-health-section">
        <h3>Recent harvest records</h3>
        {block.recent_harvests.length ? (
          <ul className="block-health-list">
            {block.recent_harvests.map((record) => (
              <li key={record.record_id}>
                <span>{record.harvest_date}</span>
                <strong>{record.quantity_kg == null ? "Quantity unavailable" : `${formatArea(record.quantity_kg)} kg`}</strong>
                <small>{record.status || "Status not recorded"}</small>
              </li>
            ))}
          </ul>
        ) : <p className="block-health-muted">No harvest records are available.</p>}
      </div>

      <div className="block-health-section">
        <h3>Recent block activities</h3>
        {block.recent_activities.length ? (
          <ul className="block-health-list">
            {block.recent_activities.map((activity) => (
              <li key={activity.activity_id}>
                <span>{activity.title}</span>
                <small>{activity.operator || "Operator not recorded"} · {formatDate(activity.timestamp)}</small>
              </li>
            ))}
          </ul>
        ) : <p className="block-health-muted">No block activity records are available.</p>}
      </div>

      <div className="block-health-actions">
        <button type="button" onClick={() => onNavigate("BlockDetail")}>Open block details</button>
        <button type="button" className="secondary" onClick={() => onNavigate("BlockManagement")}>Block management</button>
      </div>
    </section>
  );
}

export default function BlockHealth({ onNavigate = () => {} }) {
  const [data, setData] = useState(null);
  const [dateRange, setDateRange] = useState(getInitialGlobalDateRange);
  const [appliedRange, setAppliedRange] = useState(getInitialGlobalDateRange);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await getPlantationBlockHealth(appliedRange);
        if (active) {
          setData(result);
          setSelectedBlockId((current) =>
            result.blocks.some((block) => block.block_id === current)
              ? current
              : result.blocks[0]?.block_id ?? null
          );
        }
      } catch (requestError) {
        if (active) {
          setData(null);
          setError(requestError.message || "Unable to load plantation block health.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [reloadKey, appliedRange]);

  useEffect(() => {
    saveGlobalDateRange(appliedRange);
  }, [appliedRange]);

  const filteredBlocks = useMemo(() => {
    const blocks = data?.blocks ?? [];
    return filter === "All" ? blocks : blocks.filter((block) => block.health_status === filter);
  }, [data, filter]);
  const selectedBlock = data?.blocks.find((block) => block.block_id === selectedBlockId) ?? null;
  const statusCounts = useMemo(() => {
    const counts = Object.fromEntries(Object.keys(STATUS_META).map((status) => [status, 0]));
    (data?.blocks ?? []).forEach((block) => { counts[block.health_status] = (counts[block.health_status] || 0) + 1; });
    return counts;
  }, [data]);

  return (
    <div className="block-health-shell">
      <Header />
      <div className="block-health-layout">
        <RoleSidebar activeItem="blockHealth" onNavigate={onNavigate} />
        <main className="block-health-page">
          <header className="block-health-heading">
            <div>
              <h1>Plantation Block Health Overview</h1>
              <p>Health status uses the rolling 30-day window. The selected date range filters historical detection details only.</p>
            </div>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Refresh data</button>
          </header>

          <GlobalDateRange
            value={dateRange}
            onChange={setDateRange}
            onApply={() => setAppliedRange(dateRange)}
            onClear={() => {
              const defaults = getPresetDateRange("last30");
              setDateRange(defaults);
              setAppliedRange(defaults);
            }}
            loading={loading}
          />

          {data && (
            <>
              <div className="block-health-summary">
                <article><span>Total blocks</span><strong>{data.total_blocks}</strong></article>
                <article><span>Unassigned workers</span><strong>{data.total_unassigned_workers == null ? "N/A" : data.total_unassigned_workers}</strong></article>
                <article><span>Low coverage blocks</span><strong>{(data.blocks || []).filter((block) => block.worker_coverage.low_coverage).length}</strong></article>
                <article><span>Detection window</span><strong>{data.lookback_days} days</strong></article>
              </div>

              <div className="block-health-content">
                <section className="block-health-overview">
                  <div className="block-health-toolbar">
                    <div>
                      <h2>Estate blocks</h2>
                      <p>{data.map_type === "non_geographic_block_overview" ? "Block overview · Not a geographic map" : "Estate map"}</p>
                    </div>
                    <label>
                      Health status
                      <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                        <option value="All">All statuses</option>
                        {Object.keys(STATUS_META).map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </label>
                  </div>

                  <div className="block-health-status-summary">
                    {Object.entries(statusCounts).map(([status, count]) => (
                      <button type="button" key={status} onClick={() => setFilter(status)} className={filter === status ? "active" : ""}>
                        <span>{status}</span><strong>{count}</strong>
                      </button>
                    ))}
                  </div>

                  {loading ? <p className="block-health-muted">Loading plantation blocks…</p> : error ? (
                    <div className="block-health-error" role="alert">{error} <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Retry</button></div>
                  ) : filteredBlocks.length ? (
                    <div className="block-health-grid">
                      {filteredBlocks.map((block) => (
                        <BlockCard
                          key={block.block_id}
                          block={block}
                          selected={selectedBlockId === block.block_id}
                          onSelect={() => setSelectedBlockId(block.block_id)}
                        />
                      ))}
                    </div>
                  ) : <p className="block-health-muted">No blocks match the selected health status.</p>}

                  <div className="block-health-note">
                    {data.geographic_map_note}
                  </div>
                </section>

                <DetailPanel
                  block={selectedBlock}
                  onClose={() => setSelectedBlockId(null)}
                  onNavigate={onNavigate}
                  selectedRange={appliedRange}
                />
              </div>

              <section className="block-health-rules">
                <h2>Health status rules</h2>
                <ul>{data.health_status_rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
                <h3>Data notes</h3>
                <ul>{data.data_quality_notes.map((note) => <li key={note}>{note}</li>)}</ul>
              </section>
            </>
          )}

          {loading && !data && <div className="block-health-loading" aria-busy="true">Loading block health overview…</div>}
          {error && !data && <div className="block-health-error" role="alert">{error} <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Retry</button></div>}
        </main>
      </div>
      <Footer />
    </div>
  );
}
