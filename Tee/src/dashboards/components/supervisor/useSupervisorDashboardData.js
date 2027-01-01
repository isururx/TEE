import { useCallback, useEffect, useState } from "react";
import {
  getInitialGlobalDateRange,
  getPresetDateRange,
  saveGlobalDateRange,
} from "../../../analytics/globalDateRange.js";
import { API_BASE_URL, authFetch } from "../../../services/authFetch.js";

const EMPTY_ATTENDANCE = {
  total_workers: 0,
  present_today: 0,
  absent_today: 0,
  unmarked_today: 0,
  attendance_percentage: 0,
};
const EMPTY_TASKS = { total: 0, pending: 0, in_progress: 0, completed: 0, overdue: 0 };
const EMPTY_STOCK = { total: 0, out_of_stock_count: 0, low_stock_count: 0, items: [] };

export default function useSupervisorDashboardData() {
  const [loadError, setLoadError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [draftDateRange, setDraftDateRange] = useState(getInitialGlobalDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(getInitialGlobalDateRange);

  const [assignedBlocks, setAssignedBlocks] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState(EMPTY_ATTENDANCE);
  const [taskSummary, setTaskSummary] = useState(EMPTY_TASKS);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [diseaseAlerts, setDiseaseAlerts] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [inventoryAlerts, setInventoryAlerts] = useState(EMPTY_STOCK);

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
    const query = new URLSearchParams(appliedDateRange).toString();

    async function fetchSupervisorDashboard() {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/dashboard/supervisor?${query}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Unable to load supervisor dashboard data.");
        if (!active) return;
        setAssignedBlocks(Array.isArray(data.assigned_blocks) ? data.assigned_blocks : []);
        setWorkers(Array.isArray(data.workers) ? data.workers : []);
        if (data.attendance_summary) setAttendanceSummary(data.attendance_summary);
        if (data.task_summary) setTaskSummary(data.task_summary);
        setAssignedTasks(Array.isArray(data.assigned_tasks) ? data.assigned_tasks : []);
        setDiseaseAlerts(Array.isArray(data.disease_alerts) ? data.disease_alerts : []);
        setRecentActivities(Array.isArray(data.recent_activities) ? data.recent_activities : []);
        if (data.inventory_alerts) setInventoryAlerts(data.inventory_alerts);
        setLoadError("");
      } catch (err) {
        if (active) setLoadError(err.message || "Unable to load supervisor dashboard data.");
      } finally {
        if (active) setIsRefreshing(false);
      }
    }

    fetchSupervisorDashboard();
    return () => { active = false; };
  }, [appliedDateRange, refreshTick]);

  return {
    loadError,
    isRefreshing,
    draftDateRange,
    setDraftDateRange,
    appliedDateRange,
    setAppliedDateRange,
    resetDateRange,
    triggerReload,
    assignedBlocks,
    workers,
    attendanceSummary,
    taskSummary,
    assignedTasks,
    diseaseAlerts,
    recentActivities,
    inventoryAlerts,
  };
}
