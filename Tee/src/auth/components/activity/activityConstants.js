import { Calendar, Layers, Shield, Users } from "lucide-react";

export const PAGE_SIZE = 10;

export const ACTION_BADGE = {
  update: { bg: "#DBEAFE", color: "#1D4ED8" },
  create: { bg: "#D1FAE5", color: "#065F46" },
  approve: { bg: "#D1FAE5", color: "#065F46" },
  login: { bg: "#FEE2E2", color: "#DC2626" },
  logout: { bg: "#F3F4F6", color: "#6B7280" },
  delete: { bg: "#FEE2E2", color: "#DC2626" },
  export: { bg: "#EDE9FE", color: "#7C3AED" },
};

export const ROLE_BADGE = {
  Admin: { bg: "#D1FAE5", color: "#065F46" },
  Manager: { bg: "#DBEAFE", color: "#1D4ED8" },
  Supervisor: { bg: "#EDE9FE", color: "#7C3AED" },
  Worker: { bg: "#FEF3C7", color: "#92400E" },
};

export const STATS = [
  { label: "Total Activities", sub: "All time", icon: Layers, iconBg: "#F0F0FF", iconColor: "#6366F1" },
  { label: "Today's Activities", sub: "Today", icon: Calendar, iconBg: "#EFF6FF", iconColor: "#3B82F6" },
  { label: "Active Users", sub: "Currently online", icon: Users, iconBg: "var(--color-hover-green)", iconColor: "var(--color-primary)" },
  { label: "Failed / Suspicious", sub: "Today", icon: Shield, iconBg: "#FEF2F2", iconColor: "var(--color-danger)" },
];
