import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, RefreshCw } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { downloadAnalyticsReport } from "../services/exportableReportsApi.js";
import GlobalDateRange from "./GlobalDateRange.jsx";
import { getInitialGlobalDateRange, getPresetDateRange, saveGlobalDateRange } from "./globalDateRange.js";
import "./exportableReports.css";

const REPORT_OPTIONS = [
  { value: "overview", label: "Overview Dashboard" },
  { value: "yield", label: "Yield & Productivity" },
  { value: "inventory", label: "Inventory Consumption" },
  { value: "worker", label: "Worker Performance" },
  { value: "block_health", label: "Plantation Block Health (rolling 30 days)" },
];

export default function ExportableReports({ onNavigate = () => {} }) {
  const initialDates = useMemo(getInitialGlobalDateRange, []);
  const [reportType, setReportType] = useState("overview");
  const [dates, setDates] = useState(initialDates);
  const [filters, setFilters] = useState({
    block_id: "",
    worker_id: "",
    supervisor_id: "",
    category: "",
    item_id: "",
    movement_type: "",
    supplier_id: "",
  });
  const [format, setFormat] = useState("pdf");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isBlockHealth = reportType === "block_health";
  const isInventory = reportType === "inventory";
  const isWorker = reportType === "worker";
  const showBlock = ["overview", "yield", "worker", "block_health"].includes(reportType);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  async function handleGenerate() {
    if (!dates.start_date || !dates.end_date || dates.start_date > dates.end_date) {
      setError("Start date must be on or before end date.");
      return;
    }
    saveGlobalDateRange(dates);
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const request = {
        report_type: reportType,
        export_format: format,
        ...dates,
        ...(showBlock && filters.block_id ? { block_id: filters.block_id } : {}),
        ...(isWorker && filters.worker_id ? { worker_id: filters.worker_id } : {}),
        ...(isWorker && filters.supervisor_id ? { supervisor_id: filters.supervisor_id } : {}),
        ...(isInventory && filters.category ? { category: filters.category } : {}),
        ...(isInventory && filters.item_id ? { item_id: filters.item_id } : {}),
        ...(isInventory && filters.movement_type ? { movement_type: filters.movement_type } : {}),
        ...(isInventory && filters.supplier_id ? { supplier_id: filters.supplier_id } : {}),
      };
      const result = await downloadAnalyticsReport(request);
      const url = window.URL.createObjectURL(result.blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      setSuccess(`${format.toUpperCase()} report generated and downloaded successfully.`);
    } catch (requestError) {
      setError(requestError.message || "Report generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="export-reports-shell">
      <Header />
      <div className="export-reports-layout">
        <RoleSidebar activeItem="exportReports" onNavigate={onNavigate} />
        <main className="export-reports-main">
          <header className="export-reports-heading">
            <div>
              <h1>Exportable Analytics Reports</h1>
              <p>Generate downloadable PDF and Excel reports using authorized analytics data.</p>
            </div>
          </header>

          <section className="export-reports-panel">
            <div className="export-reports-section-title">
              <h2>Report configuration</h2>
              <span>Choose a report and export format</span>
            </div>

            <div className="export-reports-form-grid">
              <label>
                Report type
                <select value={reportType} onChange={(event) => { setReportType(event.target.value); setError(""); setSuccess(""); }}>
                  {REPORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>

              <div className="export-reports-period-note">
                <strong>Selected reporting period</strong>
                <span>{dates.start_date} to {dates.end_date}. Block Health status remains based on its rolling 30-day rule; the selected period filters detection details.</span>
              </div>

              {showBlock && (
                <label>
                  Plantation block ID (optional)
                  <input type="number" min="1" placeholder="All authorized blocks" value={filters.block_id} onChange={(event) => updateFilter("block_id", event.target.value)} />
                </label>
              )}

              {isWorker && (
                <>
                  <label>
                    Worker ID (optional)
                    <input type="number" min="1" placeholder="All authorized workers" value={filters.worker_id} onChange={(event) => updateFilter("worker_id", event.target.value)} />
                  </label>
                  <label>
                    Supervisor ID (optional)
                    <input type="number" min="1" placeholder="All authorized supervisors" value={filters.supervisor_id} onChange={(event) => updateFilter("supervisor_id", event.target.value)} />
                  </label>
                </>
              )}

              {isInventory && (
                <>
                  <label>
                    Category (optional)
                    <input type="text" maxLength="100" placeholder="All categories" value={filters.category} onChange={(event) => updateFilter("category", event.target.value)} />
                  </label>
                  <label>
                    Inventory item ID (optional)
                    <input type="number" min="1" placeholder="All items" value={filters.item_id} onChange={(event) => updateFilter("item_id", event.target.value)} />
                  </label>
                  <label>
                    Movement type
                    <select value={filters.movement_type} onChange={(event) => updateFilter("movement_type", event.target.value)}>
                      <option value="">IN and OUT</option>
                      <option value="IN">Stock IN</option>
                      <option value="OUT">Stock OUT</option>
                    </select>
                  </label>
                  <label>
                    Supplier ID (optional)
                    <input type="number" min="1" placeholder="All suppliers" value={filters.supplier_id} onChange={(event) => updateFilter("supplier_id", event.target.value)} />
                  </label>
                </>
              )}
            </div>

            <GlobalDateRange
              value={dates}
              onChange={setDates}
              onApply={() => saveGlobalDateRange(dates)}
              onClear={() => { const defaults = getPresetDateRange("last30"); setDates(defaults); saveGlobalDateRange(defaults); }}
              loading={loading}
            />

            <div className="export-reports-format">
              <h3>Export format</h3>
              <div className="export-reports-format-options">
                <button type="button" className={format === "pdf" ? "selected" : ""} onClick={() => setFormat("pdf")} aria-pressed={format === "pdf"}>
                  <FileText size={20} />
                  <span><strong>PDF</strong><small>Printable report</small></span>
                </button>
                <button type="button" className={format === "xlsx" ? "selected" : ""} onClick={() => setFormat("xlsx")} aria-pressed={format === "xlsx"}>
                  <FileSpreadsheet size={20} />
                  <span><strong>Excel (.xlsx)</strong><small>Structured worksheets</small></span>
                </button>
              </div>
            </div>

            {error && <div className="export-reports-message error" role="alert">{error}</div>}
            {success && <div className="export-reports-message success" role="status">{success}</div>}

            <div className="export-reports-actions">
              <button type="button" onClick={handleGenerate} disabled={loading || (!dates.start_date || !dates.end_date || dates.start_date > dates.end_date)}>
                {loading ? <RefreshCw size={17} className="export-reports-spin" /> : <Download size={17} />}
                {loading ? "Generating report…" : `Generate and download ${format.toUpperCase()}`}
              </button>
            </div>
          </section>

          <section className="export-reports-info">
            <h2>Report contents</h2>
            <p>Reports include the TEE system title, report title, generation date, reporting period, relevant KPIs, available data tables and summary insights. PDF files include page numbers. Excel files include an Overview worksheet and separate data worksheets where data is available.</p>
            <p>Exported data is retrieved from the analytics services and respects server-side role permissions and supported filters. Disease analytics is not offered as a separate report in this feature scope.</p>
          </section>
        </main>
      </div>
      <Footer />
    </div>
  );
}
