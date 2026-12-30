import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import LowStockAlertsCard from "../inventory/LowStockAlertsCard.jsx";
import WorkerProfileForm from "../worker_block/worker_profile_form.jsx";
import CreateTaskModal from "../worker_block/create_task.jsx";
import BlockFormModal from "../worker_block/block_form_modal.jsx";
import InventoryItemFormModal from "../inventory/InventoryItemFormModal.jsx";
import {
  getInitialGlobalDateRange,
  getPresetDateRange,
  identifyDatePreset,
  isValidGlobalDateRange,
  saveGlobalDateRange,
} from "../analytics/globalDateRange.js";
import {
  getDiseaseDistribution,
  getDiseaseFrequencyByBlock,
} from "../services/analyticsApi.js";
import { getYieldProductivityReport } from "../services/yieldAnalyticsApi.js";
import { downloadAnalyticsReport } from "../services/exportableReportsApi.js";
import { createInventoryItem } from "../services/inventoryService.js";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Bug,
  Calendar,
  Camera,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  Download,
  Leaf,
  Map as MapIcon,
  PackagePlus,
  PlusSquare,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const TEA_VARIETIES = [
  "Camellia sinensis var. assamica",
  "TRI 2025",
  "B.O.P. Hybrid",
  "High Yield Clonal",
  "UPASI-9",
  "TV-1",
];

const INITIAL_BLOCK_FORM = {
  id: "",
  area: "",
  variety: TEA_VARIETIES[0],
  plantDate: new Date().toISOString().slice(0, 10),
  supervisorId: "",
};

const INITIAL_INVENTORY_FORM = {
  name: "",
  category: "Fertilizers",
  unit: "kg",
  min_threshold: "10",
  supplier_id: "",
};

const formatNum = (value) => new Intl.NumberFormat().format(Number(value) || 0);

