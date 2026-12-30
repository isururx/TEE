import { Users, UserCheck, UserX } from "lucide-react";

const CARDS = [
  { key: "all", label: "Total Users", field: "total", color: "var(--color-primary)", Icon: Users, valueColor: undefined },
  { key: "active", label: "Active Users", field: "active", color: "#16A34A", Icon: UserCheck, valueColor: "#16A34A" },
  { key: "pending", label: "Pending Users", field: "pending", color: "#D97706", Icon: UserX, valueColor: "#D97706" },
  { key: "hold", label: "Hold Users", field: "hold", color: "#EA580C", Icon: UserX, valueColor: "#EA580C" },
  { key: "deactivated", label: "Deactivated Users", field: "deactivated", color: "#DC2626", Icon: UserX, valueColor: "#DC2626" },
];

export default function UserSummaryCards({ summary, onSelectStatus }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "var(--space-4)",
      }}
    >
      {CARDS.map(({ key, label, field, color, Icon, valueColor }) => (
        <div
          key={key}
          className="card"
          style={{
            padding: "var(--space-4)",
            cursor: "pointer",
            borderRadius: "12px",
            borderTop: `3px solid ${color}`,
          }}
          onClick={() => onSelectStatus(key)}
        >
          <div className="flex-between">
            <span className="text-muted" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              {label}
            </span>
            <Icon size={20} color={color} />
          </div>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, marginTop: 6, color: valueColor }}>
            {summary[field]}
          </div>
        </div>
      ))}
    </div>
  );
}
