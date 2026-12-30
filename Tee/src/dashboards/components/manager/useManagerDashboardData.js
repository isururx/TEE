import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getInitialGlobalDateRange,
  getPresetDateRange,
  saveGlobalDateRange,
} from "../../../analytics/globalDateRange.js";
import {
  getDiseaseDistribution,
  getDiseaseFrequencyByBlock,
} from "../../../services/analyticsApi.js";
import { getYieldProductivityReport } from "../../../services/yieldAnalyticsApi.js";
import { API_BASE_URL, authFetch } from "../../../services/authFetch.js";

const EMPTY_TASKS = { total: 0, pending: 0, in_progress: 0, completed: 0, overdue: 0 };

export default function useManagerDashboardData() {
  const [loadError, setLoadError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [draftDateRange, setDraftDateRange] = useState(getInitialGlobalDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(getInitialGlobalDateRange);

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
  const [taskSummary, setTaskSummary] = useState(EMPTY_TASKS);
  const [selectedBlockToClear, setSelectedBlockToClear] = useState("");

  const [overview, setOverview] = useState(null);
  const [diseaseDist, setDiseaseDist] = useState(null);
  const [diseaseByBlock, setDiseaseByBlock] = useState(null);
  const [yieldReport, setYieldReport] = useState(null);

  const triggerReload = useCallback(() => {
    setIsRefreshing(true);
    setLoadError("");
    setRefreshTick((tick) => tick + 1);
  }, []);

  const resetDateRange = useCallback(() => {
    const reset = getPresetDateRange("last30");
    setDraftDateRange(reset);
    setAppliedDateRange(reset);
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
          if (!res.ok) throw new Error(data.detail || "Unable to load operations dashboard.");
          const loadedWorkers = Array.isArray(data.workers) ? data.workers : [];
          const loadedBlocks = Array.isArray(data.blocks) ? data.blocks : [];
          setWorkers(loadedWorkers);
          setSupervisors(Array.isArray(data.supervisors) ? data.supervisors : []);
          setBlocks(loadedBlocks);
          setSuppliers(Array.isArray(data.suppliers) ? data.suppliers : []);
          if (Array.isArray(data.low_stock_items)) setLowStockCount(data.low_stock_items.length);
          setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
          setAttendancePct(data.attendance_percentage ?? 0);
          setPresentToday(data.present_today ?? 0);
          setAbsentToday(data.absent_today ?? Math.max(0, loadedWorkers.length - (data.present_today ?? 0)));
          setTotalWorkersCount(data.total_workers ?? loadedWorkers.length);
          if (data.task_summary) setTaskSummary(data.task_summary);
          if (loadedBlocks.length > 0) setSelectedBlockToClear((prev) => prev || String(loadedBlocks[0].id));
          setLoadError("");
        } else {
          throw new Error(opsRes.reason?.message || "Unable to load operations dashboard.");
        }

        if (overviewRes.status === "fulfilled" && overviewRes.value.ok) {
          const ovData = await overviewRes.value.json().catch(() => null);
          if (active) setOverview(ovData);
        }
        if (distRes.status === "fulfilled" && active) setDiseaseDist(distRes.value);
        if (blockDiseaseRes.status === "fulfilled" && active) setDiseaseByBlock(blockDiseaseRes.value);
        if (yieldRes.status === "fulfilled" && active) setYieldReport(yieldRes.value);
      } catch (err) {
        if (active) setLoadError(err.message || "Unable to load manager dashboard.");
      } finally {
        if (active) setIsRefreshing(false);
      }
    }

    fetchDashboard();
    return () => { active = false; };
  }, [appliedDateRange, refreshTick]);

  const diseaseTrends = useMemo(
    () => (diseaseDist?.disease_distribution || []).filter((i) => !(i.disease_name || "").toLowerCase().includes("healthy")).slice(0, 5),
    [diseaseDist]
  );

  const affectedBlocks = useMemo(() => {
    return (diseaseByBlock?.blocks || [])
      .map((blk) => {
        const nonHealthy = (blk.diseases || []).filter((d) => !(d.disease_name || "").toLowerCase().includes("healthy"));
        return {
          ...blk,
          diseasedCount: nonHealthy.reduce((sum, d) => sum + (Number(d.frequency) || 0), 0),
          topDisease: nonHealthy[0]?.disease_name || null,
        };
      })
      .filter((blk) => blk.diseasedCount > 0)
      .sort((a, b) => b.diseasedCount - a.diseasedCount)
      .slice(0, 4);
  }, [diseaseByBlock]);

  const outOfStockCount = overview?.inventory_out_of_stock_count ?? 0;
  const lowOnlyCount = overview?.inventory_low_stock_count ?? Math.max(0, lowStockCount - outOfStockCount);

  const importantNotifications = useMemo(() => {
    const alerts = [];
    if (outOfStockCount > 0) alerts.push({ id: "notif-oos", severity: "danger", title: `${outOfStockCount} inventory item(s) out of stock`, detail: "Immediate restocking is required to prevent field delays.", actionLabel: "Open Inventory", target: "inventory" });
    if (lowOnlyCount > 0) alerts.push({ id: "notif-low", severity: "warning", title: `${lowOnlyCount} item(s) running below minimum stock`, detail: "Review stock alerts and schedule supplier replenishment.", actionLabel: "Check Alerts", target: "inventory" });
    if (taskSummary.overdue > 0) alerts.push({ id: "notif-overdue", severity: "danger", title: `${taskSummary.overdue} task(s) are overdue`, detail: "Follow up with assigned workers or adjust deadlines.", actionLabel: "View Tasks", target: "TaskManagement" });
    if (affectedBlocks.length > 0) alerts.push({ id: "notif-disease", severity: "warning", title: `${affectedBlocks.length} block(s) reported disease detections`, detail: `Top affected: ${affectedBlocks[0].block_name} (${affectedBlocks[0].topDisease || "Disease detected"}).`, actionLabel: "Block Health", target: "blockHealth" });
    return alerts;
  }, [outOfStockCount, lowOnlyCount, taskSummary.overdue, affectedBlocks]);

  return {
    loadError, isRefreshing, draftDateRange, setDraftDateRange, appliedDateRange, setAppliedDateRange,
    resetDateRange, triggerReload, workers, supervisors, blocks, suppliers, setLowStockCount,
    assignedTasks, attendancePct, presentToday, absentToday, totalWorkersCount, taskSummary,
    selectedBlockToClear, setSelectedBlockToClear, overview, diseaseTrends, affectedBlocks,
    totalDiseaseCount: overview?.estate_health_summary?.diseased_detections ?? diseaseDist?.diseased_detections ?? 0,
    totalScanCount: overview?.estate_health_summary?.detection_events ?? diseaseDist?.total_detections ?? 0,
    totalBlocksCount: overview?.total_blocks ?? blocks.length,
    activeWorkersCount: overview?.total_active_workers ?? workers.filter((w) => w.status === "Active").length,
    outOfStockCount, lowOnlyCount, yieldReport, importantNotifications,
  };
}
