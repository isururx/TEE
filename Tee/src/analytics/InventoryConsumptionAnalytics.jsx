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

function TrendChart({ title, rows, selectedUnit }) {
  const points = rows.filter((row) => row.movement_type === "OUT" && (!selectedUnit || row.unit === selectedUnit));
  const maximum = Math.max(1, ...points.map((row) => row.quantity));
  return (
    <section className="inventory-analytics-panel">
      <h2>{title}</h2>
      {!points.length ? <p className="inventory-analytics-muted">No consumption trend data is available for this unit and period.</p> : (
        <div className="inventory-analytics-trend">
          {points.map((point) => (
            <div className="inventory-analytics-trend-row" key={point.period}>
              <span>{point.period}</span>
              <div className="inventory-analytics-track">
                <div className="inventory-analytics-fill" style={{ width: `${(point.quantity / maximum) * 100}%` }} />
              </div>
              <strong>{formatQuantity(point.quantity)} {point.unit}</strong>
            </div>
          ))}
        </div>
      )}
      <p className="inventory-analytics-muted">Values are grouped by unit. Stock received is not included in consumption.</p>
    </section>
  );
}

export default function InventoryAnalytics({ onNavigate = () => {} }) {
  const [dates, setDates] = useState(() => ({ start_date: dateText("start"), end_date: dateText("end") }));
  const [filters, setFilters] = useState({ category: "", item_id: "", movement_type: "", supplier_id: "" });
  const [applied, setApplied] = useState(() => ({ start_date: dateText("start"), end_date: dateText("end") }));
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

  const applyFilters = (event) => {
    event.preventDefault();
    if (dates.start_date && dates.end_date && dates.start_date > dates.end_date) {
      setError("Start date must be on or before end date.");
      return;
    }
    setApplied({
      ...dates,
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.item_id ? { item_id: filters.item_id } : {}),
      ...(filters.movement_type ? { movement_type: filters.movement_type } : {}),
      ...(filters.supplier_id ? { supplier_id: filters.supplier_id } : {}),
    });
  };

  const clearFilters = () => {
    const defaults = { start_date: dateText("start"), end_date: dateText("end") };
    setDates(defaults);
    setFilters({ category: "", item_id: "", movement_type: "", supplier_id: "" });
    setApplied(defaults);
  };

  const trendRows = data?.trends?.[granularity] ?? [];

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
                <Metric label="Inventory movements" value={formatQuantity(data.overview.movement_count)} hint="IN and OUT records in selected period" />
                <Metric label="Consumption units" value={data.overview.stock_consumed_by_unit.length} hint="Different units used in Stock OUT movements" />
                <Metric label="Receiving units" value={data.overview.stock_received_by_unit.length} hint="Different units used in Stock IN movements" />
                <Metric label="Most consumed items" value={data.overview.most_consumed_items.length} hint="Top recorded stock-out items" />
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
                    <select value={unit} onChange={(event) => setUnit(event.target.value)} aria-label="Measurement unit">
                      {data.overview.stock_consumed_by_unit.map((row) => <option key={row.unit} value={row.unit}>{row.unit}</option>)}
                    </select>
                  </div>
                </div>
                <TrendChart title="" rows={trendRows} selectedUnit={unit} />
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