function formatActivityTime(ts) {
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

function MonthlyYieldChart({ points }) {
  if (!points || points.length === 0) {
    return (
      <div
        className="text-muted"
        style={{
          fontSize: "var(--fs-xs)",
          padding: "var(--space-6) var(--space-4)",
          textAlign: "center",
          background: "var(--color-bg)",
          borderRadius: "var(--radius-md)",
        }}
      >
        No monthly harvest records found for this date range.
      </div>
    );
  }

  const recentPoints = points.slice(-6);
  const maxVal = Math.max(1, ...recentPoints.map((p) => Number(p.harvested_quantity_kg) || 0));

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${recentPoints.length}, minmax(0, 1fr))`,
        gap: "var(--space-3)",
        alignItems: "end",
        height: 140,
        padding: "var(--space-3) var(--space-2) var(--space-2)",
        background: "var(--color-bg)",
        borderRadius: "var(--radius-md)",
      }}
    >
      {recentPoints.map((point) => {
        const val = Number(point.harvested_quantity_kg) || 0;
        const pct = Math.max(8, Math.round((val / maxVal) * 100));
        return (
          <div
            key={point.period}
            title={`${point.period}: ${formatNum(val.toFixed(1))} kg`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              height: "100%",
              gap: 6,
            }}
          >
            <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--color-text-secondary)" }}>
              {val >= 1000 ? `${(val / 1000).toFixed(1)}t` : `${Math.round(val)}`}
            </span>
            <div
              style={{
                width: "100%",
                maxWidth: 34,
                height: `${pct}%`,
                minHeight: 8,
                borderRadius: "6px 6px 2px 2px",
                background: "linear-gradient(180deg, #2E7D32 0%, #66BB6A 100%)",
                transition: "height 0.25s ease",
              }}
            />
            <span
              style={{
                fontSize: "10px",
                color: "var(--color-text-muted)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "100%",
              }}
            >
              {point.period}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * ManagerDashboard Component
 *
 * Single responsive Estate Manager dashboard covering estate KPIs, quick actions,
 * disease & yield analytics, workforce/task/inventory overviews, recent activities,
 * and priority alerts across desktop and mobile viewports.
 */
export default function ManagerDashboard({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null); // null | 'newWorker' | 'assignWorker' | 'clearHistory' | 'addBlock' | 'addInventory'
  const [toastMessage, setToastMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Date Range state (synced with analytics pages)
  const [draftDateRange, setDraftDateRange] = useState(getInitialGlobalDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(getInitialGlobalDateRange);

  // Operations state
  const [workers, setWorkers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [attendancePct, setAttendancePct] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);
  const [totalWorkersCount, setTotalWorkersCount] = useState(0);
  const [taskSummary, setTaskSummary] = useState({
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0,
    overdue: 0,
  });

  // Analytics & Feed state
  const [overview, setOverview] = useState(null);
  const [diseaseDist, setDiseaseDist] = useState(null);
  const [diseaseByBlock, setDiseaseByBlock] = useState(null);
  const [yieldReport, setYieldReport] = useState(null);

  // Modals form state
  const [exportingReport, setExportingReport] = useState(null);
  const [selectedBlockToClear, setSelectedBlockToClear] = useState("");
  const [blockForm, setBlockForm] = useState(INITIAL_BLOCK_FORM);
  const [blockSubmitting, setBlockSubmitting] = useState(false);
  const [blockError, setBlockError] = useState("");
  const [inventoryForm, setInventoryForm] = useState(INITIAL_INVENTORY_FORM);
  const [inventorySubmitting, setInventorySubmitting] = useState(false);
  const [inventoryError, setInventoryError] = useState("");
  const [alertsRefreshKey, setAlertsRefreshKey] = useState(0);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  }, []);

  const [refreshTick, setRefreshTick] = useState(0);

  const triggerReload = useCallback(() => {
    setIsRefreshing(true);
    setLoadError("");
    setRefreshTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    let active = true;
    saveGlobalDateRange(appliedDateRange);
    const rangeParams = new URLSearchParams(appliedDateRange).toString();

    async function fetchDashboard() {
      try {
        const [opsRes, overviewRes, distRes, blockDiseaseRes, yieldRes] = await Promise.allSettled([
          authFetch(`${API_BASE_URL}/api/dashboard/operations`),
          authFetch(`${API_BASE_URL}/api/analytics/overview?${rangeParams}`),
          getDiseaseDistribution(appliedDateRange),
          getDiseaseFrequencyByBlock(appliedDateRange),
          getYieldProductivityReport(appliedDateRange),
        ]);

        if (!active) return;

        if (opsRes.status === "fulfilled") {
          const res = opsRes.value;
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.detail || "Unable to load operations dashboard.");
          }
          const loadedWorkers = Array.isArray(data.workers) ? data.workers : [];
          const loadedBlocks = Array.isArray(data.blocks) ? data.blocks : [];
          setWorkers(loadedWorkers);
          setSupervisors(Array.isArray(data.supervisors) ? data.supervisors : []);
          setBlocks(loadedBlocks);
          setSuppliers(Array.isArray(data.suppliers) ? data.suppliers : []);
          if (Array.isArray(data.low_stock_items)) {
            setLowStockCount(data.low_stock_items.length);
          }
          setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
          setAttendancePct(data.attendance_percentage ?? 0);
          setPresentToday(data.present_today ?? 0);
          setAbsentToday(data.absent_today ?? Math.max(0, loadedWorkers.length - (data.present_today ?? 0)));
          setTotalWorkersCount(data.total_workers ?? loadedWorkers.length);
          if (data.task_summary) {
            setTaskSummary(data.task_summary);
          }
          if (loadedBlocks.length > 0) {
            setSelectedBlockToClear((prev) => prev || String(loadedBlocks[0].id));
          }
          setLoadError("");
        } else {
          throw new Error(opsRes.reason?.message || "Unable to load operations dashboard.");
        }

        if (overviewRes.status === "fulfilled" && overviewRes.value.ok) {
          const ovData = await overviewRes.value.json().catch(() => null);
          if (active) setOverview(ovData);
        }
        if (distRes.status === "fulfilled" && active) {
          setDiseaseDist(distRes.value);
        }
        if (blockDiseaseRes.status === "fulfilled" && active) {
          setDiseaseByBlock(blockDiseaseRes.value);
        }
        if (yieldRes.status === "fulfilled" && active) {
          setYieldReport(yieldRes.value);
        }
      } catch (err) {
        if (active) {
          setLoadError(err.message || "Unable to load manager dashboard.");
        }
      } finally {
        if (active) setIsRefreshing(false);
      }
    }

    fetchDashboard();
    return () => {
      active = false;
    };
  }, [appliedDateRange, refreshTick]);

  const loadDashboard = triggerReload;

  // Derived metrics
  const diseaseTrends = useMemo(() => {
    const list = diseaseDist?.disease_distribution || [];
    return list
      .filter((item) => !(item.disease_name || "").toLowerCase().includes("healthy"))
      .slice(0, 5);
  }, [diseaseDist]);

  const affectedBlocks = useMemo(() => {
    const list = diseaseByBlock?.blocks || [];
    return list
      .map((blk) => {
        const nonHealthy = (blk.diseases || []).filter(
          (d) => !(d.disease_name || "").toLowerCase().includes("healthy")
        );
        const diseasedCount = nonHealthy.reduce((sum, d) => sum + (Number(d.frequency) || 0), 0);
        const topDisease = nonHealthy[0]?.disease_name || null;
        return { ...blk, diseasedCount, topDisease };
      })
      .filter((blk) => blk.diseasedCount > 0)
      .sort((a, b) => b.diseasedCount - a.diseasedCount)
      .slice(0, 4);
  }, [diseaseByBlock]);

  const totalDiseaseCount = overview?.estate_health_summary?.diseased_detections ?? diseaseDist?.diseased_detections ?? 0;
  const totalScanCount = overview?.estate_health_summary?.detection_events ?? diseaseDist?.total_detections ?? 0;
  const totalBlocksCount = overview?.total_blocks ?? blocks.length;
  const activeWorkersCount = overview?.total_active_workers ?? workers.filter((w) => w.status === "Active").length;

  const outOfStockCount = overview?.inventory_out_of_stock_count ?? 0;
  const lowOnlyCount = overview?.inventory_low_stock_count ?? Math.max(0, lowStockCount - outOfStockCount);

  const importantNotifications = useMemo(() => {
    const alerts = [];
    if (outOfStockCount > 0) {
      alerts.push({
        id: "notif-oos",
        severity: "danger",
        title: `${outOfStockCount} inventory item(s) out of stock`,
        detail: "Immediate restocking is required to prevent field delays.",
        actionLabel: "Open Inventory",
        target: "inventory",
      });
    }
    if (lowOnlyCount > 0) {
      alerts.push({
        id: "notif-low",
        severity: "warning",
        title: `${lowOnlyCount} item(s) running below minimum stock`,
        detail: "Review stock alerts and schedule supplier replenishment.",
        actionLabel: "Check Alerts",
        target: "inventory",
      });
    }
    if (taskSummary.overdue > 0) {
      alerts.push({
        id: "notif-overdue",
        severity: "danger",
        title: `${taskSummary.overdue} task(s) are overdue`,
        detail: "Follow up with assigned workers or adjust deadlines.",
        actionLabel: "View Tasks",
        target: "TaskManagement",
      });
    }
    if (affectedBlocks.length > 0) {
      alerts.push({
        id: "notif-disease",
        severity: "warning",
        title: `${affectedBlocks.length} block(s) reported disease detections`,
        detail: `Top affected: ${affectedBlocks[0].block_name} (${affectedBlocks[0].topDisease || "Disease detected"}).`,
        actionLabel: "Block Health",
        target: "blockHealth",
      });
    }
    return alerts;
  }, [outOfStockCount, lowOnlyCount, taskSummary.overdue, affectedBlocks]);

  // Handlers
  const handleWorkerCreated = (newWorker) => {
    showToast(`Worker "${newWorker?.name || "New worker"}" registered successfully`);
    loadDashboard();
  };

  const handleTaskCreated = (createdTask) => {
    showToast(`Task "${createdTask?.description || "New task"}" assigned successfully`);
    loadDashboard();
  };

  const openAddBlockModal = () => {
    setBlockError("");
    setBlockForm({
      ...INITIAL_BLOCK_FORM,
      id: String(blocks.length + 1),
      supervisorId: supervisors[0]?.id ? String(supervisors[0].id) : "",
    });
    setActiveModal("addBlock");
  };

  const handleBlockSubmit = async (e) => {
    e.preventDefault();
    if (Number.parseFloat(blockForm.area) <= 0) {
      setBlockError("A positive area (ha) is required.");
      return;
    }
    setBlockSubmitting(true);
    setBlockError("");
    try {
      const parsedId = blockForm.id ? Number.parseInt(blockForm.id, 10) : null;
      const payload = {
        ...(Number.isInteger(parsedId) && parsedId > 0 ? { id: parsedId } : {}),
        area: Number.parseFloat(blockForm.area),
        tea_variety: blockForm.variety,
        plant_date: blockForm.plantDate || null,
        supervisor_id: blockForm.supervisorId ? Number(blockForm.supervisorId) : null,
      };
      const res = await authFetch(`${API_BASE_URL}/api/blocks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to create plantation block.");
      setActiveModal(null);
      showToast(`Block ${data.id || ""} added successfully`);
      loadDashboard();
    } catch (err) {
      setBlockError(err.message || "Unable to create plantation block.");
    } finally {
      setBlockSubmitting(false);
    }
  };

  const openAddInventoryModal = () => {
    setInventoryError("");
    setInventoryForm(INITIAL_INVENTORY_FORM);
    setActiveModal("addInventory");
  };

  const handleInventorySubmit = async (e) => {
    e.preventDefault();
    if (!inventoryForm.name.trim()) {
      setInventoryError("Item name is required.");
      return;
    }
    setInventorySubmitting(true);
    setInventoryError("");
    try {
      await createInventoryItem({
        name: inventoryForm.name.trim(),
        category: inventoryForm.category,
        unit: inventoryForm.unit.trim() || "kg",
        min_threshold: Number(inventoryForm.min_threshold) || 0,
        supplier_id: inventoryForm.supplier_id ? Number(inventoryForm.supplier_id) : null,
      });
      setActiveModal(null);
      setAlertsRefreshKey((k) => k + 1);
      showToast(`Inventory item "${inventoryForm.name.trim()}" added successfully`);
      loadDashboard();
    } catch (err) {
      setInventoryError(err.message || "Unable to create inventory item.");
    } finally {
      setInventorySubmitting(false);
    }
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
      loadDashboard();
    } catch (err) {
      showToast(err.message);
    }
  };

  const kpiCards = [
    {
      id: "blocks",
      label: "Estate Blocks",
      value: formatNum(totalBlocksCount),
      sub: `${affectedBlocks.length} with disease alerts`,
      icon: MapIcon,
      accent: "#1B5E20",
      bg: "#EBF6EC",
      target: "BlockManagement",
    },
    {
      id: "workers",
      label: "Estate Workforce",
      value: formatNum(activeWorkersCount),
      sub: `${formatNum(totalWorkersCount)} registered total`,
      icon: Users,
      accent: "#0369A1",
      bg: "#E0F2FE",
      target: "WorkerManagement",
    },
    {
      id: "attendance",
      label: "Today's Attendance",
      value: `${attendancePct}%`,
      sub: `${presentToday} Present · ${absentToday} Absent`,
      icon: Clock,
      accent: "#059669",
      bg: "#ECFDF5",
      target: "attendance",
    },
    {
      id: "disease",
      label: "Disease Alerts",
      value: formatNum(totalDiseaseCount),
      sub: `${formatNum(totalScanCount)} total scans in period`,
      icon: Bug,
      accent: totalDiseaseCount > 0 ? "#B91C1C" : "#15803D",
      bg: totalDiseaseCount > 0 ? "#FEF2F2" : "#F0FDF4",
      target: "analytics",
    },
    {
      id: "tasks",
      label: "Estate Tasks",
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
      id: "addBlock",
      label: "Add Block",
      hint: "Register sector",
      icon: PlusSquare,
      color: "#1B5E20",
      onClick: openAddBlockModal,
    },
    {
      id: "registerWorker",
      label: "Register Worker",
      hint: "Onboard staff",
      icon: UserPlus,
      color: "#0369A1",
      onClick: () => setActiveModal("newWorker"),
    },
    {
      id: "assignTask",
      label: "Assign Task",
      hint: "Dispatch work",
      icon: Send,
      color: "#B45309",
      onClick: () => setActiveModal("assignWorker"),
    },
    {
      id: "addInventory",
      label: "Add Inventory",
      hint: "New catalogue item",
      icon: PackagePlus,
      color: "#4338CA",
      onClick: openAddInventoryModal,
    },
    {
      id: "detection",
      label: "Disease Detection",
      hint: "AI leaf scanner",
      icon: Camera,
      color: "#047857",
      onClick: () => onNavigate("detection"),
    },
    {
      id: "clearHistory",
      label: "Clear Block History",
      hint: "Reset AI logs",
      icon: RotateCcw,
      color: "#B91C1C",
      onClick: () => setActiveModal("clearHistory"),
    },
  ];

  const maxDiseaseFreq = Math.max(1, ...diseaseTrends.map((d) => Number(d.frequency) || 0));
  const topBlockYields = (yieldReport?.block_yields || []).slice(0, 4);
  const maxBlockYield = Math.max(1, ...topBlockYields.map((b) => Number(b.harvested_quantity_kg) || 0));
  const yieldChange = yieldReport?.previous_period?.change_percent;

  return (
    <div className="flex-col" style={{ background: "var(--color-bg)", minHeight: "100vh", width: "100%" }}>
      <Header
        title="Manager Dashboard"
        crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]}
        user={{ name: "Estate Manager", role: "Estate Manager", initials: "EM" }}
        notificationCount={importantNotifications.length}
      />

      <div style={{ flex: 1, minHeight: 0, display: "flex", width: "100%" }}>
        <RoleSidebar activeItem="dashboard" role="manager" onNavigate={onNavigate} />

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
            {/* Toast Feedback */}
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
              <div className="alert alert-danger" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <span>{loadError}</span>
                <button type="button" className="btn-secondary" onClick={loadDashboard}>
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
                  Manager Dashboard
                </h1>
                <p
                  style={{
                    fontSize: "var(--fs-sm)",
                    fontWeight: "var(--fw-medium)",
                    color: "#1B5E20",
                    margin: "4px 0 0 0",
                  }}
                >
                  Welcome, {username}! Complete Estate Operations & Analytics Overview.
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <ShieldCheck size={14} color="var(--color-primary)" />
                  <span>Full Estate Control</span>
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
                  onClick={() => handleExportReport("yield", "Estate Yield & Health Audit PDF")}
                  style={{ background: "#FFFFFF", borderColor: "#A5D6A7", color: "#1B5E20", padding: "6px 12px", fontSize: "var(--fs-xs)" }}
                >
                  <Download size={14} />
                  <span>{exportingReport === "yield" ? "Exporting..." : "Export Yield PDF"}</span>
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
                onClick={loadDashboard}
                disabled={isRefreshing}
                style={{ height: 32, padding: "0 10px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                <RefreshCw size={13} />
                <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
              </button>
            </section>

            {/* 3. Estate Show Cards (KPI Summary) */}
            <section>
              <SectionHeader
                icon={BarChart3}
                title="Estate Overview"
                subtitle="Live estate-wide summary across blocks, workforce, disease scans, and tasks"
                actionLabel="Full State Analytics"
                onAction={() => onNavigate("analytics")}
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
                subtitle="Direct actions for blocks, staff onboarding, tasks, and inventory"
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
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

            {/* 5. Analytics Row: Disease Analytics & Yield Analytics */}
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                gap: "var(--space-6)",
                alignItems: "stretch",
              }}
            >
              {/* Disease Analytics */}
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
                    Disease Analytics
                  </h3>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("blockHealth")}
                    style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
                  >
                    Block Health →
                  </button>
                </div>

                {/* Disease Trend Bars */}
                <div>
                  <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
                    Disease Trends (Selected Period)
                  </div>
                  {diseaseTrends.length === 0 ? (
                    <div
                      className="text-muted"
                      style={{
                        fontSize: "var(--fs-xs)",
                        padding: "var(--space-4)",
                        background: "var(--color-bg)",
                        borderRadius: "var(--radius-md)",
                      }}
                    >
                      No disease outbreaks recorded in this date range.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                      {diseaseTrends.map((item) => {
                        const pct = Math.round(((Number(item.frequency) || 0) / maxDiseaseFreq) * 100);
                        return (
                          <div key={item.disease_name}>
                            <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 4 }}>
                              <span style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>
                                {item.disease_name}
                              </span>
                              <span className="text-muted">
                                {item.frequency} cases · {item.affected_blocks ?? 0} block(s)
                              </span>
                            </div>
                            <div className="progress-bar" style={{ height: 7 }}>
                              <div
                                className="progress-bar-fill"
                                style={{ width: `${pct}%`, background: "#DC2626" }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Affected Blocks */}
                <div style={{ marginTop: "auto", paddingTop: "var(--space-2)" }}>
                  <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
                    Affected Blocks
                  </div>
                  {affectedBlocks.length === 0 ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
                      All plantation blocks are clear of active disease detections in this period.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      {affectedBlocks.map((blk) => (
                        <div
                          key={blk.block_id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "8px 12px",
                            background: "#FEF2F2",
                            border: "1px solid #FECACA",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "var(--fs-xs)",
                          }}
                        >
                          <div>
                            <strong style={{ color: "#111827" }}>{blk.block_name}</strong>
                            {blk.topDisease && (
                              <span className="text-muted" style={{ marginLeft: 8 }}>
                                · {blk.topDisease}
                              </span>
                            )}
                          </div>
                          <span className="badge-danger" style={{ fontSize: "10px" }}>
                            {blk.diseasedCount} alert{blk.diseasedCount > 1 ? "s" : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Yield Analytics */}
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
                    <TrendingUp size={18} color="var(--color-primary)" />
                    Yield Analytics
                  </h3>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("yieldProductivity")}
                    style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
                  >
                    Full Yield Report →
                  </button>
                </div>

                {/* Yield Total Summary */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                    padding: "10px 14px",
                    background: "#F1F9F1",
                    border: "1px solid #C8E6C9",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <div>
                    <div className="text-muted" style={{ fontSize: "11px" }}>Total Harvested (Period)</div>
                    <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "#111827" }}>
                      {formatNum(Number(yieldReport?.total_harvested_quantity_kg ?? overview?.total_harvest_kg ?? 0).toFixed(1))} kg
                    </div>
                  </div>
                  {yieldChange !== null && yieldChange !== undefined && (
                    <span className={yieldChange >= 0 ? "badge-success" : "badge-warning"} style={{ fontSize: "11px" }}>
                      {yieldChange >= 0 ? `+${yieldChange}%` : `${yieldChange}%`} vs prev period
                    </span>
                  )}
                </div>

                {/* Monthly Production Chart */}
                <div>
                  <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
                    Monthly Production Trend
                  </div>
                  <MonthlyYieldChart points={yieldReport?.monthly_trend || []} />
                </div>

                {/* Block-wise Yield */}
                <div>
                  <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
                    Block-wise Yield Comparison
                  </div>
                  {topBlockYields.length === 0 ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
                      No block harvest quantities recorded for this date range.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      {topBlockYields.map((row) => {
                        const pct = Math.round(((Number(row.harvested_quantity_kg) || 0) / maxBlockYield) * 100);
                        return (
                          <div key={row.block_id}>
                            <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 3 }}>
                              <span style={{ fontWeight: 600 }}>Block {row.block_id}</span>
                              <span className="text-muted">
                                {formatNum(Number(row.harvested_quantity_kg).toFixed(1))} kg
                                {row.yield_per_hectare != null ? ` (${formatNum(Number(row.yield_per_hectare).toFixed(0))} kg/ha)` : ""}
                              </span>
                            </div>
                            <div className="progress-bar" style={{ height: 6 }}>
                              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 6. Operations Row: Worker & Attendance | Task Overview | Inventory Overview */}
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                gap: "var(--space-6)",
                alignItems: "start",
              }}
            >
              {/* Card 1: Worker & Attendance Overview */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="flex-between">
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
                    <Users size={18} color="var(--color-primary)" />
                    Worker & Attendance
                  </h3>
                  <span className="badge-info">{attendancePct}% Today</span>
                </div>

                {/* Attendance Progress Strip */}
                <div
                  style={{
                    padding: "var(--space-3)",
                    background: "var(--color-bg)",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, color: "#059669" }}>Present: {presentToday}</span>
                    <span style={{ fontWeight: 600, color: "#6B7280" }}>Absent: {absentToday}</span>
                  </div>
                  <div className="progress-bar" style={{ height: 8 }}>
                    <div className="progress-bar-fill" style={{ width: `${attendancePct}%` }} />
                  </div>
                </div>

                {/* Active Personnel Preview */}
                <div>
                  <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
                    Active Personnel Preview
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {workers.length === 0 ? (
                      <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>No workers registered yet.</div>
                    ) : (
                      workers.slice(0, 4).map((w) => (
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
                            <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{w.name}</div>
                            <div className="text-muted">{w.role} · {w.block}</div>
                          </div>
                          <span className={w.status === "Active" ? "badge-success" : "badge-warning"} style={{ fontSize: "10px" }}>
                            {w.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "auto" }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("WorkerManagement")}
                    style={{ flex: 1, fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}
                  >
                    All Workers →
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("attendance")}
                    style={{ flex: 1, fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}
                  >
                    Attendance →
                  </button>
                </div>
              </div>

              {/* Card 2: Task Overview */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="flex-between">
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
                    <ClipboardList size={18} color="var(--color-primary)" />
                    Task Overview
                  </h3>
                  <span className="badge-info">{taskSummary.total} Total</span>
                </div>

                {/* Pending / Completed / Overdue Breakdown */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "var(--space-2)" }}>
                  <div style={{ padding: "8px 10px", borderRadius: "var(--radius-sm)", background: "#FFFBEB", textAlign: "center" }}>
                    <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: "#B45309" }}>{taskSummary.pending}</div>
                    <div style={{ fontSize: "11px", color: "#92400E" }}>Pending</div>
                  </div>
                  <div style={{ padding: "8px 10px", borderRadius: "var(--radius-sm)", background: "#ECFDF5", textAlign: "center" }}>
                    <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: "#047857" }}>{taskSummary.completed}</div>
                    <div style={{ fontSize: "11px", color: "#065F46" }}>Completed</div>
                  </div>
                  <div style={{ padding: "8px 10px", borderRadius: "var(--radius-sm)", background: taskSummary.overdue > 0 ? "#FEF2F2" : "var(--color-bg)", textAlign: "center" }}>
                    <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: taskSummary.overdue > 0 ? "#B91C1C" : "#4B5563" }}>
                      {taskSummary.overdue}
                    </div>
                    <div style={{ fontSize: "11px", color: taskSummary.overdue > 0 ? "#991B1B" : "#6B7280" }}>Overdue</div>
                  </div>
                </div>

                {/* Recent Task Progress */}
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {assignedTasks.length === 0 ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>No tasks created yet.</div>
                  ) : (
                    assignedTasks.slice(0, 4).map((t) => (
                      <div
                        key={t.id}
                        style={{
                          padding: "var(--space-3)",
                          borderRadius: "var(--radius-md)",
                          background: t.is_overdue ? "#FEF2F2" : "var(--color-bg)",
                          border: `1px solid ${t.is_overdue ? "#FECACA" : "var(--color-border)"}`,
                        }}
                      >
                        <div className="flex-between" style={{ marginBottom: 4, gap: 8 }}>
                          <span style={{ fontWeight: 600, fontSize: "var(--fs-xs)", color: "var(--color-text-primary)" }}>
                            {t.title}
                          </span>
                          <span
                            className={t.is_overdue || t.priority === "High" ? "badge-danger" : "badge-info"}
                            style={{ fontSize: "10px", flexShrink: 0 }}
                          >
                            {t.is_overdue ? "Overdue" : t.priority}
                          </span>
                        </div>
                        <div className="text-muted" style={{ fontSize: "11px", marginBottom: 6 }}>
                          {t.assignee} · {t.status}
                        </div>
                        <div className="progress-bar" style={{ height: 5 }}>
                          <div className="progress-bar-fill" style={{ width: `${t.progress}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => onNavigate("TaskManagement")}
                  style={{ width: "100%", fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}
                >
                  Open Task Management →
                </button>
              </div>

              {/* Card 3: Inventory Overview */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                <div
                  className="card"
                  style={{
                    padding: "var(--space-3) var(--space-4)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "var(--space-2)",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "var(--color-text-secondary)" }}>
                    Stock Breakdown
                  </span>
                  <div style={{ display: "flex", gap: "var(--space-2)" }}>
                    <span className="badge-danger" style={{ fontSize: "11px" }}>
                      {outOfStockCount} Out of Stock
                    </span>
                    <span className="badge-warning" style={{ fontSize: "11px" }}>
                      {lowOnlyCount} Low Stock
                    </span>
                  </div>
                </div>
                <LowStockAlertsCard
                  key={alertsRefreshKey}
                  onNavigate={onNavigate}
                  onCountChange={setLowStockCount}
                  onToast={showToast}
                />
              </div>
            </section>

            {/* 7. Recent Activities & Important Notifications */}
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                gap: "var(--space-6)",
                alignItems: "stretch",
              }}
            >
              {/* Recent Activities */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="flex-between">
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
                    <Activity size={18} color="var(--color-primary)" />
                    Recent Activities
                  </h3>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("activityLogs")}
                    style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
                  >
                    View All Logs →
                  </button>
                </div>

                {!overview?.recent_activity || overview.recent_activity.length === 0 ? (
                  <div
                    className="text-muted"
                    style={{
                      fontSize: "var(--fs-xs)",
                      padding: "var(--space-4)",
                      background: "var(--color-bg)",
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    No estate activities recorded in the selected date range.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {overview.recent_activity.slice(0, 6).map((act) => (
                      <div
                        key={act.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "var(--space-3)",
                          padding: "var(--space-3)",
                          background: "var(--color-bg)",
                          borderRadius: "var(--radius-sm)",
                          fontSize: "var(--fs-xs)",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>
                            {act.action}
                          </div>
                          <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>
                            {act.actor || "System"}
                            {act.block_id ? ` · Block ${act.block_id}` : ""}
                            {act.details ? ` — ${act.details}` : ""}
                          </div>
                        </div>
                        <span className="text-muted" style={{ fontSize: "10px", whiteSpace: "nowrap", flexShrink: 0 }}>
                          {formatActivityTime(act.timestamp)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Important Notifications & Alerts */}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="flex-between">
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
                    <Bell size={18} color="var(--color-primary)" />
                    Important Alerts & Notifications
                  </h3>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onNavigate("notifications")}
                    style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
                  >
                    View All →
                  </button>
                </div>

                {importantNotifications.length === 0 ? (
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
                    <span>All estate operations, stock levels, and tasks are healthy.</span>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                    {importantNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        style={{
                          padding: "var(--space-3)",
                          borderRadius: "var(--radius-md)",
                          background: notif.severity === "danger" ? "#FEF2F2" : "#FFFBEB",
                          border: `1px solid ${notif.severity === "danger" ? "#FECACA" : "#FDE68A"}`,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "var(--space-3)",
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", flex: "1 1 200px" }}>
                          <AlertTriangle
                            size={16}
                            color={notif.severity === "danger" ? "#DC2626" : "#D97706"}
                            style={{ marginTop: 2, flexShrink: 0 }}
                          />
                          <div>
                            <div style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "#111827" }}>
                              {notif.title}
                            </div>
                            <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>
                              {notif.detail}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => onNavigate(notif.target)}
                          style={{ fontSize: "11px", padding: "4px 10px", background: "#FFFFFF" }}
                        >
                          {notif.actionLabel}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: "auto", paddingTop: "var(--space-2)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <span className="text-muted" style={{ fontSize: "11px" }}>
                    Active suppliers: {suppliers.length}
                  </span>
                  <div style={{ display: "flex", gap: "var(--space-2)" }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onNavigate("suppliers")}
                      style={{ fontSize: "11px", padding: "5px 10px" }}
                    >
                      Suppliers
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleExportReport("block_health", "AI Disease Diagnosis Monthly Log")}
                      disabled={exportingReport !== null}
                      style={{ fontSize: "11px", padding: "5px 10px" }}
                    >
                      <Download size={12} />
                      <span>{exportingReport === "block_health" ? "Exporting..." : "Block Health PDF"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      <Footer />

      {/* Quick Action Modals */}
      {activeModal === "addBlock" && (
        <BlockFormModal
          mode="add"
          formData={blockForm}
          setFormData={setBlockForm}
          onClose={() => setActiveModal(null)}
          onSubmit={handleBlockSubmit}
          teaVarieties={TEA_VARIETIES}
          supervisors={supervisors}
          isSubmitting={blockSubmitting}
          error={blockError}
        />
      )}

      {activeModal === "newWorker" && (
        <WorkerProfileForm
          onClose={() => setActiveModal(null)}
          onCreated={handleWorkerCreated}
        />
      )}

      {activeModal === "assignWorker" && (
        <CreateTaskModal
          onClose={() => setActiveModal(null)}
          onSubmit={handleTaskCreated}
        />
      )}

      {activeModal === "addInventory" && (
        <InventoryItemFormModal
          mode="create"
          formState={inventoryForm}
          setFormState={setInventoryForm}
          suppliers={suppliers}
          onClose={() => setActiveModal(null)}
          onSubmit={handleInventorySubmit}
          isSubmitting={inventorySubmitting}
          error={inventoryError}
        />
      )}

      {activeModal === "clearHistory" && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-danger)" }}>
                Clear Block Disease History
              </h3>
              <button type="button" className="btn-icon" onClick={() => setActiveModal(null)}>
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
    </div>
  );
}
