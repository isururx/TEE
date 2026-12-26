import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Package,
  BarChart3,
  CheckSquare,
  Clock,
  Users,
  Truck,
  FileText,
  AlertTriangle,
  ClipboardList,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  X,
  UserPlus,
  Download,
  Calendar,
  ShieldCheck,
  Home,
  Settings,
  ChevronRight,
} from "lucide-react";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";

/**
 * SupervisorDashboardMobile Component
 * 
 * Mobile-optimized Supervisor Dashboard offering full feature access with touch-first controls,
 * single-column stacking, mobile bottom navigation, and mobile bottom-sheet dialogs.
 * Perfectly aligned with the structure and styling of Manager Dashboard Mobile.
 */
export default function SupervisorDashboardMobile({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null); // null | 'newWorker' | 'assignWorker' | 'manageSuppliers'
  const [toastMessage, setToastMessage] = useState("");
  const [activeMobileTab, setActiveMobileTab] = useState("dashboard"); // 'dashboard' | 'detection' | 'tasks' | 'settings'

  // Live supervisor data is loaded from the backend; never display demo records as estate data.
  const [workers, setWorkers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [newWorkerData, setNewWorkerData] = useState({ name: "", role: "Field Worker", block: "Block A01" });
  const [newSupplierData, setNewSupplierData] = useState({ name: "", category: "", contact: "" });
  const [taskData, setTaskData] = useState({ title: "", assignee: "", priority: "MEDIUM" });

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
      setLowStockItems(Array.isArray(data.low_stock_items) ? data.low_stock_items : []);
      setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
    } catch (error) {
      setLoadError(error.message || "Unable to load supervisor dashboard data.");
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Use the complete worker-management form; this quick modal lacks required registration fields.
  const handleAddWorker = (event) => {
    event.preventDefault();
    setActiveModal(null);
    onNavigate("workers");
  };

  const handleAddSupplier = async (event) => {
    event.preventDefault();
    if (!newSupplierData.name.trim()) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/suppliers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSupplierData.name.trim(),
          category: newSupplierData.category.trim() || "General Supplies",
          contact: newSupplierData.contact.trim() || "N/A",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to add supplier.");
      setSuppliers((previous) => [...previous, data]);
      setNewSupplierData({ name: "", category: "", contact: "" });
      showToast(`Added: ${data.name}`);
    } catch (error) {
      showToast(error.message || "Failed to add supplier.");
    }
  };

  const handleRemoveSupplier = async (id) => {
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/suppliers/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to remove supplier.");
      setSuppliers((previous) => previous.filter((supplier) => supplier.id !== id));
      showToast("Supplier removed");
    } catch (error) {
      showToast(error.message || "Failed to remove supplier.");
    }
  };

  const handleAssignTask = async (event) => {
    event.preventDefault();
    if (!taskData.title.trim()) return;
    const workerId = taskData.assignee ? Number(String(taskData.assignee).replace(/[^0-9]/g, "")) : null;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: taskData.title.trim(),
          worker_ids: workerId ? [workerId] : [],
          priority: taskData.priority.toUpperCase(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to assign task.");
      setTaskData({ title: "", assignee: "", priority: "MEDIUM" });
      setActiveModal(null);
      showToast(`Task assigned: ${data.description}`);
      loadDashboard();
    } catch (error) {
      showToast(error.message || "Failed to assign task.");
    }
  };

  // Mobile Shortcut Items
  const shortcuts = [
    { id: "detection", label: "Disease Detection", icon: Camera, color: "var(--color-primary)", badge: "AI Ready" },
    { id: "inventory", label: "Inventory", icon: Package, color: "#2563EB", badge: `${lowStockItems.length} Low` },
    { id: "analytics", label: "State Analytics", icon: BarChart3, color: "#7C3AED", badge: "Live" },
    { id: "tasks", label: "Task Management", icon: CheckSquare, color: "#D97706", badge: `${assignedTasks.length} Active` },
    { id: "attendance", label: "Attendance Tracking", icon: Clock, color: "#059669", badge: "96%" },
  ];

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingBottom: "70px" }}>
      {/* Main Container */}
      <main style={{ padding: "var(--space-4)" }}>
        {loadError && (
          <div className="alert alert-warning" role="alert" style={{ marginBottom: "var(--space-4)" }}>
            <span>{loadError}</span>
            <button type="button" className="btn-secondary" onClick={loadDashboard}>Retry</button>
          </div>
        )}
        {/* Toast Feedback */}
        {toastMessage && (
          <div
            className="alert alert-success"
            style={{
              position: "fixed",
              top: 70,
              left: 16,
              right: 16,
              zIndex: "var(--z-toast)",
              boxShadow: "var(--shadow-modal)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: "13px",
            }}
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Mobile Header Banner Card */}
        <div
          className="card"
          style={{
            marginBottom: "var(--space-4)",
            padding: "var(--space-4)",
            background: "linear-gradient(135deg, #EDF7ED 0%, #D8EED9 100%)",
            border: "1px solid #BFE0C1",
          }}
        >
          <div className="flex-between" style={{ marginBottom: 6 }}>
            <h1 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)", color: "#111827", margin: 0 }}>
              Supervisor Dashboard
            </h1>
            <span className="badge-info" style={{ fontSize: "10px" }}>Mobile Edition</span>
          </div>
          <p style={{ fontSize: "var(--fs-xs)", fontWeight: "var(--fw-medium)", color: "#1B5E20", margin: "0 0 10px 0" }}>
            Welcome, {username}!
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}>
              <ShieldCheck size={12} color="var(--color-primary)" /> System Optimal
            </span>
            <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}>
              <Calendar size={12} color="#374151" /> Today
            </span>
          </div>
        </div>

        {/* --------------------------------------------------------------------
           1. SHORTCUTS AT GLANCE (Mobile Touch Grid)
           -------------------------------------------------------------------- */}
        <div style={{ marginBottom: "var(--space-5)" }}>
          <div className="flex-between" style={{ marginBottom: "var(--space-2)" }}>
            <h2 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-semibold)", margin: 0 }}>
              Shortcuts At Glance
            </h2>
            <span className="text-muted" style={{ fontSize: "11px" }}>Quick Access</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "var(--space-3)",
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
                    padding: "var(--space-3)",
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-3)",
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "var(--radius-md)",
                      background: "var(--color-hover-green)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: sc.color,
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={20} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "var(--fs-xs)",
                        fontWeight: "var(--fw-semibold)",
                        color: "var(--color-text-primary)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {sc.label}
                    </div>
                    {sc.badge && (
                      <span className="badge-info" style={{ fontSize: "9px", padding: "1px 4px" }}>
                        {sc.badge}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* --------------------------------------------------------------------
           2. MOBILE STACKED SECTIONS (Full Features)
           -------------------------------------------------------------------- */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          
          {/* Card: User Controlling */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
                <Users size={16} color="var(--color-primary)" />
                User Controlling
              </h3>
              <span className="badge-info">{workers.length} Workers</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-4)" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveModal("newWorker")}
                style={{
                  justifyContent: "flex-start",
                  width: "100%",
                  minHeight: "42px",
                  borderRadius: "var(--radius-full)",
                  fontSize: "var(--fs-xs)",
                  background: "#EBF6EC",
                  border: "1px solid #C8E6C9",
                  color: "#111827",
                }}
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
                  minHeight: "42px",
                  borderRadius: "var(--radius-full)",
                  fontSize: "var(--fs-xs)",
                  background: "#EBF6EC",
                  border: "1px solid #C8E6C9",
                  color: "#111827",
                }}
              >
                <Clock size={16} color="var(--color-primary)" />
                <span>Attendance Tracking</span>
              </button>
            </div>

            {/* Personnel List */}
            <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-2)" }}>
              <div className="text-muted" style={{ fontSize: "10px", textTransform: "uppercase", marginBottom: 6 }}>
                Active Workers List
              </div>
              {workers.map((w) => (
                <div
                  key={w.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 8px",
                    background: "var(--color-bg)",
                    borderRadius: "var(--radius-sm)",
                    marginBottom: 4,
                    fontSize: "11px",
                  }}
                >
                  <div>
                    <strong>{w.name}</strong> <span className="text-muted">({w.role})</span>
                  </div>
                  <span className={w.status === "Active" ? "badge-success" : "badge-warning"} style={{ fontSize: "9px" }}>
                    {w.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card: Manage Suppliers */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
                <Truck size={16} color="var(--color-primary)" />
                Manage Suppliers
              </h3>
              <span className="badge-info">{suppliers.length} Active</span>
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveModal("manageSuppliers")}
              style={{
                justifyContent: "flex-start",
                width: "100%",
                minHeight: "42px",
                borderRadius: "var(--radius-full)",
                fontSize: "var(--fs-xs)",
                background: "#EBF6EC",
                border: "1px solid #C8E6C9",
                color: "#111827",
              }}
            >
              <Plus size={16} color="var(--color-primary)" />
              <span>Add / Remove Suppliers</span>
            </button>
          </div>

          {/* Card: Manage Tasks */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
                <CheckSquare size={16} color="var(--color-primary)" />
                Manage Tasks
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveModal("assignWorker")}
                style={{
                  justifyContent: "flex-start",
                  width: "100%",
                  minHeight: "42px",
                  borderRadius: "var(--radius-full)",
                  fontSize: "var(--fs-xs)",
                  background: "#EBF6EC",
                  border: "1px solid #C8E6C9",
                  color: "#111827",
                }}
              >
                <Send size={16} color="var(--color-primary)" />
                <span>Assign Tasks To workers</span>
              </button>
            </div>
          </div>

          {/* Card: Reports */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
                <FileText size={16} color="var(--color-primary)" />
                Reports
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <div
                onClick={() => showToast("Exporting Field Shift Report...")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  background: "var(--color-bg)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <span>Daily Field Shift & Harvest Log</span>
                <Download size={14} color="var(--color-primary)" />
              </div>

              <div
                onClick={() => showToast("Exporting AI Disease Logs...")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  background: "var(--color-bg)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <span>AI Disease Diagnosis Monthly Log</span>
                <Download size={14} color="var(--color-primary)" />
              </div>
            </div>
          </div>

          {/* Card: Low Stocks */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
                <AlertTriangle size={16} color="#D97706" />
                Low Stocks
              </h3>
              <span className="badge-warning">{lowStockItems.length} Low</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: "8px 10px",
                    border: "1px solid #C8E6C9",
                    borderRadius: "var(--radius-md)",
                    background: "#EDF7ED",
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: "11px", color: "#111827" }}>{item.item}</strong>
                    <span className={item.statusClass} style={{ fontSize: "9px" }}>{item.level}</span>
                  </div>
                  <div className="flex-between" style={{ fontSize: "10px" }}>
                    <span style={{ color: "#4B5563" }}>Stock: <strong style={{ color: "var(--color-danger)" }}>{item.quantity}</strong></span>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => showToast(`Restock request sent for ${item.item}`)}
                      style={{ padding: "2px 6px", fontSize: "9px" }}
                    >
                      Restock
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card: Assigned Tasks */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
                <ClipboardList size={16} color="var(--color-primary)" />
                Assigned Tasks
              </h3>
              <span className="badge-info">{assignedTasks.length} Tasks</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {assignedTasks.map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-bg)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 2 }}>
                    <strong style={{ fontSize: "11px" }}>{t.title}</strong>
                    <span className={t.priority === "High" ? "badge-danger" : "badge-info"} style={{ fontSize: "9px" }}>{t.priority}</span>
                  </div>
                  <div className="text-muted" style={{ fontSize: "10px", marginBottom: 4 }}>
                    Assigned: {t.assignee}
                  </div>
                  <div className="progress-bar" style={{ height: 4 }}>
                    <div className="progress-bar-fill" style={{ width: `${t.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>

      {/* --------------------------------------------------------------------
         MOBILE BOTTOM NAVIGATION BAR
         -------------------------------------------------------------------- */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: 60,
          background: "#FFFFFF",
          borderTop: "1px solid var(--color-border)",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          zIndex: 900,
          boxShadow: "0 -2px 10px rgba(0,0,0,0.05)",
        }}
      >
        <button
          type="button"
          onClick={() => setActiveMobileTab("dashboard")}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            background: "none",
            border: "none",
            color: activeMobileTab === "dashboard" ? "var(--color-primary)" : "var(--color-text-secondary)",
            fontSize: "10px",
            fontWeight: activeMobileTab === "dashboard" ? "var(--fw-semibold)" : "normal",
          }}
        >
          <Home size={20} />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("detection")}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            background: "none",
            border: "none",
            color: "var(--color-text-secondary)",
            fontSize: "10px",
          }}
        >
          <Camera size={20} />
          <span>Detect AI</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("attendance")}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            background: "none",
            border: "none",
            color: "var(--color-text-secondary)",
            fontSize: "10px",
          }}
        >
          <Clock size={20} />
          <span>Attendance</span>
        </button>

        <button
          type="button"
          onClick={() => showToast("Supervisor settings menu")}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            background: "none",
            border: "none",
            color: "var(--color-text-secondary)",
            fontSize: "10px",
          }}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>

      {/* --------------------------------------------------------------------
         MOBILE MODALS / BOTTOM SHEETS
         -------------------------------------------------------------------- */}

      {/* Modal: New Worker Registration */}
      {activeModal === "newWorker" && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ margin: "auto 16px 16px 16px" }}>
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)" }}>New Worker Registration</h3>
              <button className="btn-icon" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddWorker}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="input-primary"
                  placeholder="e.g. Ruwan Jayasuriya"
                  required
                  value={newWorkerData.name}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="input-primary"
                  value={newWorkerData.role}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, role: e.target.value })}
                >
                  <option value="Field Worker">Field Worker</option>
                  <option value="Sprayer Specialist">Sprayer Specialist</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assigned Block</label>
                <select
                  className="input-primary"
                  value={newWorkerData.block}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, block: e.target.value })}
                >
                  <option value="Block A01">Block A01</option>
                  <option value="Block A02">Block A02</option>
                  <option value="Block B01">Block B01</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Assign Tasks */}
      {activeModal === "assignWorker" && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ margin: "auto 16px 16px 16px" }}>
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)" }}>
                Assign Task To Worker
              </h3>
              <button className="btn-icon" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAssignTask}>
              <div className="form-group">
                <label className="form-label">Task Description</label>
                <input
                  type="text"
                  className="input-primary"
                  placeholder="Task title"
                  required
                  value={taskData.title}
                  onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select
                  className="input-primary"
                  required
                  value={taskData.assignee}
                  onChange={(e) => setTaskData({ ...taskData, assignee: e.target.value })}
                >
                  <option value="">Select Personnel</option>
                  {workers.map((w) => (
                    <option key={w.id} value={w.raw_id ?? String(w.id).replace(/\D/g, "")}>
                      {w.name} ({w.block})
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Manage Suppliers */}
      {activeModal === "manageSuppliers" && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ margin: "auto 16px 16px 16px" }}>
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)" }}>Manage Suppliers</h3>
              <button className="btn-icon" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ maxHeight: 180, overflowY: "auto", marginBottom: "var(--space-3)" }}>
              {suppliers.map((s) => (
                <div
                  key={s.id}
                  className="flex-between"
                  style={{
                    padding: "6px 8px",
                    background: "var(--color-bg)",
                    borderRadius: "var(--radius-sm)",
                    marginBottom: 4,
                    fontSize: "11px",
                  }}
                >
                  <div>
                    <strong>{s.name}</strong> <span className="text-muted">({s.category})</span>
                  </div>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ color: "var(--color-danger)" }}
                    onClick={() => handleRemoveSupplier(s.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSupplier}>
              <div className="form-group">
                <input
                  type="text"
                  className="input-primary"
                  placeholder="New Supplier Name"
                  required
                  value={newSupplierData.name}
                  onChange={(e) => setNewSupplierData({ ...newSupplierData, name: e.target.value })}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                  Close
                </button>
                <button type="submit" className="btn-primary">
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
