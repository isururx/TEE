import { useCallback, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import CreateTaskModal from "../worker_block/create_task.jsx";
import { downloadAnalyticsReport } from "../services/exportableReportsApi.js";
import { getStoredUsername } from "../services/userSession.js";
import {
  BarChart3,
  Camera,
  CheckCircle2,
  CheckSquare,
  Clock,
  Leaf,
  Map as MapIcon,
  Send,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { formatNum } from "./components/common/dashboardFormatters.js";
import SectionHeader from "./components/common/SectionHeader.jsx";
import DashboardBanner from "./components/common/DashboardBanner.jsx";
import DateRangeFilterBar from "./components/common/DateRangeFilterBar.jsx";
import KpiCardGrid from "./components/common/KpiCardGrid.jsx";
import QuickAccessGrid from "./components/common/QuickAccessGrid.jsx";
import BlockOverviewCard from "./components/supervisor/BlockOverviewCard.jsx";
import DiseaseAlertsCard from "./components/supervisor/DiseaseAlertsCard.jsx";
import AttendanceOverviewCard from "./components/supervisor/AttendanceOverviewCard.jsx";
import AssignedWorkersCard from "./components/supervisor/AssignedWorkersCard.jsx";
import SupervisorTaskCard from "./components/supervisor/SupervisorTaskCard.jsx";
import SupervisorActivitiesCard from "./components/supervisor/SupervisorActivitiesCard.jsx";
import SupervisorStockAlertsCard from "./components/supervisor/SupervisorStockAlertsCard.jsx";
import useSupervisorDashboardData from "./components/supervisor/useSupervisorDashboardData.js";

export default function SupervisorDashboard({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [exportingReport, setExportingReport] = useState(null);

  const data = useSupervisorDashboardData();
  const {
    assignedBlocks,
    workers,
    attendanceSummary,
    taskSummary,
    assignedTasks,
    diseaseAlerts,
    recentActivities,
    inventoryAlerts,
    appliedDateRange,
    triggerReload,
  } = data;

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  }, []);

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
  const notificationCount = diseaseAlerts.length + inventoryAlerts.out_of_stock_count + taskSummary.overdue;

  const kpiCards = [
    { id: "blocks", label: "Assigned Blocks", value: formatNum(assignedBlocks.length), sub: `${affectedBlockCount} needing attention`, icon: MapIcon, accent: "#1B5E20", bg: "#EBF6EC", target: "BlockManagement" },
    { id: "workers", label: "Assigned Workers", value: formatNum(attendanceSummary.total_workers), sub: `${activeWorkersCount} active under your blocks`, icon: Users, accent: "#0369A1", bg: "#E0F2FE", target: "WorkerManagement" },
    { id: "present", label: "Present Today", value: formatNum(attendanceSummary.present_today), sub: `${attendanceSummary.attendance_percentage}% attendance rate`, icon: UserCheck, accent: "#059669", bg: "#ECFDF5", target: "attendance" },
    { id: "absent", label: "Absent Today", value: formatNum(attendanceSummary.absent_today), sub: `${attendanceSummary.unmarked_today} unmarked today`, icon: UserX, accent: attendanceSummary.absent_today > 0 ? "#B91C1C" : "#4B5563", bg: attendanceSummary.absent_today > 0 ? "#FEF2F2" : "#F3F4F6", target: "attendance" },
    { id: "tasks", label: "Assigned Tasks", value: formatNum(taskSummary.total), sub: `${taskSummary.pending} Pending · ${taskSummary.completed} Done · ${taskSummary.overdue} Overdue`, icon: CheckSquare, accent: "#B45309", bg: "#FFFBEB", target: "TaskManagement" },
  ];

  const quickActions = [
    { id: "detection", label: "Disease Detection", hint: "Scan leaf images", icon: Camera, color: "#047857", onClick: () => onNavigate("detection") },
    { id: "attendance", label: "Attendance", hint: "Daily check-ins", icon: Clock, color: "#059669", onClick: () => onNavigate("attendance") },
    { id: "assignTask", label: "Assign Task", hint: "Dispatch field work", icon: Send, color: "#B45309", onClick: () => setActiveModal("assignTask") },
    { id: "blocks", label: "Assigned Blocks", hint: "Inspect sectors", icon: MapIcon, color: "#1B5E20", onClick: () => onNavigate("BlockManagement") },
    { id: "workers", label: "Field Workers", hint: "View team roster", icon: Users, color: "#0369A1", onClick: () => onNavigate("WorkerManagement") },
  ];

  return (
    <div className="flex-col" style={{ background: "var(--color-bg)", minHeight: "100vh", width: "100%" }}>
      <Header title="Supervisor Dashboard" crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]} user={{ name: "Supervisor", role: "Field Supervisor", initials: "FS" }} notificationCount={notificationCount} />
      <div style={{ flex: 1, minHeight: 0, display: "flex", width: "100%" }}>
        <RoleSidebar activeItem="dashboard" role="supervisor" onNavigate={onNavigate} />
        <main style={{ flex: 1, width: "100%", minWidth: 0, padding: "var(--space-6) clamp(16px, 3vw, 32px)", overflowX: "hidden" }}>
          <div style={{ width: "100%", maxWidth: "var(--content-max-width)", margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            {toastMessage && (
              <div className="alert alert-success" style={{ position: "fixed", top: 80, right: 24, zIndex: "var(--z-toast)", boxShadow: "var(--shadow-modal)" }}>
                <CheckCircle2 size={18} /><span>{toastMessage}</span>
              </div>
            )}
            {data.loadError && (
              <div className="alert alert-danger" role="alert" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <span>{data.loadError}</span><button type="button" className="btn-secondary" onClick={triggerReload}>Retry</button>
              </div>
            )}
            <DashboardBanner
              title="Supervisor Dashboard"
              subtitle={`Welcome, ${username}! Assigned Blocks, Field Team & Daily Operations Overview.`}
              scopeLabel="Assigned Blocks Scope"
              exportLabel={exportingReport === "block_health" ? "Exporting..." : "Block Health PDF"}
              exportBusy={exportingReport !== null}
              onExport={() => handleExportReport("block_health", "Block Health Report PDF")}
            />
            <DateRangeFilterBar
              value={data.draftDateRange}
              onChange={data.setDraftDateRange}
              onApply={() => data.setAppliedDateRange({ ...data.draftDateRange })}
              onReset={data.resetDateRange}
              onRefresh={triggerReload}
              isRefreshing={data.isRefreshing}
            />
            <section>
              <SectionHeader icon={BarChart3} title="My Field Summary" subtitle="Real-time metrics strictly for your assigned plantation blocks and workers" actionLabel="Block Health" onAction={() => onNavigate("blockHealth")} />
              <KpiCardGrid cards={kpiCards} onNavigate={onNavigate} />
            </section>
            <section>
              <SectionHeader icon={Leaf} title="Quick Access" subtitle="Daily field shortcuts for disease scanning, attendance, and task dispatch" />
              <QuickAccessGrid actions={quickActions} minWidth={175} />
            </section>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: "var(--space-6)", alignItems: "stretch" }}>
              <BlockOverviewCard assignedBlocks={assignedBlocks} onNavigate={onNavigate} />
              <DiseaseAlertsCard diseaseAlerts={diseaseAlerts} onNavigate={onNavigate} />
            </section>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "var(--space-6)", alignItems: "start" }}>
              <AttendanceOverviewCard attendanceSummary={attendanceSummary} onNavigate={onNavigate} />
              <AssignedWorkersCard workers={workers} onNavigate={onNavigate} />
              <SupervisorTaskCard taskSummary={taskSummary} assignedTasks={assignedTasks} onAssign={() => setActiveModal("assignTask")} onNavigate={onNavigate} />
            </section>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: "var(--space-6)", alignItems: "stretch" }}>
              <SupervisorActivitiesCard recentActivities={recentActivities} />
              <SupervisorStockAlertsCard inventoryAlerts={inventoryAlerts} exportingReport={exportingReport} onExportShiftLog={() => handleExportReport("yield", "Daily Field Shift & Harvest Log")} />
            </section>
          </div>
        </main>
      </div>
      <Footer />
      {activeModal === "assignTask" && (
        <CreateTaskModal onClose={() => setActiveModal(null)} onSubmit={(t) => { showToast(`Task "${t?.description || "New task"}" assigned successfully`); triggerReload(); }} />
      )}
    </div>
  );
}
