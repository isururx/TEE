import { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, ShieldCheck } from "lucide-react";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import SupervisorMobileBottomNav from "./components/supervisorMobile/SupervisorMobileBottomNav.jsx";
import SupervisorMobileCards from "./components/supervisorMobile/SupervisorMobileCards.jsx";
import { buildSupervisorMobileShortcuts } from "./components/supervisorMobile/supervisorMobileData.js";
import SupervisorMobileModals from "./components/supervisorMobile/SupervisorMobileModals.jsx";

export default function SupervisorDashboardMobile({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [activeMobileTab, setActiveMobileTab] = useState("dashboard");
  const [workers, setWorkers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStockCount, setLowStockCount] = useState(0);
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
      if (Array.isArray(data.low_stock_items)) setLowStockCount(data.low_stock_items.length);
      setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
    } catch (error) {
      setLoadError(error.message || "Unable to load supervisor dashboard data.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    authFetch(`${API_BASE_URL}/api/dashboard/operations`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Unable to load supervisor dashboard data.");
        if (!active) return;
        setWorkers(Array.isArray(data.workers) ? data.workers : []);
        setSuppliers(Array.isArray(data.suppliers) ? data.suppliers : []);
        if (Array.isArray(data.low_stock_items)) setLowStockCount(data.low_stock_items.length);
        setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
      })
      .catch((error) => { if (active) setLoadError(error.message || "Unable to load supervisor dashboard data."); });
    return () => { active = false; };
  }, []);

  const handleAddWorker = (e) => { e.preventDefault(); setActiveModal(null); onNavigate("workers"); };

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
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
      showToast("Supplier removed");
    } catch (error) {
      showToast(error.message || "Failed to remove supplier.");
    }
  };

  const handleAssignTask = async (e) => {
    e.preventDefault();
    if (!taskData.title.trim()) return;
    const workerId = taskData.assignee ? Number(String(taskData.assignee).replace(/[^0-9]/g, "")) : null;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: taskData.title.trim(), worker_ids: workerId ? [workerId] : [], priority: taskData.priority.toUpperCase() }),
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

  const shortcuts = buildSupervisorMobileShortcuts(lowStockCount, assignedTasks.length);

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingBottom: "70px" }}>
      <main style={{ padding: "var(--space-4)" }}>
        {loadError && (
          <div className="alert alert-warning" role="alert" style={{ marginBottom: "var(--space-4)" }}>
            <span>{loadError}</span>
            <button type="button" className="btn-secondary" onClick={loadDashboard}>Retry</button>
          </div>
        )}
        {toastMessage && (
          <div className="alert alert-success" style={{ position: "fixed", top: 70, left: 16, right: 16, zIndex: "var(--z-toast)", boxShadow: "var(--shadow-modal)", display: "flex", alignItems: "center", gap: 8, fontSize: "13px" }}>
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="card" style={{ marginBottom: "var(--space-4)", padding: "var(--space-4)", background: "linear-gradient(135deg, #EDF7ED 0%, #D8EED9 100%)", border: "1px solid #BFE0C1" }}>
          <div className="flex-between" style={{ marginBottom: 6 }}>
            <h1 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)", color: "#111827", margin: 0 }}>Supervisor Dashboard</h1>
            <span className="badge-info" style={{ fontSize: "10px" }}>Mobile Edition</span>
          </div>
          <p style={{ fontSize: "var(--fs-xs)", fontWeight: "var(--fw-medium)", color: "#1B5E20", margin: "0 0 10px 0" }}>Welcome, {username}!</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}><ShieldCheck size={12} color="var(--color-primary)" /> System Optimal</span>
            <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}><Calendar size={12} color="#374151" /> Today</span>
          </div>
        </div>

        <div style={{ marginBottom: "var(--space-5)" }}>
          <div className="flex-between" style={{ marginBottom: "var(--space-2)" }}>
            <h2 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-semibold)", margin: 0 }}>Shortcuts At Glance</h2>
            <span className="text-muted" style={{ fontSize: "11px" }}>Quick Access</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-3)" }}>
            {shortcuts.map(({ id, label, icon: IconComp, color, badge }) => (
              <div key={id} onClick={() => onNavigate(id)} className="card" style={{ padding: "var(--space-3)", display: "flex", alignItems: "center", gap: "var(--space-3)", cursor: "pointer" }}>
                <div style={{ width: 40, height: 40, borderRadius: "var(--radius-md)", background: "var(--color-hover-green)", display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
                  <IconComp size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "var(--fs-xs)", fontWeight: "var(--fw-semibold)", color: "var(--color-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</div>
                  {badge && <span className="badge-info" style={{ fontSize: "9px", padding: "1px 4px" }}>{badge}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <SupervisorMobileCards
          workers={workers} suppliers={suppliers} assignedTasks={assignedTasks}
          onOpenModal={setActiveModal} onNavigate={onNavigate}
          onLowStockCountChange={setLowStockCount} onToast={showToast}
        />
      </main>

      <SupervisorMobileBottomNav
        activeMobileTab={activeMobileTab}
        onSelectDashboard={() => setActiveMobileTab("dashboard")}
        onNavigateDetection={() => onNavigate("detection")}
        onNavigateAttendance={() => onNavigate("attendance")}
        onOpenSettings={() => showToast("Supervisor settings menu")}
      />

      <SupervisorMobileModals
        activeModal={activeModal} workers={workers} suppliers={suppliers}
        newWorkerData={newWorkerData} setNewWorkerData={setNewWorkerData}
        newSupplierData={newSupplierData} setNewSupplierData={setNewSupplierData}
        taskData={taskData} setTaskData={setTaskData}
        onClose={() => setActiveModal(null)} onAddWorker={handleAddWorker}
        onAssignTask={handleAssignTask} onAddSupplier={handleAddSupplier}
        onRemoveSupplier={handleRemoveSupplier}
      />
    </div>
  );
}
