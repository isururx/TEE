import React, { useCallback, useEffect, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import LowStockAlertsCard from "../inventory/LowStockAlertsCard.jsx";
import WorkerProfileForm from "../worker_block/worker_profile_form.jsx";
import CreateTaskModal from "../worker_block/create_task.jsx";
import { downloadAnalyticsReport } from "../services/exportableReportsApi.js";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import {
  Camera,
  Package,
  BarChart3,
  CheckSquare,
  Clock,
  Users,
  Truck,
  FileText,
  ClipboardList,
  Plus,
  Send,
  CheckCircle2,
  UserPlus,
  Download,
  Calendar,
  ShieldCheck,
} from "lucide-react";

/**
 * SupervisorDashboard Component
 * 
 * Implements the Supervisor Dashboard layout following the exact structure,
 * design system rules, and UI conventions of Manager Dashboard.
 */
export default function SupervisorDashboard({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  // Modal and live backend state.
  const [activeModal, setActiveModal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [workers, setWorkers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [exportingReport, setExportingReport] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const loadDashboard = useCallback(async () => {
    setLoadError("");
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/operations`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to load supervisor dashboard data.");
      setWorkers(Array.isArray(data.workers) ? data.workers : []);
      setSuppliers(Array.isArray(data.suppliers) ? data.suppliers : []);
      if (Array.isArray(data.low_stock_items)) {
        setLowStockCount(data.low_stock_items.length);
      }
      setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
    } catch (error) {
      setLoadError(error.message || "Unable to load supervisor dashboard data.");
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleWorkerCreated = (newWorker) => {
    showToast(`Worker "${newWorker?.name || "New worker"}" registered successfully`);
    loadDashboard();
  };

  const handleTaskCreated = (createdTask) => {
    showToast(`Task "${createdTask?.description || "New task"}" assigned successfully`);
    loadDashboard();
  };

  const handleExportReport = async (reportType, label) => {
    if (exportingReport) return;
    setExportingReport(reportType);
    try {
      const { blob, filename } = await downloadAnalyticsReport({
        report_type: reportType,
        export_format: "pdf",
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
    } catch (error) {
      showToast(error.message || `Failed to export ${label}.`);
    } finally {
      setExportingReport(null);
    }
  };

  // Shortcuts items configuration matching wireframe
  const shortcuts = [
    { id: "detection", label: "Disease Detection", icon: Camera, color: "var(--color-primary)", badge: "AI Ready" },
    { id: "inventory", label: "Inventory", icon: Package, color: "#2563EB", badge: `${lowStockCount} Low` },
    { id: "analytics", label: "State Analytics", icon: BarChart3, color: "#7C3AED", badge: "Live" },
    { id: "tasks", label: "Task Management", icon: CheckSquare, color: "#D97706", badge: `${assignedTasks.length} Active` },
    { id: "attendance", label: "Attendance Tracking", icon: Clock, color: "#059669", badge: "Attendance" },
  ];

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      {/* Header */}
      <Header
        title="Supervisor Dashboard"
        crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]}
        user={{ name: "Supervisor", role: "Field Supervisor", initials: "FS" }}
      />

      {/* Main Layout Body */}
      <div style={{ minHeight: "calc(100vh - var(--topbar-height))", display: "flex" }}>
        <RoleSidebar activeItem="dashboard" role="supervisor" onNavigate={onNavigate} />
        <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6) var(--space-8)" }}>
          <div style={{ maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
            {loadError && (
              <div className="alert alert-warning" role="alert" style={{ marginBottom: "var(--space-4)" }}>
                <span>{loadError}</span>
                <button type="button" className="btn-secondary" onClick={loadDashboard}>Retry</button>
              </div>
            )}
            
            {/* Toast Notification Feedback */}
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

            {/* Top Banner / Title Header */}
            <div
              className="card"
              style={{
                marginBottom: "var(--space-6)",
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
                  Welcome, {username}!
                </p>
              </div>
              <div className="flex-center gap-md" style={{ flexWrap: "wrap" }}>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <ShieldCheck size={14} color="var(--color-primary)" />
                  <span>Supervisor access</span>
                </div>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <Calendar size={14} color="#374151" />
                  <span>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </div>
            </div>

            {/* --------------------------------------------------------------------
               1. SHORTCUTS AT GLANCE SECTION
               -------------------------------------------------------------------- */}
            <div style={{ marginBottom: "var(--space-8)" }}>
              <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
                <h2
                  style={{
                    fontSize: "var(--fs-lg)",
                    fontWeight: "var(--fw-semibold)",
                    color: "var(--color-text-primary)",
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-2)",
                  }}
                >
                  <span>Shortcuts At Glance</span>
                </h2>
                <span className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
                  Quick Navigation & Controls
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "var(--space-4)",
                }}
              >
                {shortcuts.map((sc) => {
                  const IconComp = sc.icon;
                  return (
                    <div
                      key={sc.id}
                      onClick={() => onNavigate(sc.id)}
                      className="card"
                      style={{
                        padding: "var(--space-5) var(--space-4)",
                        textAlign: "center",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "var(--space-3)",
                        position: "relative",
                        transition: "all var(--transition-fast)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.borderColor = "var(--color-primary)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.borderColor = "var(--color-border)";
                      }}
                    >
                      {sc.badge && (
                        <span
                          className="badge-info"
                          style={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            fontSize: "10px",
                            padding: "2px 6px",
                          }}
                        >
                          {sc.badge}
                        </span>
                      )}
                      <div
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: "var(--radius-md)",
                          background: "var(--color-hover-green)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: sc.color,
                          boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                        }}
                      >
                        <IconComp size={26} />
                      </div>
                      <span
                        style={{
                          fontSize: "var(--fs-sm)",
                          fontWeight: "var(--fw-semibold)",
                          color: "var(--color-text-primary)",
                        }}
                      >
                        {sc.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* --------------------------------------------------------------------
               2. MAIN DASHBOARD GRID (3 COLUMNS matching the wireframe)
               -------------------------------------------------------------------- */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "var(--space-6)",
                alignItems: "start",
              }}
            >
              {/* ================= COLUMN 1: User Controlling ================= */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
                <div className="card" style={{ height: "100%" }}>
                  <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
                    <h3
                      style={{
                        fontSize: "var(--fs-md)",
                        fontWeight: "var(--fw-semibold)",
                        color: "var(--color-text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <Users size={18} color="var(--color-primary)" />
                      User Controlling
                    </h3>
                    <span className="badge-info">{workers.length} Registered</span>
                  </div>

                  <p className="text-muted" style={{ fontSize: "var(--fs-xs)", marginBottom: "var(--space-4)" }}>
                    Manage field workers, attendance logs, and sector assignments.
                  </p>

                  {/* Action Pill Buttons */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", marginBottom: "var(--space-6)" }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setActiveModal("newWorker")}
                      style={{
                        justifyContent: "flex-start",
                        width: "100%",
                        padding: "var(--space-3) var(--space-4)",
                        borderRadius: "var(--radius-full)",
                        fontWeight: "var(--fw-medium)",
                        background: "#EBF6EC",
                        border: "1px solid #C8E6C9",
                        color: "#111827",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#D6ECD8")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#EBF6EC")}
                    >
                      <UserPlus size={16} color="var(--color-primary)" />
                      <span>New Worker registration</span>
                    </button>

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onNavigate("attendance")}
                      style={{
                        justifyContent: "flex-start",
                        width: "100%",
                        padding: "var(--space-3) var(--space-4)",
                        borderRadius: "var(--radius-full)",
                        fontWeight: "var(--fw-medium)",
                        background: "#EBF6EC",
                        border: "1px solid #C8E6C9",
                        color: "#111827",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#D6ECD8")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#EBF6EC")}
                    >
                      <Clock size={16} color="var(--color-primary)" />
                      <span>Attendance Tracking</span>
                    </button>
                  </div>

                  {/* Active Personnel Preview */}
                  <div>
                    <div className="section-title" style={{ fontSize: "var(--fs-xs)", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
                      Active Personnel Preview
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      {workers.slice(0, 3).map((w) => (
                        <div
                          key={w.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "var(--space-2) var(--space-3)",
                            background: "var(--color-bg)",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "var(--fs-xs)",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: "var(--fw-semibold)", color: "var(--color-text-primary)" }}>{w.name}</div>
                            <div className="text-muted">{w.role} • {w.block}</div>
                          </div>
                          <span className={w.status === "Active" ? "badge-success" : "badge-warning"} style={{ fontSize: "10px" }}>
                            {w.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= COLUMN 2: Manage Suppliers, Tasks & Reports ================= */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
                
                {/* Card: Manage Suppliers */}
                <div className="card">
                  <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
                    <h3
                      style={{
                        fontSize: "var(--fs-md)",
                        fontWeight: "var(--fw-semibold)",
                        color: "var(--color-text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <Truck size={18} color="var(--color-primary)" />
                      Manage Suppliers
                    </h3>
                    <span className="badge-info">{suppliers.length} Partners</span>
                  </div>

                  <div style={{ marginBottom: "var(--space-3)" }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onNavigate("suppliers")}
                      style={{
                        justifyContent: "flex-start",
                        width: "100%",
                        padding: "var(--space-3) var(--space-4)",
                        borderRadius: "var(--radius-full)",
                        fontWeight: "var(--fw-medium)",
                        background: "#EBF6EC",
                        border: "1px solid #C8E6C9",
                        color: "#111827",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#D6ECD8")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#EBF6EC")}
                    >
                      <Plus size={16} color="var(--color-primary)" />
                      <span>Add / Remove Suppliers</span>
                    </button>
                  </div>
                </div>

                {/* Card: Manage Tasks */}
                <div className="card">
                  <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
                    <h3
                      style={{
                        fontSize: "var(--fs-md)",
                        fontWeight: "var(--fw-semibold)",
                        color: "var(--color-text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <CheckSquare size={18} color="var(--color-primary)" />
                      Manage Tasks
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setActiveModal("assignWorker")}
                      style={{
                        justifyContent: "flex-start",
                        width: "100%",
                        padding: "var(--space-3) var(--space-4)",
                        borderRadius: "var(--radius-full)",
                        fontWeight: "var(--fw-medium)",
                        background: "#EBF6EC",
                        border: "1px solid #C8E6C9",
                        color: "#111827",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#D6ECD8")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#EBF6EC")}
                    >
                      <Send size={16} color="var(--color-primary)" />
                      <span>Assign Tasks To workers</span>
                    </button>
                  </div>
                </div>

                {/* Card: Reports */}
                <div className="card">
                  <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
                    <h3
                      style={{
                        fontSize: "var(--fs-md)",
                        fontWeight: "var(--fw-semibold)",
                        color: "var(--color-text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <FileText size={18} color="var(--color-primary)" />
                      Reports
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    <button
                      type="button"
                      disabled={exportingReport !== null}
                      onClick={() => handleExportReport("yield", "Daily Field Shift & Harvest Log")}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        padding: "var(--space-3)",
                        background: "var(--color-bg)",
                        border: "1px solid transparent",
                        borderRadius: "var(--radius-md)",
                        cursor: exportingReport ? "wait" : "pointer",
                        fontSize: "var(--fs-xs)",
                        color: "var(--color-text-primary)",
                        opacity: exportingReport && exportingReport !== "yield" ? 0.6 : 1,
                      }}
                    >
                      <span style={{ fontWeight: "var(--fw-medium)" }}>
                        {exportingReport === "yield" ? "Exporting PDF..." : "Daily Field Shift & Harvest Log"}
                      </span>
                      <Download size={14} color="var(--color-primary)" />
                    </button>

                    <button
                      type="button"
                      disabled={exportingReport !== null}
                      onClick={() => handleExportReport("block_health", "AI Disease Diagnosis Monthly Log")}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        padding: "var(--space-3)",
                        background: "var(--color-bg)",
                        border: "1px solid transparent",
                        borderRadius: "var(--radius-md)",
                        cursor: exportingReport ? "wait" : "pointer",
                        fontSize: "var(--fs-xs)",
                        color: "var(--color-text-primary)",
                        opacity: exportingReport && exportingReport !== "block_health" ? 0.6 : 1,
                      }}
                    >
                      <span style={{ fontWeight: "var(--fw-medium)" }}>
                        {exportingReport === "block_health" ? "Exporting PDF..." : "AI Disease Diagnosis Monthly Log"}
                      </span>
                      <Download size={14} color="var(--color-primary)" />
                    </button>
                  </div>
                </div>

              </div>

              {/* ================= COLUMN 3: Low Stocks & Assigned Tasks ================= */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
                
                {/* Card: Low Stocks */}
                <LowStockAlertsCard
                  onNavigate={onNavigate}
                  onCountChange={setLowStockCount}
                  onToast={showToast}
                />

                {/* Card: Assigned Tasks */}
                <div className="card">
                  <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
                    <h3
                      style={{
                        fontSize: "var(--fs-md)",
                        fontWeight: "var(--fw-semibold)",
                        color: "var(--color-text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <ClipboardList size={18} color="var(--color-primary)" />
                      Assigned Tasks
                    </h3>
                    <span className="badge-info">{assignedTasks.length} In Progress</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                    {assignedTasks.map((t) => (
                      <div
                        key={t.id}
                        style={{
                          padding: "var(--space-3)",
                          borderRadius: "var(--radius-md)",
                          background: "var(--color-bg)",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        <div className="flex-between" style={{ marginBottom: 4 }}>
                          <span style={{ fontWeight: "var(--fw-semibold)", fontSize: "var(--fs-xs)", color: "var(--color-text-primary)" }}>
                            {t.title}
                          </span>
                          <span className={t.priority === "High" ? "badge-danger" : "badge-info"} style={{ fontSize: "10px" }}>
                            {t.priority}
                          </span>
                        </div>
                        <div className="text-muted" style={{ fontSize: "11px", marginBottom: 6 }}>
                          Assigned to: {t.assignee} ({t.role})
                        </div>
                        {/* Progress bar */}
                        <div className="progress-bar" style={{ height: 6 }}>
                          <div className="progress-bar-fill" style={{ width: `${t.progress}%` }} />
                        </div>
                        <div style={{ textAlign: "right", fontSize: "10px", color: "var(--color-text-muted)", marginTop: 2 }}>
                          {t.progress}% Completed
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </main>
      </div>
      {/* Footer */}
      <Footer />

      {/* --------------------------------------------------------------------
         MODALS / DIALOGS
         -------------------------------------------------------------------- */}

      {/* 1. Modal: New Worker Registration (synced with Worker Management) */}
      {activeModal === "newWorker" && (
        <WorkerProfileForm
          onClose={() => setActiveModal(null)}
          onCreated={handleWorkerCreated}
        />
      )}

      {/* 2. Modal: Assign Tasks To Workers (synced with Task Management) */}
      {activeModal === "assignWorker" && (
        <CreateTaskModal
          onClose={() => setActiveModal(null)}
          onSubmit={handleTaskCreated}
        />
      )}
    </div>
  );
}
