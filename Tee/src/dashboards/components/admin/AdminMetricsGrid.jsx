import { Activity, AlertTriangle, CheckCircle2, Map, ShieldCheck, Users } from "lucide-react";

export default function AdminMetricsGrid({ metricsData }) {
  const pendingCount = Number(metricsData.pending_approvals) || 0;
  const systemMetrics = [
    { label: "Active Users", value: String(metricsData.active_users), icon: Users, color: "#1B5E20", iconBg: "#E8F5E9", change: "Live DB count" },
    { label: "Total Users", value: String(metricsData.total_users), icon: CheckCircle2, color: "#0F766E", iconBg: "#CCFBF1", change: "All registered accounts" },
    { label: "Estate Managers", value: String(metricsData.estate_managers), icon: ShieldCheck, color: "#2563EB", iconBg: "#DBEAFE", change: "Active managers" },
    { label: "Supervisors", value: String(metricsData.supervisors), icon: Map, color: "#D97706", iconBg: "#FEF3C7", change: `${metricsData.total_blocks} plantation blocks` },
    { label: "Field Workers", value: String(metricsData.field_workers), icon: Activity, color: "#16A34A", iconBg: "#DCFCE7", change: "Active field staff" },
    {
      label: "Pending Approvals",
      value: String(metricsData.pending_approvals),
      icon: AlertTriangle,
      color: pendingCount > 0 ? "#DC2626" : "#6B7280",
      iconBg: pendingCount > 0 ? "#FEE2E2" : "#F3F4F6",
      change: pendingCount > 0 ? "Requires admin review" : "All caught up",
      highlight: pendingCount > 0,
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
        gap: "var(--space-3)",
        marginBottom: "var(--space-6)",
      }}
    >
      {systemMetrics.map((m) => {
        const Icon = m.icon;
        return (
          <div
            key={m.label}
            className="card"
            style={{
              padding: "16px",
              borderRadius: "12px",
              borderTop: `3px solid ${m.color}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "8px",
              minWidth: 0,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "11px", color: "var(--color-text-secondary)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em", lineHeight: 1.25 }}>
                {m.label}
              </span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: m.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={16} color={m.color} />
              </div>
            </div>
            <div style={{ fontSize: "var(--fs-2xl)", fontWeight: 700, color: "var(--color-text-primary)", lineHeight: 1.15, fontVariantNumeric: "tabular-nums" }}>
              {m.value}
            </div>
            <div style={{ fontSize: "11px", fontWeight: m.highlight ? 600 : 500, color: m.highlight ? "#DC2626" : "var(--color-text-secondary)" }}>
              {m.change}
            </div>
          </div>
        );
      })}
    </div>
  );
}
