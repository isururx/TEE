import { BarChart3, Camera, CheckSquare, Clock, Package } from "lucide-react";

export const INITIAL_MOBILE_WORKERS = [
  { id: "W001", name: "Sunil Shantha", role: "Field Worker", block: "Block A01", status: "Active" },
  { id: "W002", name: "Kamal Perera", role: "Supervisor", block: "Block A03", status: "Active" },
  { id: "W003", name: "Nimal Siripala", role: "Field Worker", block: "Block B02", status: "Active" },
  { id: "W004", name: "Saman Kumara", role: "Field Worker", block: "Block C01", status: "On Leave" },
];

export const INITIAL_MOBILE_SUPPLIERS = [
  { id: "SUP-01", name: "AgroChem Lanka Ltd", category: "Fungicides & Pesticides", contact: "+94 77 123 4567" },
  { id: "SUP-02", name: "GreenCare Fertilizer Corp", category: "NPK & Fertilizers", contact: "+94 71 987 6543" },
  { id: "SUP-03", name: "Ceylon Estate Supplies", category: "Tools & Gear", contact: "+94 81 222 3344" },
];

export const INITIAL_MOBILE_TASKS = [
  { id: "TSK-101", title: "Sector A03 Blister Blight Spraying", assignee: "Kamal Perera", role: "Supervisor", progress: 75, priority: "High" },
  { id: "TSK-102", title: "Block B Morning Harvest Audit", assignee: "Sunil Shantha", role: "Worker", progress: 40, priority: "Medium" },
  { id: "TSK-103", title: "Soil Moisture Inspection", assignee: "Saman Kumara", role: "Worker", progress: 90, priority: "Low" },
];

export const MOBILE_PILL_BTN_STYLE = {
  justifyContent: "flex-start",
  width: "100%",
  minHeight: "42px",
  borderRadius: "var(--radius-full)",
  fontSize: "var(--fs-xs)",
  background: "#EBF6EC",
  border: "1px solid #C8E6C9",
  color: "#111827",
};

export function buildManagerMobileShortcuts(lowStockCount, taskCount) {
  return [
    { id: "detection", label: "Disease Detection", icon: Camera, color: "var(--color-primary)", badge: "AI Ready" },
    { id: "inventory", label: "Inventory", icon: Package, color: "#2563EB", badge: `${lowStockCount} Low` },
    { id: "analytics", label: "State Analytics", icon: BarChart3, color: "#7C3AED", badge: "Live" },
    { id: "tasks", label: "Task Management", icon: CheckSquare, color: "#D97706", badge: `${taskCount} Active` },
    { id: "attendance", label: "Attendance Tracking", icon: Clock, color: "#059669", badge: "94%" },
  ];
}
