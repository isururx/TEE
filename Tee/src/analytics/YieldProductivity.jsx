import { useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { getYieldProductivityReport } from "../services/yieldAnalyticsApi.js";
import "./yieldProductivity.css";

function toInputDate(value) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultRange() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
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
  const maximum = Math.max(0, ...points.map((point) => point.harvested_quantity_kg));
  return (
    <section className="yield-panel">
      <h2>{title}</h2>
      {!points.length ? (
        <p className="yield-muted">No harvest records are available for this period.</p>
      ) : (
        <div className="yield-trend-list">
          {points.map((point) => (
            <div className="yield-trend-row" key={point.period}>
              <span>{point.period}</span>
              <div className="yield-track" title={quantity(point.harvested_quantity_kg)}>
                <div className="yield-fill" style={{ width: `${maximum ? (point.harvested_quantity_kg / maximum) * 100 : 0}%` }} />
              </div>
              <strong>{quantity(point.harvested_quantity_kg)}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function YieldProductivity({ onNavigate = () => {} }) {
  const [dates, setDates] = useState(defaultRange);
  const [blockId, setBlockId] = useState("");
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
        if (!dates.startDate || !dates.endDate || dates.startDate > dates.endDate) {
          throw new Error("Start date must be on or before end date.");
        }
        const result = await getYieldProductivityReport({
          start_date: dates.startDate,
          end_date: dates.endDate,
          ...(blockId ? { block_id: blockId } : {}),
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
  }, [dates, blockId, reloadKey]);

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
        <RoleSidebar activeItem="analytics" onNavigate={onNavigate} />
        <main className="yield-page">
          <header className="yield-heading">
            <h1>Yield &amp; Productivity Reports</h1>
            <p>Review recorded tea harvest quantities and compare plantation block output.</p>
          </header>

          <form className="yield-filters" onSubmit={(event) => { event.preventDefault(); setReloadKey((key) => key + 1); }}>
            <label>
              Start date
              <input type="date" value={dates.startDate} max={dates.endDate || undefined}
                onChange={(event) => setDates((current) => ({ ...current, startDate: event.target.value }))} />
            </label>
            <label>
              End date
              <input type="date" value={dates.endDate} min={dates.startDate || undefined}
                onChange={(event) => setDates((current) => ({ ...current, endDate: event.target.value }))} />
            </label>
            <label>
              Plantation block
              <select value={blockId} onChange={(event) => setBlockId(event.target.value)}>
                <option value="">All authorised blocks</option>
                {blocks.map((block) => (
                  <option key={block.block_id} value={String(block.block_id)}>Block {block.block_id}</option>
                ))}
              </select>
            </label>
            <button type="submit">Apply filters</button>
          </form>

          {error && <div className="yield-error" role="alert">{error}</div>}
          {loading ? (
            <div className="yield-panel" aria-busy="true">Loading yield reports…</div>
          ) : data ? (
            <>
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
                      </div>
                    ))}
                  </div>
                )}
                <p className="yield-muted">Block area is shown only as a stored value. Yield per hectare is not calculated because the database does not define the area unit.</p>
              </section>

              <div className="yield-trend-grid">
                <TrendChart title="Daily harvest trend" points={data.daily_trend} />
                <TrendChart title="Weekly harvest trend" points={data.weekly_trend} />
                <TrendChart title="Monthly harvest trend" points={data.monthly_trend} />
              </div>

              <section className="yield-panel">
                <h2>Productivity insights</h2>
                <p>Highest producing block: {data.highest_producing_block ? `Block ${data.highest_producing_block.block_id} (${quantity(data.highest_producing_block.harvested_quantity_kg)})` : "No recorded harvest."}</p>
                <p>Lowest producing block with recorded harvest: {data.lowest_producing_block ? `Block ${data.lowest_producing_block.block_id} (${quantity(data.lowest_producing_block.harvested_quantity_kg)})` : "No recorded harvest."}</p>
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
