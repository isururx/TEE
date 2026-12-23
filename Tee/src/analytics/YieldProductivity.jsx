import { useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { getYieldProductivityReport } from "../services/yieldAnalyticsApi.js";
import "./yieldProductivity.css";

function toInputDate(value) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultRange() {
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 29);
  return { startDate: toInputDate(start), endDate: toInputDate(end) };
}

const number = (value) => new Intl.NumberFormat().format(Number(value) || 0);
const quantity = (value) => `${number(Number(value || 0).toFixed(2))} kg`;

function Metric({ label, value, hint }) {
  return (
    <article className="yield-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </article>
  );
}

function TrendChart({ title, points }) {
  const width = 600;
  const height = 190;
  const padding = { top: 16, right: 18, bottom: 34, left: 54 };
  const values = points.map((point) => Number(point.harvested_quantity_kg) || 0);
  const maximum = Math.max(1, ...values);
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const coordinates = points.map((point, index) => ({
    x: padding.left + (points.length < 2 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth),
    y: padding.top + plotHeight - ((Number(point.harvested_quantity_kg) || 0) / maximum) * plotHeight,
    label: point.period,
    value: Number(point.harvested_quantity_kg) || 0,
  }));
  const linePoints = coordinates.map((point) => `${point.x},${point.y}`).join(" ");
  const labelIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];

  return (
    <section className="yield-panel">
      <h2>{title}</h2>
      {!points.length ? (
        <p className="yield-muted">No harvest records are available for this period.</p>
      ) : (
        <>
          <div className="yield-line-chart">
            <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title} line chart`}>
              {[0, 0.5, 1].map((fraction) => {
                const y = padding.top + plotHeight * fraction;
                return (
                  <g key={fraction}>
                    <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} className="yield-chart-gridline" />
                    <text x={padding.left - 8} y={y + 4} textAnchor="end" className="yield-chart-axis-label">
                      {number(maximum * (1 - fraction))}
                    </text>
                  </g>
                );
              })}
              {points.length > 1 && <polyline points={linePoints} className="yield-chart-line" />}
              {coordinates.map((point) => (
                <circle key={point.label} cx={point.x} cy={point.y} r="3.5" className="yield-chart-point">
                  <title>{`${point.label}: ${quantity(point.value)}`}</title>
                </circle>
              ))}
              {labelIndexes.map((index) => {
                const point = coordinates[index];
                return (
                  <text key={point.label} x={point.x} y={height - 8} textAnchor="middle" className="yield-chart-axis-label">
                    {point.label}
                  </text>
                );
              })}
            </svg>
          </div>
          <p className="yield-muted">Each point represents recorded harvest for that period.</p>
        </>
      )}
    </section>
  );
}

export default function YieldProductivity({ onNavigate = () => {} }) {
  const [draftFilters, setDraftFilters] = useState(defaultRange);
  const [appliedFilters, setAppliedFilters] = useState(defaultRange);
  const [blockId, setBlockId] = useState("");
  const [harvestPeriod, setHarvestPeriod] = useState("daily");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        if (!appliedFilters.startDate || !appliedFilters.endDate || appliedFilters.startDate > appliedFilters.endDate) {
          throw new Error("Start date must be on or before end date.");
        }
        const result = await getYieldProductivityReport({
          start_date: appliedFilters.startDate,
          end_date: appliedFilters.endDate,
          ...(appliedFilters.blockId ? { block_id: appliedFilters.blockId } : {}),
        });
        if (active) setData(result);
      } catch (requestError) {
        if (active) {
          setData(null);
          setError(requestError.message || "Unable to load yield reports.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [appliedFilters, reloadKey]);

  const blocks = data?.block_yields ?? [];
  const maxYield = useMemo(
    () => Math.max(1, ...blocks.map((block) => block.harvested_quantity_kg)),
    [blocks],
  );
  const change = data?.previous_period?.change_percent;

  return (
    <div className="yield-page-shell">
      <Header />
      <div className="yield-page-layout">
        <RoleSidebar activeItem="yieldProductivity" onNavigate={onNavigate} />
        <main className="yield-page">
          <header className="yield-heading">
            <h1>Yield &amp; Productivity Reports</h1>
            <p>Review recorded tea harvest quantities and compare plantation block output.</p>
          </header>

          <form className="yield-filters" onSubmit={(event) => {
            event.preventDefault();
            setAppliedFilters({ ...draftFilters, blockId });
          }}>
            <label>
              Start date
              <input type="date" value={draftFilters.startDate} max={draftFilters.endDate || undefined}
                onChange={(event) => setDraftFilters((current) => ({ ...current, startDate: event.target.value }))} />
            </label>
            <label>
              End date
              <input type="date" value={draftFilters.endDate} min={draftFilters.startDate || undefined}
                onChange={(event) => setDraftFilters((current) => ({ ...current, endDate: event.target.value }))} />
            </label>
            <label>
              Plantation block
              <select value={blockId} onChange={(event) => setBlockId(event.target.value)}>
                <option value="">All authorised blocks</option>
                {(data?.available_blocks ?? blocks.map((block) => block.block_id)).map((id) => (
                  <option key={id} value={String(id)}>Block {id}</option>
                ))}
              </select>
            </label>
            <label>
              Worker
              <select value="" disabled>
                <option value="">Unavailable — no worker link in harvest records</option>
              </select>
            </label>
            <label>
              Harvest period
              <select value={harvestPeriod} onChange={(event) => setHarvestPeriod(event.target.value)}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <button type="submit">Apply filters</button>
          </form>

          {error && <div className="yield-error" role="alert">{error}</div>}
          {loading ? (
            <div className="yield-panel" aria-busy="true">Loading yield reports…</div>
          ) : data ? (
            <>
              {data.invalid_quantity_records_count > 0 && (
                <div className="yield-error" role="status">
                  {data.invalid_quantity_records_count} harvest record(s) with missing, negative, or invalid quantities were excluded from this period's calculations.
                </div>
              )}
              <div className="yield-metrics">
                <Metric label="Total harvested" value={quantity(data.total_harvested_quantity_kg)} hint="Recorded harvest quantity" />
                <Metric label="Previous period" value={quantity(data.previous_period.previous_quantity_kg)} hint="Equivalent preceding date range" />
                <Metric label="Period change" value={change == null ? "N/A" : `${change > 0 ? "+" : ""}${change}%`} hint="Compared with previous period" />
                <Metric label="Blocks with harvest" value={blocks.filter((block) => block.harvested_quantity_kg > 0).length} hint="Blocks with recorded output" />
              </div>

              <section className="yield-panel">
                <h2>Yield by plantation block</h2>
                {!blocks.length ? <p className="yield-muted">No plantation blocks are available in your authorised scope.</p> : (
                  <div className="yield-block-list">
                    {blocks.map((block) => (
                      <div className="yield-block-row" key={block.block_id}>
                        <strong>Block {block.block_id}</strong>
                        <div className="yield-track"><div className="yield-fill" style={{ width: `${(block.harvested_quantity_kg / maxYield) * 100}%` }} /></div>
                        <span>{quantity(block.harvested_quantity_kg)}</span>
                        <small>
                          {block.block_area == null ? "Area not recorded" : `Area: ${number(block.block_area)} (unit not confirmed)`}
                          {block.yield_per_hectare == null ? " · Yield per hectare unavailable" : ` · Yield: ${number(block.yield_per_hectare)} kg/ha`}
                        </small>
                      </div>
                    ))}
                  </div>
                )}
                <p className="yield-muted">Yield per hectare is unavailable until the plantation block area unit is confirmed. Worker-level filtering is unavailable because harvest records do not contain a reliable worker association.</p>
              </section>

              <div className="yield-trend-grid">
                <TrendChart
                  title={`${harvestPeriod[0].toUpperCase()}${harvestPeriod.slice(1)} harvest trend`}
                  points={data[`${harvestPeriod}_trend`] ?? []}
                />
              </div>

              <section className="yield-panel">
                <h2>Productivity insights</h2>
                <p>Highest producing block: {data.highest_producing_block ? `Block ${data.highest_producing_block.block_id} (${quantity(data.highest_producing_block.harvested_quantity_kg)})` : "No recorded harvest."}</p>
                <p>Lowest producing block: {data.lowest_producing_block ? `Block ${data.lowest_producing_block.block_id} (${quantity(data.lowest_producing_block.harvested_quantity_kg)})` : "No recorded harvest."}</p>
                <p className="yield-muted">{data.worker_productivity_note}</p>
              </section>
            </>
          ) : (
            <div className="yield-panel yield-muted">No yield report data to display.</div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}
