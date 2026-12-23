import { useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { getInventoryConsumptionAnalytics, getInventoryItems, getInventorySuppliers } from "../services/inventoryAnalyticsApi.js";
import "./inventoryAnalytics.css";

function dateText(value) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  const end = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 29);
  const format = (item) => item.toISOString().slice(0, 10);
  return value === "start" ? format(start) : format(end);
}

function getPresetRange(preset) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(today);
  const start = new Date(today);
  if (preset === "yesterday") {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  } else if (preset === "last7") {
    start.setDate(start.getDate() - 6);
  } else if (preset === "last30") {
    start.setDate(start.getDate() - 29);
  } else if (preset === "thisMonth") {
    start.setDate(1);
  } else if (preset === "previousMonth") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 1);
    end.setDate(0);
  }
  const format = (value) => {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  return { start_date: format(start), end_date: format(end) };
}

function Metric({ label, value, hint }) {
  return (
    <article className="inventory-analytics-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </article>
  );
}

function formatQuantity(value) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 }).format(Number(value) || 0);
}

function UnitSummary({ title, rows, emptyText }) {
  return (
    <section className="inventory-analytics-panel">
      <h2>{title}</h2>
      {!rows.length ? <p className="inventory-analytics-muted">{emptyText}</p> : (
        <div className="inventory-analytics-unit-list">
          {rows.map((row) => (
            <div key={row.unit} className="inventory-analytics-unit-row">
              <span>{row.unit}</span>
              <strong>{formatQuantity(row.quantity)}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function HorizontalBars({ title, rows, labelKey }) {
  const maximum = Math.max(1, ...rows.map((row) => row.quantity_consumed));
  return (
    <section className="inventory-analytics-panel">
      <h2>{title}</h2>
      {!rows.length ? <p className="inventory-analytics-muted">No stock-out movements were recorded for this selection.</p> : (
        <div className="inventory-analytics-bars">
          {rows.map((row, index) => (
            <div className="inventory-analytics-bar-item" key={`${row[labelKey]}-${row.unit}-${index}`}>
              <div className="inventory-analytics-bar-heading">
                <strong>{row[labelKey]}</strong>
                <span>{formatQuantity(row.quantity_consumed)} {row.unit}</span>
              </div>
              <div className="inventory-analytics-track">
                <div className="inventory-analytics-fill" style={{ width: `${(row.quantity_consumed / maximum) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function TrendChart({ title, rows, selectedUnit, movementType }) {
  const points = rows.filter((row) => row.movement_type === movementType && (!selectedUnit || row.unit === selectedUnit));
  const maximum = Math.max(1, ...points.map((row) => row.quantity));
  const chartPoints = points.map((point, index) => ({
    x: points.length < 2 ? 50 : 24 + (index / (points.length - 1)) * 952,
    y: 220 - (point.quantity / maximum) * 190,
    ...point,
  }));
  const polyline = chartPoints.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <section className="inventory-analytics-panel">
      <h2>{title}</h2>
      {!points.length ? <p className="inventory-analytics-muted">No {movementType === "OUT" ? "consumption" : "stock received"} trend data is available for this unit and period.</p> : (
        <div className="inventory-analytics-line-chart">
          <svg viewBox="0 0 1000 260" role="img" aria-label={title || `${movementType === "OUT" ? "Consumption" : "Stock received"} trend line chart`}>
            {[30, 90, 150, 210].map((y) => <line key={y} x1="24" y1={y} x2="976" y2={y} className="inventory-analytics-gridline" />)}
            <polyline points={polyline} className="inventory-analytics-line" />
            {chartPoints.map((point) => (
              <g key={point.period}>
                <circle cx={point.x} cy={point.y} r="4" className="inventory-analytics-dot">
                  <title>{point.period}: {formatQuantity(point.quantity)} {point.unit}</title>
                </circle>
              </g>
            ))}
          </svg>
          <div className="inventory-analytics-trend-labels">
            {chartPoints.filter((_, index) => index === 0 || index === chartPoints.length - 1 || index % Math.max(1, Math.ceil(chartPoints.length / 5)) === 0)
              .map((point) => <span key={point.period}>{point.period}</span>)}
          </div>
          <div className="inventory-analytics-line-summary">
            <strong>{formatQuantity(points.reduce((sum, point) => sum + point.quantity, 0))} {selectedUnit}</strong>
            <span>{movementType === "OUT" ? "Total consumed" : "Total received"} in selected period</span>
          </div>
        </div>
      )}
      <p className="inventory-analytics-muted">Trend quantities are displayed separately by measurement unit.</p>
    </section>
  );
}

export default function InventoryAnalytics({ onNavigate = () => {} }) {
  const [datePreset, setDatePreset] = useState("last30");
  const [dates, setDates] = useState(() => getPresetRange("last30"));
  const [filters, setFilters] = useState({ category: "", item_id: "", movement_type: "", supplier_id: "" });
  const [applied, setApplied] = useState(() => getPresetRange("last30"));
  const [data, setData] = useState(null);
  const [allItems, setAllItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [granularity, setGranularity] = useState("monthly");
  const [unit, setUnit] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getInventoryItems(), getInventorySuppliers()])
      .then(([items, supplierRows]) => {
        if (!active) return;
        setAllItems(items);
        setSuppliers(supplierRows);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load inventory filters.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        if (!applied.start_date || !applied.end_date || applied.start_date > applied.end_date) {
          throw new Error("Start date must be on or before end date.");
        }
        const result = await getInventoryConsumptionAnalytics(applied);
        if (active) {
          setData(result);
          const availableUnits = result.overview.stock_consumed_by_unit.map((row) => row.unit);
          setUnit((current) => current && availableUnits.includes(current) ? current : (availableUnits[0] || ""));
        }
      } catch (requestError) {
        if (active) {
          setData(null);
          setError(requestError.message || "Unable to load inventory analytics.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [applied]);

  const itemOptions = allItems;
  const categoryOptions = useMemo(
    () => [...new Set(allItems.map((item) => item.category || "General"))].sort(),
    [allItems],
  );

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    if (preset !== "custom") {
      setDates(getPresetRange(preset));
    }
  };

  const applyFilters = (event) => {
    event.preventDefault();
    if (dates.start_date && dates.end_date && dates.start_date > dates.end_date) {
      setError("Start date must be on or before end date.");
      return;
    }
    setDatePreset("custom");
    setApplied({
      ...dates,
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.item_id ? { item_id: filters.item_id } : {}),
      ...(filters.movement_type ? { movement_type: filters.movement_type } : {}),
      ...(filters.supplier_id ? { supplier_id: filters.supplier_id } : {}),
    });
  };

  const clearFilters = () => {
    const defaults = getPresetRange("last30");
    setDatePreset("last30");
    setDates(defaults);
    setFilters({ category: "", item_id: "", movement_type: "", supplier_id: "" });
    setApplied(defaults);
  };

  const trendRows = data?.trends?.[granularity] ?? [];
  const selectedMovementType = applied.movement_type || "OUT";
  const trendUnits = [...new Set(trendRows
    .filter((row) => row.movement_type === selectedMovementType)
    .map((row) => row.unit))];
  const selectedTrendUnit = trendUnits.includes(unit) ? unit : (trendUnits[0] || "");

  return (
    <div className="inventory-analytics-shell">
      <Header />
      <div className="inventory-analytics-layout">
        <RoleSidebar activeItem="inventoryAnalytics" onNavigate={onNavigate} />
        <main className="inventory-analytics-page">
          <header className="inventory-analytics-heading">
            <h1>Inventory Consumption Analytics</h1>
            <p>Review recorded stock-in and stock-out movements, resource usage and category consumption.</p>
          </header>

          <form className="inventory-analytics-filters" onSubmit={applyFilters}>
            <label>Date range
              <select value={datePreset} onChange={(event) => handlePresetChange(event.target.value)}>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="last7">Last 7 days</option>
                <option value="last30">Last 30 days</option>
                <option value="thisMonth">This month</option>
                <option value="previousMonth">Previous month</option>
                <option value="custom">Custom date range</option>
              </select>
            </label>
            <label>Start date
              <input type="date" value={dates.start_date} max={dates.end_date || undefined}
                onChange={(event) => setDates((current) => ({ ...current, start_date: event.target.value }))} />
            </label>
            <label>End date
              <input type="date" value={dates.end_date} min={dates.start_date || undefined}
                onChange={(event) => setDates((current) => ({ ...current, end_date: event.target.value }))} />
            </label>
            <label>Category
              <select value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}>
                <option value="">All categories</option>
                {categoryOptions.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label>Inventory item
              <select value={filters.item_id} onChange={(event) => setFilters((current) => ({ ...current, item_id: event.target.value }))}>
                <option value="">All items</option>
                {itemOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>Movement type
              <select value={filters.movement_type} onChange={(event) => setFilters((current) => ({ ...current, movement_type: event.target.value }))}>
                <option value="">All movements</option>
                <option value="OUT">Stock OUT</option>
                <option value="IN">Stock IN</option>
              </select>
            </label>
            <label>Supplier
              <select value={filters.supplier_id} onChange={(event) => setFilters((current) => ({ ...current, supplier_id: event.target.value }))}>
                <option value="">All suppliers</option>
                {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
              </select>
            </label>
            <button type="submit">Apply filters</button>
            <button type="button" className="secondary" onClick={clearFilters}>Clear</button>
          </form>

          {error && <div className="inventory-analytics-error" role="alert">{error}</div>}
          {loading ? (
            <div className="inventory-analytics-panel" aria-busy="true">Loading inventory analytics…</div>
          ) : data ? (
            <>
              {data.overview.invalid_quantity_records_count > 0 && (
                <div className="inventory-analytics-error" role="status">
                  {data.overview.invalid_quantity_records_count} movement record(s) with missing, zero, negative or invalid quantities were excluded from quantity calculations.
                </div>
              )}
              <div className="inventory-analytics-metrics">
                <Metric label="Inventory movements" value={formatQuantity(data.overview.movement_count)} hint={`${data.overview.stock_in_movement_count} stock IN · ${data.overview.stock_out_movement_count} stock OUT`} />
                <Metric label="Stock consumed" value={data.overview.stock_consumed_by_unit.length ? data.overview.stock_consumed_by_unit.map((row) => `${formatQuantity(row.quantity)} ${row.unit}`).join(" · ") : "—"} hint="Recorded stock OUT quantities" />
                <Metric label="Stock received" value={data.overview.stock_received_by_unit.length ? data.overview.stock_received_by_unit.map((row) => `${formatQuantity(row.quantity)} ${row.unit}`).join(" · ") : "—"} hint="Recorded stock IN quantities" />
                <Metric label="Most consumed item" value={data.overview.most_consumed_items[0]?.item_name || "—"} hint={data.overview.most_consumed_items[0] ? `${formatQuantity(data.overview.most_consumed_items[0].quantity_consumed)} ${data.overview.most_consumed_items[0].unit}` : "No recorded consumption"} />
              </div>

              <div className="inventory-analytics-summary-grid">
                <UnitSummary title="Stock consumed by unit" rows={data.overview.stock_consumed_by_unit} emptyText="No stock-out movements were recorded." />
                <UnitSummary title="Stock received by unit" rows={data.overview.stock_received_by_unit} emptyText="No stock-in movements were recorded." />
              </div>

              <div className="inventory-analytics-chart-grid">
                <HorizontalBars title="Most consumed items" rows={data.consumption_by_item} labelKey="item_name" />
                <HorizontalBars title="Consumption by category" rows={data.consumption_by_category} labelKey="category" />
              </div>

              <section className="inventory-analytics-panel">
                <div className="inventory-analytics-chart-header">
                  <h2>Consumption over time</h2>
                  <div className="inventory-analytics-chart-controls">
                    <select value={granularity} onChange={(event) => setGranularity(event.target.value)} aria-label="Trend period">
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                    <select value={selectedTrendUnit} onChange={(event) => setUnit(event.target.value)} aria-label="Measurement unit" disabled={!trendUnits.length}>
                      {trendUnits.map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                  </div>
                </div>
                <TrendChart title="" rows={trendRows} selectedUnit={selectedTrendUnit} movementType={selectedMovementType} />
              </section>

              <section className="inventory-analytics-panel">
                <h2>Recent inventory movements</h2>
                {!data.recent_movements.length ? <p className="inventory-analytics-muted">No inventory movements were recorded in this period.</p> : (
                  <div className="inventory-analytics-table-wrap">
                    <table className="inventory-analytics-table">
                      <thead><tr><th>Date</th><th>Item</th><th>Movement</th><th>Quantity</th><th>Purpose</th><th>Recorded by</th><th>Block</th></tr></thead>
                      <tbody>{data.recent_movements.map((movement) => (
                        <tr key={movement.movement_id}>
                          <td>{new Date(movement.timestamp).toLocaleString()}</td>
                          <td>{movement.item_name}</td>
                          <td><span className={`inventory-analytics-movement-tag ${movement.movement_type.toLowerCase()}`}>{movement.movement_type}</span></td>
                          <td>{formatQuantity(movement.quantity)} {movement.unit}</td>
                          <td>{movement.purpose || "—"}</td>
                          <td>{movement.recorded_by_name || "Not recorded"}</td>
                          <td>{movement.block_id ?? "Not assigned"}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="inventory-analytics-panel">
                <h2>Data quality and reporting notes</h2>
                <ul className="inventory-analytics-notes">
                  {data.data_quality_notes.map((note, index) => <li key={index}>{note}</li>)}
                </ul>
              </section>

              <section className="inventory-analytics-panel">
                <h2>Cost trends</h2>
                <p className="inventory-analytics-muted">{data.cost_analytics_note}</p>
              </section>
            </>
          ) : (
            <div className="inventory-analytics-panel inventory-analytics-muted">No inventory analytics data is available.</div>
          )}
          <p className="inventory-analytics-muted inventory-analytics-period">
            Reporting period: {applied.start_date} to {applied.end_date}. Supplier filtering uses the inventory item's currently linked supplier; historical supplier-at-movement is not stored.
          </p>
        </main>
      </div>
      <Footer />
    </div>
  );
}
