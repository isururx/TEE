import { useCallback, useEffect, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import CreateTaskModal from "../worker_block/create_task.jsx";
import {
  getInitialGlobalDateRange,
  getPresetDateRange,
  identifyDatePreset,
  isValidGlobalDateRange,
  saveGlobalDateRange,
} from "../analytics/globalDateRange.js";
import { downloadAnalyticsReport } from "../services/exportableReportsApi.js";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import {
  Calendar,
  CheckCircle2,
  Download,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

/**
 * SupervisorDashboard Component
 *
 * Single responsive dashboard scoped strictly to the logged-in supervisor's
 * assigned plantation blocks, workers, daily attendance, tasks, disease alerts,
 * block activities, and read-only stock alerts.
 */
export default function SupervisorDashboard({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null); // null | 'assignTask'
  const [toastMessage, setToastMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [exportingReport, setExportingReport] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [draftDateRange, setDraftDateRange] = useState(getInitialGlobalDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(getInitialGlobalDateRange);

  const [assignedBlocks, setAssignedBlocks] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({
    total_workers: 0,
    present_today: 0,
    absent_today: 0,
    unmarked_today: 0,
    attendance_percentage: 0,
  });
  const [taskSummary, setTaskSummary] = useState({
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0,
    overdue: 0,
  });
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [diseaseAlerts, setDiseaseAlerts] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [inventoryAlerts, setInventoryAlerts] = useState({
    total: 0,
    out_of_stock_count: 0,
    low_stock_count: 0,
    items: [],
  });

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  }, []);

  const triggerReload = useCallback(() => {
    setIsRefreshing(true);
    setLoadError("");
    setRefreshTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    let active = true;
    saveGlobalDateRange(appliedDateRange);
    const query = new URLSearchParams(appliedDateRange).toString();

    async function fetchSupervisorDashboard() {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/dashboard/supervisor?${query}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.detail || "Unable to load supervisor dashboard data.");
        }
        if (!active) return;
        setAssignedBlocks(Array.isArray(data.assigned_blocks) ? data.assigned_blocks : []);
        setWorkers(Array.isArray(data.workers) ? data.workers : []);
        if (data.attendance_summary) {
          setAttendanceSummary(data.attendance_summary);
        }
        if (data.task_summary) {
          setTaskSummary(data.task_summary);
        }
        setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
        setDiseaseAlerts(Array.isArray(data.disease_alerts) ? data.disease_alerts : []);
        setRecentActivities(Array.isArray(data.recent_activities) ? data.recent_activities : []);
        if (data.inventory_alerts) {
          setInventoryAlerts(data.inventory_alerts);
        }
        setLoadError("");
      } catch (err) {
        if (active) {
          setLoadError(err.message || "Unable to load supervisor dashboard data.");
        }
      } finally {
        if (active) setIsRefreshing(false);
      }
    }

    fetchSupervisorDashboard();
    return () => {
      active = false;
    };
  }, [appliedDateRange, refreshTick]);

  const handleTaskCreated = (createdTask) => {
    showToast(`Task "${createdTask?.description || "New task"}" assigned successfully`);
    triggerReload();
  };

  const handleExportReport = async (reportType, label) => {
    if (exportingReport) return;
    setExportingReport(reportType);
    try {
      const { blob, filename } = await downloadAnalyticsReport({
        report_type: reportType,
        export_format: "pdf",
        ...appliedDateRange,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${label}`);
    } catch (err) {
      showToast(err.message || `Failed to export ${label}.`);
    } finally {
      setExportingReport(null);
    }
  };

  const notificationCount =
    diseaseAlerts.length + inventoryAlerts.out_of_stock_count + taskSummary.overdue;

  return (
    <div className="flex-col" style={{ background: "var(--color-bg)", minHeight: "100vh", width: "100%" }}>
      <Header
        title="Supervisor Dashboard"
        crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]}
        user={{ name: "Supervisor", role: "Field Supervisor", initials: "FS" }}
        notificationCount={notificationCount}
      />

      <div style={{ flex: 1, minHeight: 0, display: "flex", width: "100%" }}>
        <RoleSidebar activeItem="dashboard" role="supervisor" onNavigate={onNavigate} />

        <main
          style={{
            flex: 1,
            width: "100%",
            minWidth: 0,
            padding: "var(--space-6) clamp(16px, 3vw, 32px)",
            overflowX: "hidden",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "var(--content-max-width)",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-6)",
            }}
          >
            {toastMessage && (
              <div
                className="alert alert-success"
                style={{
                  position: "fixed",
                  top: 80,
                  right: 24,
                  zIndex: "var(--z-toast)",
                  boxShadow: "var(--shadow-modal)",
                }}
              >
                <CheckCircle2 size={18} />
                <span>{toastMessage}</span>
              </div>
            )}

            {loadError && (
              <div
                className="alert alert-danger"
                role="alert"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
              >
                <span>{loadError}</span>
                <button type="button" className="btn-secondary" onClick={triggerReload}>
                  Retry
                </button>
              </div>
            )}

            {/* 1. Welcome Banner */}
            <section
              className="card"
              style={{
                background: "linear-gradient(135deg, #EDF7ED 0%, #D8EED9 100%)",
                border: "1px solid #BFE0C1",
                padding: "var(--space-5) var(--space-6)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "var(--space-4)",
              }}
            >
              <div>
                <h1
                  style={{
                    fontSize: "var(--fs-2xl)",
                    fontWeight: "var(--fw-bold)",
                    color: "#111827",
                    letterSpacing: "-0.02em",
                    margin: 0,
                  }}
                >
                  Supervisor Dashboard
                </h1>
                <p
                  style={{
                    fontSize: "var(--fs-sm)",
                    fontWeight: "var(--fw-medium)",
                    color: "#1B5E20",
                    margin: "4px 0 0 0",
                  }}
                >
                  Welcome, {username}! Assigned Blocks, Field Team & Daily Operations Overview.
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <ShieldCheck size={14} color="var(--color-primary)" />
                  <span>Assigned Blocks Scope</span>
                </div>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <Calendar size={14} color="#374151" />
                  <span>
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={exportingReport !== null}
                  onClick={() => handleExportReport("block_health", "Block Health Report PDF")}
                  style={{ background: "#FFFFFF", borderColor: "#A5D6A7", color: "#1B5E20", padding: "6px 12px", fontSize: "var(--fs-xs)" }}
                >
                  <Download size={14} />
                  <span>{exportingReport === "block_health" ? "Exporting..." : "Block Health PDF"}</span>
                </button>
              </div>
            </section>

            {/* 2. Slim Date Filter Bar */}
            <section
              className="card"
              style={{
                padding: "8px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isValidGlobalDateRange(draftDateRange) && !isRefreshing) {
                    setAppliedDateRange({ ...draftDateRange });
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  flex: "1 1 auto",
                  minWidth: 0,
                }}
              >
                <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-text-secondary)", marginRight: 2 }}>
                  Period:
                </span>
                <select
                  aria-label="Date range preset"
                  value={identifyDatePreset(draftDateRange)}
                  onChange={(e) => {
                    if (e.target.value !== "custom") {
                      setDraftDateRange(getPresetDateRange(e.target.value));
                    }
                  }}
                  style={{
                    height: 32,
                    padding: "0 8px",
                    fontSize: "12px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    background: "var(--color-bg)",
                    color: "var(--color-text-primary)",
                  }}
                >
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="last7">Last 7 days</option>
                  <option value="last30">Last 30 days</option>
                  <option value="thisMonth">This month</option>
                  <option value="previousMonth">Previous month</option>
                  <option value="custom">Custom</option>
                </select>
                <input
                  aria-label="Start date"
                  type="date"
                  value={draftDateRange?.start_date || ""}
                  max={draftDateRange?.end_date || undefined}
                  onChange={(e) => setDraftDateRange((prev) => ({ ...prev, start_date: e.target.value }))}
                  style={{
                    height: 32,
                    padding: "0 8px",
                    fontSize: "12px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    background: "var(--color-bg)",
                    color: "var(--color-text-primary)",
                  }}
                  required
                />
                <span className="text-muted" style={{ fontSize: "12px" }}>to</span>
                <input
                  aria-label="End date"
                  type="date"
                  value={draftDateRange?.end_date || ""}
                  min={draftDateRange?.start_date || undefined}
                  onChange={(e) => setDraftDateRange((prev) => ({ ...prev, end_date: e.target.value }))}
                  style={{
                    height: 32,
                    padding: "0 8px",
                    fontSize: "12px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    background: "var(--color-bg)",
                    color: "var(--color-text-primary)",
                  }}
                  required
                />
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={!isValidGlobalDateRange(draftDateRange) || isRefreshing}
                  style={{ height: 32, padding: "0 12px", fontSize: "12px" }}
                >
                  Apply
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={isRefreshing}
                  onClick={() => {
                    const reset = getPresetDateRange("last30");
                    setDraftDateRange(reset);
                    setAppliedDateRange(reset);
                  }}
                  style={{ height: 32, padding: "0 10px", fontSize: "12px" }}
                >
                  Reset
                </button>
              </form>

              <button
                type="button"
                className="btn-ghost"
                onClick={triggerReload}
                disabled={isRefreshing}
                style={{ height: 32, padding: "0 10px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                <RefreshCw size={13} />
                <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
              </button>
            </section>

            {/* SUPERVISOR_SECTIONS_MARKER */}
          </div>
        </main>
      </div>

      <Footer />

      {activeModal === "assignTask" && (
        <CreateTaskModal
          onClose={() => setActiveModal(null)}
          onSubmit={handleTaskCreated}
        />
      )}
    </div>
  );
}
