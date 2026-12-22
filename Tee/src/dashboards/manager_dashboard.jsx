import React, { useCallback, useEffect, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import OverviewSummaryPanel from "./OverviewSummaryPanel.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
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
  RotateCcw,
  Download,
  Calendar,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

/**
 * ManagerDashboard Component
 * 
 * Implements the Manager Dashboard layout following the provided wireframe,
 * design system rules, and light theme guidelines.
 */
export default function ManagerDashboard({ onNavigate = () => {} }) {
  // Modal state management for interactive action buttons
  const [activeModal, setActiveModal] = useState(null); // null | 'newWorker' | 'assignSupervisor' | 'assignWorker' | 'clearHistory' | 'manageSuppliers'

  // Toast / notification feedback state
  const [toastMessage, setToastMessage] = useState("");

  // Live Backend State Data
  const [workers, setWorkers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [attendancePct, setAttendancePct] = useState(0);
  const [loadError, setLoadError] = useState("");

  // Form states for modals
  const [newWorkerData, setNewWorkerData] = useState({
    name: "",
    email: "",
    nic: "",
    dob: "",
    phone: "",
    address: "",
    password: "",
    blockId: "",
  });
  const [newSupplierData, setNewSupplierData] = useState({ name: "", category: "", contact: "" });
  const [taskData, setTaskData] = useState({ title: "", workerId: "", blockId: "", priority: "MEDIUM" });
  const [selectedBlockToClear, setSelectedBlockToClear] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const loadDashboard = useCallback(async () => {
    setLoadError("");
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/operations`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Unable to load operations dashboard.");
      }
      setWorkers(Array.isArray(data.workers) ? data.workers : []);
      setSupervisors(Array.isArray(data.supervisors) ? data.supervisors : []);
      const loadedBlocks = Array.isArray(data.blocks) ? data.blocks : [];
      setBlocks(loadedBlocks);
      setSuppliers(Array.isArray(data.suppliers) ? data.suppliers : []);
      setLowStockItems(Array.isArray(data.low_stock_items) ? data.low_stock_items : []);
      setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
      setAttendancePct(data.attendance_percentage ?? 0);
      if (loadedBlocks.length > 0) {
        setSelectedBlockToClear((prev) => prev || String(loadedBlocks[0].id));
        setTaskData((prev) => (prev.blockId ? prev : { ...prev, blockId: String(loadedBlocks[0].id) }));
      }
    } catch (err) {
      setLoadError(err.message);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Handlers wired to backend APIs
  const handleAddWorker = async (e) => {
    e.preventDefault();
    if (!newWorkerData.name.trim() || !newWorkerData.email.trim()) return;
    try {
      const cleanNic = newWorkerData.nic.replace(/\D/g, "") || "0";
      const cleanPhone = newWorkerData.phone.replace(/\D/g, "") || "0";
      const res = await authFetch(`${API_BASE_URL}/api/workers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newWorkerData.name.trim(),
          email: newWorkerData.email.trim(),
          NIC: Number(cleanNic),
          dob: newWorkerData.dob,
          address: newWorkerData.address.trim() || "Estate Quarters",
          phone_num: Number(cleanPhone),
          assigned_block: newWorkerData.blockId ? Number(newWorkerData.blockId) : null,
          password: newWorkerData.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to register worker.");
      setNewWorkerData({ name: "", email: "", nic: "", dob: "", phone: "", address: "", password: "", blockId: "" });
      setActiveModal(null);
      showToast(`Registered new worker: ${data.name}`);
      loadDashboard();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddSupplier = async (e) => {
    e.preventDefault();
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
      setSuppliers((prev) => [...prev, data]);
      setNewSupplierData({ name: "", category: "", contact: "" });
      showToast(`Added supplier: ${data.name}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleRemoveSupplier = async (id) => {
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/suppliers/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to remove supplier.");
      }
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
      showToast("Supplier removed successfully");
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAssignTask = async (e) => {
    e.preventDefault();
    if (!taskData.title.trim()) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: taskData.title.trim(),
          block_id: taskData.blockId ? Number(taskData.blockId) : null,
          worker_ids: taskData.workerId ? [Number(taskData.workerId)] : [],
          priority: taskData.priority.toUpperCase(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to assign task.");
      setTaskData({ title: "", workerId: "", blockId: blocks[0] ? String(blocks[0].id) : "", priority: "MEDIUM" });
      setActiveModal(null);
      showToast(`Task "${data.description}" assigned successfully`);
      loadDashboard();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleClearDiseaseHistory = async () => {
    if (!selectedBlockToClear) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/disease-history/${selectedBlockToClear}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to clear disease history.");
      setActiveModal(null);
      showToast(`Cleared ${data.deleted_count ?? 0} disease record(s) for Block ${selectedBlockToClear}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  // Shortcuts items configuration matching wireframe
  const shortcuts = [
    { id: "detection", label: "Disease Detection", icon: Camera, color: "var(--color-primary)", badge: "AI Ready" },
    { id: "inventory", label: "Inventory", icon: Package, color: "#2563EB", badge: `${lowStockItems.length} Low` },
    { id: "analytics", label: "State Analytics", icon: BarChart3, color: "#7C3AED", badge: "Live" },
    { id: "tasks", label: "Task Management", icon: CheckSquare, color: "#D97706", badge: `${assignedTasks.length} Active` },
    { id: "attendance", label: "Attendance Tracking", icon: Clock, color: "#059669", badge: `${attendancePct}% Today` },
  ];

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", width: "100%" }}>
      {/* Header */}
      <Header
        title="Manager Dashboard"
        crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]}
        user={{ name: "Hasanth J", role: "Estate Manager", initials: "HJ" }}
      />

      {/* Main Layout Body */}
      <div style={{ minHeight: "calc(100vh - var(--topbar-height))", display: "flex", width: "100%" }}>
        <RoleSidebar activeItem="dashboard" role="manager" onNavigate={onNavigate} />
        <main style={{ flex: 1, width: "100%", minWidth: 0, padding: "var(--space-6) var(--space-8)" }}>
            <div style={{ width: "100%", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
            <OverviewSummaryPanel onNavigate={onNavigate} />
              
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

              {loadError && (
                <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                  <span>{loadError}</span>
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
                    Manager Dashboard
                  </h1>
                  <p
                    style={{
                      fontSize: "var(--fs-sm)",
                      color: "#374151",
                      margin: "4px 0 0 0",
                    }}
                  >
                    Estate Operations, Resource Allocation & AI Health Monitoring Overview
                  </p>
                </div>
                <div className="flex-center gap-md" style={{ flexWrap: "wrap" }}>
                  <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                    <ShieldCheck size={14} color="var(--color-primary)" />
                    <span>System Status: <strong>Optimal</strong></span>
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
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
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
                      Manage field workers, supervisors, attendance logs, and sector assignments.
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

                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setActiveModal("clearHistory")}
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
                        <RotateCcw size={16} color="var(--color-danger)" />
                        <span>Clear Disease history of a block</span>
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
                        onClick={() => setActiveModal("manageSuppliers")}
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
                        onClick={() => setActiveModal("assignSupervisor")}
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
                        <span>Assign Tasks To Supervisor</span>
                      </button>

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
                      <div
                        onClick={() => showToast("Exporting Estate Performance Report PDF...")}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "var(--space-3)",
                          background: "var(--color-bg)",
                          borderRadius: "var(--radius-md)",
                          cursor: "pointer",
                          fontSize: "var(--fs-xs)",
                        }}
                      >
                        <span style={{ fontWeight: "var(--fw-medium)" }}>Weekly Estate Health & Yield Audit</span>
                        <Download size={14} color="var(--color-primary)" />
                      </div>

                      <div
                        onClick={() => showToast("Exporting Disease Detection Logs...")}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "var(--space-3)",
                          background: "var(--color-bg)",
                          borderRadius: "var(--radius-md)",
                          cursor: "pointer",
                          fontSize: "var(--fs-xs)",
                        }}
                      >
                        <span style={{ fontWeight: "var(--fw-medium)" }}>AI Disease Diagnosis Monthly Log</span>
                        <Download size={14} color="var(--color-primary)" />
                      </div>
                    </div>
                  </div>

                </div>

                {/* ================= COLUMN 3: Low Stocks & Assigned Tasks ================= */}
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
                  
                  {/* Card: Low Stocks */}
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
                        <AlertTriangle size={18} color="#D97706" />
                        Low Stocks
                      </h3>
                      <span className="badge-warning">{lowStockItems.length} Alerts</span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                      {lowStockItems.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            padding: "var(--space-3)",
                            border: "1px solid #C8E6C9",
                            borderRadius: "var(--radius-md)",
                            background: "#EDF7ED",
                          }}
                        >
                          <div className="flex-between" style={{ marginBottom: 4 }}>
                            <span style={{ fontWeight: "var(--fw-semibold)", fontSize: "var(--fs-xs)", color: "#111827" }}>
                              {item.item}
                            </span>
                            <span className={item.statusClass} style={{ fontSize: "10px" }}>
                              {item.level}
                            </span>
                          </div>
                          <div className="flex-between" style={{ fontSize: "11px" }}>
                            <span style={{ color: "#4B5563" }}>Current: <strong style={{ color: "var(--color-danger)" }}>{item.quantity}</strong> (Min: {item.threshold})</span>
                            <button
                              type="button"
                              className="btn-outline"
                              onClick={() => showToast(`Restock request sent for ${item.item}`)}
                              style={{ padding: "2px 8px", fontSize: "10px" }}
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

          {/* Footer */}
          
      </div>
                      <Footer />
      {/* --------------------------------------------------------------------
         MODALS / DIALOGS
         -------------------------------------------------------------------- */}

      {/* 1. Modal: New Worker Registration */}
      {activeModal === "newWorker" && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)" }}>New Worker Registration</h3>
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
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="input-primary"
                    placeholder="worker@tee.lk"
                    required
                    value={newWorkerData.email}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">NIC</label>
                  <input
                    type="text"
                    className="input-primary"
                    placeholder="199912345678"
                    required
                    value={newWorkerData.nic}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, nic: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    className="input-primary"
                    required
                    value={newWorkerData.dob}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, dob: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="input-primary"
                    placeholder="0771234567"
                    required
                    value={newWorkerData.phone}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, phone: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div className="form-group">
                  <label className="form-label">Assigned Block</label>
                  <select
                    className="input-primary"
                    value={newWorkerData.blockId}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, blockId: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {blocks.map((b) => (
                      <option key={b.id} value={String(b.id)}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="input-primary"
                    required
                    minLength={6}
                    value={newWorkerData.password}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, password: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  className="input-primary"
                  placeholder="Estate Quarters"
                  required
                  value={newWorkerData.address}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, address: e.target.value })}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Register Worker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: Assign Tasks (Supervisor or Worker) */}
      {(activeModal === "assignSupervisor" || activeModal === "assignWorker") && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)" }}>
                Assign Task To {activeModal === "assignSupervisor" ? "Supervisor" : "Workers"}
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
                  placeholder="e.g. Sector B Fungicide Spraying"
                  required
                  value={taskData.title}
                  onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Target Block</label>
                <select
                  className="input-primary"
                  value={taskData.blockId}
                  onChange={(e) => setTaskData({ ...taskData, blockId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {blocks.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select
                  className="input-primary"
                  value={taskData.workerId}
                  onChange={(e) => setTaskData({ ...taskData, workerId: e.target.value })}
                >
                  <option value="">Select Personnel</option>
                  {activeModal === "assignSupervisor"
                    ? supervisors.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name} (Supervisor)
                        </option>
                      ))
                    : workers.map((w) => (
                        <option key={w.id} value={String(w.raw_id)}>
                          {w.name} ({w.block})
                        </option>
                      ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="input-primary"
                  value={taskData.priority}
                  onChange={(e) => setTaskData({ ...taskData, priority: e.target.value })}
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal: Clear Disease History */}
      {activeModal === "clearHistory" && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-danger)" }}>
                Clear Block Disease History
              </h3>
              <button className="btn-icon" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: "var(--space-4)" }}>
              <p style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)" }}>
                Select a tea estate block to reset its archived AI disease log records.
              </p>
              <div className="form-group" style={{ marginTop: "var(--space-3)" }}>
                <label className="form-label">Target Block</label>
                <select
                  className="input-primary"
                  value={selectedBlockToClear}
                  onChange={(e) => setSelectedBlockToClear(e.target.value)}
                >
                  {blocks.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={handleClearDiseaseHistory}>
                Clear History Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Modal: Manage Suppliers */}
      {activeModal === "manageSuppliers" && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)" }}>Manage Suppliers List</h3>
              <button className="btn-icon" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>

            {/* List existing suppliers */}
            <div style={{ maxHeight: 220, overflowY: "auto", marginBottom: "var(--space-4)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                {suppliers.map((s) => (
                  <div
                    key={s.id}
                    className="flex-between"
                    style={{
                      padding: "var(--space-3)",
                      background: "var(--color-bg)",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "var(--fs-xs)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: "var(--fw-semibold)" }}>{s.name}</div>
                      <div className="text-muted">{s.category} • {s.contact}</div>
                    </div>
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ color: "var(--color-danger)" }}
                      onClick={() => handleRemoveSupplier(s.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Form to add supplier */}
            <form onSubmit={handleAddSupplier} style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-3)" }}>
              <h4 style={{ fontSize: "var(--fs-sm)", marginBottom: "var(--space-3)" }}>Add New Supplier</h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div className="form-group">
                  <label className="form-label">Supplier Name</label>
                  <input
                    type="text"
                    className="input-primary"
                    placeholder="Company Name"
                    required
                    value={newSupplierData.name}
                    onChange={(e) => setNewSupplierData({ ...newSupplierData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="input-primary"
                    placeholder="e.g. Fertilizer"
                    value={newSupplierData.category}
                    onChange={(e) => setNewSupplierData({ ...newSupplierData, category: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>
                  Close
                </button>
                <button type="submit" className="btn-primary">
                  Add Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
