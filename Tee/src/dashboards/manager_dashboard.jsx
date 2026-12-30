import { useCallback, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import LowStockAlertsCard from "../inventory/LowStockAlertsCard.jsx";
import { downloadAnalyticsReport } from "../services/exportableReportsApi.js";
import { createInventoryItem } from "../services/inventoryService.js";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import { BarChart3, Bug, Camera, CheckCircle2, CheckSquare, Clock, Leaf, Map as MapIcon, PackagePlus, PlusSquare, RotateCcw, Send, UserPlus, Users } from "lucide-react";
import { formatNum } from "./components/common/dashboardFormatters.js";
import SectionHeader from "./components/common/SectionHeader.jsx";
import DashboardBanner from "./components/common/DashboardBanner.jsx";
import DateRangeFilterBar from "./components/common/DateRangeFilterBar.jsx";
import KpiCardGrid from "./components/common/KpiCardGrid.jsx";
import QuickAccessGrid from "./components/common/QuickAccessGrid.jsx";
import DiseaseAnalyticsCard from "./components/manager/DiseaseAnalyticsCard.jsx";
import YieldAnalyticsCard from "./components/manager/YieldAnalyticsCard.jsx";
import WorkerAttendanceCard from "./components/manager/WorkerAttendanceCard.jsx";
import ManagerTaskOverviewCard from "./components/manager/ManagerTaskOverviewCard.jsx";
import RecentActivitiesCard from "./components/manager/RecentActivitiesCard.jsx";
import ImportantAlertsCard from "./components/manager/ImportantAlertsCard.jsx";
import ManagerDashboardModals, { TEA_VARIETIES } from "./components/manager/ManagerDashboardModals.jsx";
import useManagerDashboardData from "./components/manager/useManagerDashboardData.js";

const INIT_BLOCK = { id: "", area: "", variety: TEA_VARIETIES[0], plantDate: new Date().toISOString().slice(0, 10), supervisorId: "" };
const INIT_INV = { name: "", category: "Fertilizers", unit: "kg", min_threshold: "10", supplier_id: "" };

export default function ManagerDashboard({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [exportingReport, setExportingReport] = useState(null);
  const [blockForm, setBlockForm] = useState(INIT_BLOCK);
  const [blockSubmitting, setBlockSubmitting] = useState(false);
  const [blockError, setBlockError] = useState("");
  const [inventoryForm, setInventoryForm] = useState(INIT_INV);
  const [inventorySubmitting, setInventorySubmitting] = useState(false);
  const [inventoryError, setInventoryError] = useState("");
  const [alertsRefreshKey, setAlertsRefreshKey] = useState(0);

  const d = useManagerDashboardData();
  const showToast = useCallback((msg) => { setToastMessage(msg); setTimeout(() => setToastMessage(""), 3500); }, []);

  const handleBlockSubmit = async (e) => {
    e.preventDefault();
    if (Number.parseFloat(blockForm.area) <= 0) { setBlockError("A positive area (ha) is required."); return; }
    setBlockSubmitting(true); setBlockError("");
    try {
      const parsedId = blockForm.id ? Number.parseInt(blockForm.id, 10) : null;
      const res = await authFetch(`${API_BASE_URL}/api/blocks`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(Number.isInteger(parsedId) && parsedId > 0 ? { id: parsedId } : {}), area: Number.parseFloat(blockForm.area), tea_variety: blockForm.variety, plant_date: blockForm.plantDate || null, supervisor_id: blockForm.supervisorId ? Number(blockForm.supervisorId) : null }),
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.detail || "Unable to create plantation block.");
      setActiveModal(null); showToast(`Block ${resData.id || ""} added successfully`); d.triggerReload();
    } catch (err) { setBlockError(err.message || "Unable to create plantation block."); } finally { setBlockSubmitting(false); }
  };

  const handleInventorySubmit = async (e) => {
    e.preventDefault();
    if (!inventoryForm.name.trim()) { setInventoryError("Item name is required."); return; }
    setInventorySubmitting(true); setInventoryError("");
    try {
      await createInventoryItem({ name: inventoryForm.name.trim(), category: inventoryForm.category, unit: inventoryForm.unit.trim() || "kg", min_threshold: Number(inventoryForm.min_threshold) || 0, supplier_id: inventoryForm.supplier_id ? Number(inventoryForm.supplier_id) : null });
      setActiveModal(null); setAlertsRefreshKey((k) => k + 1); showToast(`Inventory item "${inventoryForm.name.trim()}" added successfully`); d.triggerReload();
    } catch (err) { setInventoryError(err.message || "Unable to create inventory item."); } finally { setInventorySubmitting(false); }
  };

  const handleExportReport = async (reportType, label) => {
    if (exportingReport) return;
    setExportingReport(reportType);
    try {
      const { blob, filename } = await downloadAnalyticsReport({ report_type: reportType, export_format: "pdf", ...d.appliedDateRange });
      const url = URL.createObjectURL(blob); const link = document.createElement("a");
      link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
      showToast(`Downloaded ${label}`);
    } catch (err) { showToast(err.message || `Failed to export ${label}.`); } finally { setExportingReport(null); }
  };

  const handleClearDiseaseHistory = async () => {
    if (!d.selectedBlockToClear) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/dashboard/disease-history/${d.selectedBlockToClear}`, { method: "DELETE" });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.detail || "Failed to clear disease history.");
      setActiveModal(null); showToast(`Cleared ${resData.deleted_count ?? 0} disease record(s) for Block ${d.selectedBlockToClear}`); d.triggerReload();
    } catch (err) { showToast(err.message); }
  };

  const kpiCards = [
    { id: "blocks", label: "Estate Blocks", value: formatNum(d.totalBlocksCount), sub: `${d.affectedBlocks.length} with disease alerts`, icon: MapIcon, accent: "#1B5E20", bg: "#EBF6EC", target: "BlockManagement" },
    { id: "workers", label: "Estate Workforce", value: formatNum(d.activeWorkersCount), sub: `${formatNum(d.totalWorkersCount)} registered total`, icon: Users, accent: "#0369A1", bg: "#E0F2FE", target: "WorkerManagement" },
    { id: "attendance", label: "Today's Attendance", value: `${d.attendancePct}%`, sub: `${d.presentToday} Present · ${d.absentToday} Absent`, icon: Clock, accent: "#059669", bg: "#ECFDF5", target: "attendance" },
    { id: "disease", label: "Disease Alerts", value: formatNum(d.totalDiseaseCount), sub: `${formatNum(d.totalScanCount)} total scans in period`, icon: Bug, accent: d.totalDiseaseCount > 0 ? "#B91C1C" : "#15803D", bg: d.totalDiseaseCount > 0 ? "#FEF2F2" : "#F0FDF4", target: "analytics" },
    { id: "tasks", label: "Estate Tasks", value: formatNum(d.taskSummary.total), sub: `${d.taskSummary.pending} Pending · ${d.taskSummary.completed} Done · ${d.taskSummary.overdue} Overdue`, icon: CheckSquare, accent: "#B45309", bg: "#FFFBEB", target: "TaskManagement" },
  ];

  const quickActions = [
    { id: "addBlock", label: "Add Block", hint: "Register sector", icon: PlusSquare, color: "#1B5E20", onClick: () => { setBlockError(""); setBlockForm({ ...INIT_BLOCK, id: String(d.blocks.length + 1), supervisorId: d.supervisors[0]?.id ? String(d.supervisors[0].id) : "" }); setActiveModal("addBlock"); } },
    { id: "registerWorker", label: "Register Worker", hint: "Onboard staff", icon: UserPlus, color: "#0369A1", onClick: () => setActiveModal("newWorker") },
    { id: "assignTask", label: "Assign Task", hint: "Dispatch work", icon: Send, color: "#B45309", onClick: () => setActiveModal("assignWorker") },
    { id: "addInventory", label: "Add Inventory", hint: "New catalogue item", icon: PackagePlus, color: "#4338CA", onClick: () => { setInventoryError(""); setInventoryForm(INIT_INV); setActiveModal("addInventory"); } },
    { id: "detection", label: "Disease Detection", hint: "AI leaf scanner", icon: Camera, color: "#047857", onClick: () => onNavigate("detection") },
    { id: "clearHistory", label: "Clear Block History", hint: "Reset AI logs", icon: RotateCcw, color: "#B91C1C", onClick: () => setActiveModal("clearHistory") },
  ];

  return (
    <div className="flex-col" style={{ background: "var(--color-bg)", minHeight: "100vh", width: "100%" }}>
      <Header title="Manager Dashboard" crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]} user={{ name: "Estate Manager", role: "Estate Manager", initials: "EM" }} notificationCount={d.importantNotifications.length} />
      <div style={{ flex: 1, minHeight: 0, display: "flex", width: "100%" }}>
        <RoleSidebar activeItem="dashboard" role="manager" onNavigate={onNavigate} />
        <main style={{ flex: 1, width: "100%", minWidth: 0, padding: "var(--space-6) clamp(16px, 3vw, 32px)", overflowX: "hidden" }}>
          <div style={{ width: "100%", maxWidth: "var(--content-max-width)", margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            {toastMessage && <div className="alert alert-success" style={{ position: "fixed", top: 80, right: 24, zIndex: "var(--z-toast)", boxShadow: "var(--shadow-modal)" }}><CheckCircle2 size={18} /><span>{toastMessage}</span></div>}
            {d.loadError && <div className="alert alert-danger" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}><span>{d.loadError}</span><button type="button" className="btn-secondary" onClick={d.triggerReload}>Retry</button></div>}
            <DashboardBanner title="Manager Dashboard" subtitle={`Welcome, ${username}! Complete Estate Operations & Analytics Overview.`} scopeLabel="Full Estate Control" exportLabel={exportingReport === "yield" ? "Exporting..." : "Export Yield PDF"} exportBusy={exportingReport !== null} onExport={() => handleExportReport("yield", "Estate Yield & Health Audit PDF")} />
            <DateRangeFilterBar value={d.draftDateRange} onChange={d.setDraftDateRange} onApply={() => d.setAppliedDateRange({ ...d.draftDateRange })} onReset={d.resetDateRange} onRefresh={d.triggerReload} isRefreshing={d.isRefreshing} />
            <section><SectionHeader icon={BarChart3} title="Estate Overview" subtitle="Live estate-wide summary across blocks, workforce, disease scans, and tasks" actionLabel="Full State Analytics" onAction={() => onNavigate("analytics")} /><KpiCardGrid cards={kpiCards} onNavigate={onNavigate} /></section>
            <section><SectionHeader icon={Leaf} title="Quick Access" subtitle="Direct actions for blocks, staff onboarding, tasks, and inventory" /><QuickAccessGrid actions={quickActions} minWidth={165} /></section>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: "var(--space-6)", alignItems: "stretch" }}>
              <DiseaseAnalyticsCard diseaseTrends={d.diseaseTrends} affectedBlocks={d.affectedBlocks} onNavigate={onNavigate} />
              <YieldAnalyticsCard yieldReport={d.yieldReport} overview={d.overview} onNavigate={onNavigate} />
            </section>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "var(--space-6)", alignItems: "start" }}>
              <WorkerAttendanceCard attendancePct={d.attendancePct} presentToday={d.presentToday} absentToday={d.absentToday} workers={d.workers} onNavigate={onNavigate} />
              <ManagerTaskOverviewCard taskSummary={d.taskSummary} assignedTasks={d.assignedTasks} onNavigate={onNavigate} />
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                <div className="card" style={{ padding: "var(--space-3) var(--space-4)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "var(--color-text-secondary)" }}>Stock Breakdown</span>
                  <div style={{ display: "flex", gap: "var(--space-2)" }}><span className="badge-danger" style={{ fontSize: "11px" }}>{d.outOfStockCount} Out of Stock</span><span className="badge-warning" style={{ fontSize: "11px" }}>{d.lowOnlyCount} Low Stock</span></div>
                </div>
                <LowStockAlertsCard key={alertsRefreshKey} onNavigate={onNavigate} onCountChange={d.setLowStockCount} onToast={showToast} />
              </div>
            </section>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: "var(--space-6)", alignItems: "stretch" }}>
              <RecentActivitiesCard activities={d.overview?.recent_activity} onNavigate={onNavigate} />
              <ImportantAlertsCard notifications={d.importantNotifications} suppliersCount={d.suppliers.length} exportingReport={exportingReport} onExportBlockHealth={() => handleExportReport("block_health", "AI Disease Diagnosis Monthly Log")} onNavigate={onNavigate} />
            </section>
          </div>
        </main>
      </div>
      <Footer />
      <ManagerDashboardModals
        activeModal={activeModal} onClose={() => setActiveModal(null)}
        blockForm={blockForm} setBlockForm={setBlockForm} blockSubmitting={blockSubmitting} blockError={blockError} onBlockSubmit={handleBlockSubmit} supervisors={d.supervisors}
        inventoryForm={inventoryForm} setInventoryForm={setInventoryForm} inventorySubmitting={inventorySubmitting} inventoryError={inventoryError} onInventorySubmit={handleInventorySubmit} suppliers={d.suppliers}
        blocks={d.blocks} selectedBlockToClear={d.selectedBlockToClear} setSelectedBlockToClear={d.setSelectedBlockToClear} onClearDiseaseHistory={handleClearDiseaseHistory}
        onWorkerCreated={(w) => { showToast(`Worker "${w?.name || "New worker"}" registered successfully`); d.triggerReload(); }}
        onTaskCreated={(t) => { showToast(`Task "${t?.description || "New task"}" assigned successfully`); d.triggerReload(); }}
      />
    </div>
  );
}
