import { BarChart3, Camera, CheckSquare, Clock, Package } from "lucide-react";

export const SUPERVISOR_MOBILE_PILL_STYLE = {
  justifyContent: "flex-start",
  width: "100%",
  minHeight: "42px",
  borderRadius: "var(--radius-full)",
  fontSize: "var(--fs-xs)",
  background: "#EBF6EC",
  border: "1px solid #C8E6C9",
  color: "#111827",
};

export function buildSupervisorMobileShortcuts(lowStockCount, taskCount) {
  return [
    { id: "detection", label: "Disease Detection", icon: Camera, color: "var(--color-primary)", badge: "AI Ready" },
    { id: "inventory", label: "Inventory", icon: Package, color: "#2563EB", badge: `${lowStockCount} Low` },
    { id: "analytics", label: "State Analytics", icon: BarChart3, color: "#7C3AED", badge: "Live" },
    { id: "tasks", label: "Task Management", icon: CheckSquare, color: "#D97706", badge: `${taskCount} Active` },
    { id: "attendance", label: "Attendance Tracking", icon: Clock, color: "#059669", badge: "96%" },
  ];
}
