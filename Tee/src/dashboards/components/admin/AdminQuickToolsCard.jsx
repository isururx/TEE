import { BarChart3, Map, Package, Users } from "lucide-react";

const TOOLS = [
  { route: "analytics", label: "State Analytics", desc: "Estate overview", icon: BarChart3, color: "#1B5E20", bg: "#E8F5E9" },
  { route: "BlockManagement", label: "Block Management", desc: "Plantation blocks", icon: Map, color: "#2563EB", bg: "#DBEAFE" },
  { route: "inventory", label: "Inventory Overview", desc: "Stock & suppliers", icon: Package, color: "#D97706", bg: "#FEF3C7" },
  { route: "users", label: "User Management", desc: "Roles & approvals", icon: Users, color: "#7C3AED", bg: "#EDE9FE" },
];

export default function AdminQuickToolsCard({ onNavigate }) {
  return (
    <div className="card" style={{ padding: "var(--space-5)", borderRadius: "12px" }}>
      <div style={{ marginBottom: "12px" }}>
        <h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 600 }}>Admin Quick Tools</h3>
        <p style={{ margin: "2px 0 0 0", fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)" }}>
          Quick access to core admin modules
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {TOOLS.map((tool) => {
          const ToolIcon = tool.icon;
          return (
            <button
              key={tool.route}
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate(tool.route)}
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "10px",
                height: "auto",
                textAlign: "left",
                minWidth: 0,
              }}
            >
              <div style={{ width: 30, height: 30, borderRadius: "8px", background: tool.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <ToolIcon size={15} color={tool.color} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: "var(--fs-xs)", color: "var(--color-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {tool.label}
                </div>
                <div style={{ fontSize: "11px", color: "var(--color-text-secondary)", fontWeight: 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {tool.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
