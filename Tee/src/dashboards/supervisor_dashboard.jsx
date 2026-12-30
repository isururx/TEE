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
  ArrowRight,
  BarChart3,
  Bug,
  Calendar,
  Camera,
  CheckCircle2,
  CheckSquare,
  Clock,
  Download,
  Leaf,
  Map as MapIcon,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

const formatNum = (value) => new Intl.NumberFormat().format(Number(value) || 0);

function formatShortTime(ts) {
  if (!ts) return "Recently";
  const parsed = new Date(ts);
  if (Number.isNaN(parsed.getTime())) return String(ts);
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function SectionHeader({ icon: Icon, title, subtitle, actionLabel, onAction }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "var(--space-2)",
        marginBottom: "var(--space-4)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        {Icon && <Icon size={18} color="var(--color-primary)" />}
        <div>
          <h2
            style={{
              fontSize: "var(--fs-lg)",
              fontWeight: "var(--fw-semibold)",
              color: "var(--color-text-primary)",
              margin: 0,
            }}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-muted" style={{ fontSize: "var(--fs-xs)", margin: "2px 0 0" }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          className="btn-ghost"
          onClick={onAction}
          style={{
            fontSize: "var(--fs-xs)",
            color: "var(--color-primary)",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 8px",
          }}
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}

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

  const affectedBlockCount = assignedBlocks.filter((b) => b.disease_alert_count > 0).length;
  const activeWorkersCount = workers.filter((w) => w.status === "Active").length;

  const kpiCards = [
    {
      id: "blocks",
      label: "Assigned Blocks",
      value: formatNum(assignedBlocks.length),
      sub: `${affectedBlockCount} needing attention`,
      icon: MapIcon,
      accent: "#1B5E20",
      bg: "#EBF6EC",
      target: "BlockManagement",
    },
    {
      id: "workers",
      label: "Assigned Workers",
      value: formatNum(attendanceSummary.total_workers),
      sub: `${activeWorkersCount} active under your blocks`,
      icon: Users,
      accent: "#0369A1",
      bg: "#E0F2FE",
      target: "WorkerManagement",
    },
    {
      id: "present",
      label: "Present Today",
      value: formatNum(attendanceSummary.present_today),
      sub: `${attendanceSummary.attendance_percentage}% attendance rate`,
      icon: UserCheck,
      accent: "#059669",
      bg: "#ECFDF5",
      target: "attendance",
    },
    {
      id: "absent",
      label: "Absent Today",
      value: formatNum(attendanceSummary.absent_today),
      sub: `${attendanceSummary.unmarked_today} unmarked today`,
      icon: UserX,
      accent: attendanceSummary.absent_today > 0 ? "#B91C1C" : "#4B5563",
      bg: attendanceSummary.absent_today > 0 ? "#FEF2F2" : "#F3F4F6",
      target: "attendance",
    },
    {
      id: "tasks",
      label: "Assigned Tasks",
      value: formatNum(taskSummary.total),
      sub: `${taskSummary.pending} Pending · ${taskSummary.completed} Done · ${taskSummary.overdue} Overdue`,
      icon: CheckSquare,
      accent: "#B45309",
      bg: "#FFFBEB",
      target: "TaskManagement",
    },
  ];

  const quickActions = [
    {
      id: "detection",
      label: "Disease Detection",
      hint: "Scan leaf images",
      icon: Camera,
      color: "#047857",
      onClick: () => onNavigate("detection"),
    },
    {
      id: "attendance",
      label: "Attendance",
      hint: "Daily check-ins",
      icon: Clock,
      color: "#059669",
      onClick: () => onNavigate("attendance"),
    },
    {
      id: "assignTask",
      label: "Assign Task",
      hint: "Dispatch field work",
      icon: Send,
      color: "#B45309",
      onClick: () => setActiveModal("assignTask"),
    },
    {
      id: "blocks",
      label: "Assigned Blocks",
      hint: "Inspect sectors",
      icon: MapIcon,
      color: "#1B5E20",
      onClick: () => onNavigate("BlockManagement"),
    },
    {
      id: "workers",
      label: "Field Workers",
      hint: "View team roster",
      icon: Users,
      color: "#0369A1",
      onClick: () => onNavigate("WorkerManagement"),
    },
  ];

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

            {/* 3. Assigned KPI Show Cards */}
            <section>
              <SectionHeader
                icon={BarChart3}
                title="My Field Summary"
                subtitle="Real-time metrics strictly for your assigned plantation blocks and workers"
                actionLabel="Block Health"
                onAction={() => onNavigate("blockHealth")}
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
                  gap: "var(--space-4)",
                }}
              >
                {kpiCards.map((card) => {
                  const IconComp = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onNavigate(card.target)}
                      className="card"
                      style={{
                        textAlign: "left",
                        cursor: "pointer",
                        padding: "var(--space-4) var(--space-5)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "var(--space-3)",
                        transition: "transform var(--transition-fast), border-color var(--transition-fast)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-3px)";
                        e.currentTarget.style.borderColor = "var(--color-primary)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.borderColor = "var(--color-border)";
                      }}
                    >
                      <div className="flex-between">
                        <span style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "var(--color-text-secondary)" }}>
                          {card.label}
                        </span>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: "var(--radius-md)",
                            background: card.bg,
                            color: card.accent,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <IconComp size={18} />
                        </div>
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: "var(--fs-2xl)",
                            fontWeight: "var(--fw-bold)",
                            color: "var(--color-text-primary)",
                            lineHeight: 1.15,
                          }}
                        >
                          {card.value}
                        </div>
                        <div className="text-muted" style={{ fontSize: "11px", marginTop: 4 }}>
                          {card.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Quick Access Shortcuts */}
            <section>
              <SectionHeader
                icon={Leaf}
                title="Quick Access"
                subtitle="Daily field shortcuts for disease scanning, attendance, and task dispatch"
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                  gap: "var(--space-4)",
                }}
              >
                {quickActions.map((act) => {
                  const IconComp = act.icon;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={act.onClick}
                      className="card"
                      style={{
                        cursor: "pointer",
                        padding: "var(--space-4)",
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-3)",
                        textAlign: "left",
                        transition: "transform var(--transition-fast), border-color var(--transition-fast)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.borderColor = "var(--color-primary)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.borderColor = "var(--color-border)";
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: "var(--radius-md)",
                          background: "var(--color-hover-green)",
                          color: act.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <IconComp size={20} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                          {act.label}
                        </div>
                        <div className="text-muted" style={{ fontSize: "11px" }}>
                          {act.hint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 5. Block Overview & Disease Alerts Row */}
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                gap: "var(--space-6)",
                alignItems: "stretch",
              }}
            >
              {/* Block Overview (Assigned Blocks Only) */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="flex-between" style={{ flexWrap: "wrap", gap: 8 }}>
                  <h3
                    style={{
                      fontSize: "var(--fs-md)",
                      fontWeight: "var(--fw-semibold)",
                      color: "var(--color-text-primary)",
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-2)",
                      margin: 0,
                    }}
                  >
                    <MapIcon size={18} color="var(--color-primary)" />
                    Block Overview
                  </h3>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("BlockManagement")}
                    style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
                  >
                    View Blocks →
                  </button>
                </div>

                {assignedBlocks.length === 0 ? (
                  <div
                    className="text-muted"
                    style={{
                      fontSize: "var(--fs-xs)",
                      padding: "var(--space-4)",
                      background: "var(--color-bg)",
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    No plantation blocks are currently assigned to your account.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                    {assignedBlocks.map((blk) => {
                      const badgeClass =
                        blk.health_status === "Attention Needed"
                          ? "badge-danger"
                          : blk.health_status === "Low Coverage"
                            ? "badge-warning"
                            : "badge-success";
                      return (
                        <div
                          key={blk.id}
                          style={{
                            padding: "var(--space-3) var(--space-4)",
                            background: "var(--color-bg)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "var(--radius-md)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "var(--space-3)",
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                              {blk.label}
                              <span className="text-muted" style={{ fontSize: "var(--fs-xs)", fontWeight: 400, marginLeft: 8 }}>
                                {blk.tea_variety}
                              </span>
                            </div>
                            <div className="text-muted" style={{ fontSize: "11px", marginTop: 3 }}>
                              {Number(blk.area || 0).toFixed(1)} ha · {blk.worker_count} worker{blk.worker_count === 1 ? "" : "s"} · {blk.disease_alert_count} alert{blk.disease_alert_count === 1 ? "" : "s"}
                            </div>
                          </div>
                          <span className={badgeClass} style={{ fontSize: "10px", flexShrink: 0 }}>
                            {blk.health_status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Disease Alerts (Own Blocks Only) */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="flex-between" style={{ flexWrap: "wrap", gap: 8 }}>
                  <h3
                    style={{
                      fontSize: "var(--fs-md)",
                      fontWeight: "var(--fw-semibold)",
                      color: "var(--color-text-primary)",
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-2)",
                      margin: 0,
                    }}
                  >
                    <Bug size={18} color="#B91C1C" />
                    Disease Alerts
                  </h3>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("detection")}
                    style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
                  >
                    Scan Leaf →
                  </button>
                </div>

                {diseaseAlerts.length === 0 ? (
                  <div
                    style={{
                      padding: "var(--space-4)",
                      borderRadius: "var(--radius-md)",
                      background: "#ECFDF5",
                      border: "1px solid #A7F3D0",
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-2)",
                      fontSize: "var(--fs-xs)",
                      color: "#065F46",
                    }}
                  >
                    <CheckCircle2 size={16} />
                    <span>No disease detections reported in your assigned blocks for this period.</span>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {diseaseAlerts.slice(0, 5).map((det) => (
                      <div
                        key={det.id}
                        style={{
                          padding: "var(--space-3)",
                          borderRadius: "var(--radius-md)",
                          background: "#FEF2F2",
                          border: "1px solid #FECACA",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "var(--space-3)",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "#111827" }}>
                            {det.disease_name}
                            <span className="badge-info" style={{ fontSize: "10px", marginLeft: 8 }}>
                              {det.block_label}
                            </span>
                          </div>
                          <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>
                            Confidence: {Math.round((det.confidence_score <= 1 ? det.confidence_score * 100 : det.confidence_score))}% · {formatShortTime(det.timestamp)}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => onNavigate("blockHealth")}
                          style={{ fontSize: "10px", padding: "3px 8px", background: "#FFFFFF" }}
                        >
                          Inspect
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
