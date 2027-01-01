import React from "react";
import {
  ClipboardList,
  Camera,
  User,
  Leaf,
} from "lucide-react";

export default function WorkerSidebar({
  activeItem = "myTasks",
  onNavigate = () => {},
  isOpen = false,
}) {
  const sections = [
    {
      label: "Field Work",
      items: [
        { key: "myTasks", label: "My Tasks", icon: ClipboardList },
        { key: "detection", label: "Scan Leaf", icon: Camera },
      ],
    },
  ];

  return (
    <aside
      className={`sidebar${isOpen ? " is-open" : ""}`}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        maxHeight: "100vh",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "var(--space-2) var(--space-6) var(--space-4)",
          borderBottom: "1px solid var(--color-border)",
          marginBottom: "var(--space-2)",
        }}
      >
        <span
          className="badge badge-info"
          style={{
            fontSize: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            fontWeight: 600,
          }}
        >
          Field Worker
        </span>
      </div>

      <nav
        style={{
          flex: 1,
          overflowY: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          paddingBottom: "var(--space-6)",
        }}
        className="hide-scrollbar"
      >
        <style>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        {sections.map((section) => (
          <div key={section.label} style={{ marginBottom: "var(--space-3)" }}>
            <div className="sidebar-section-label" style={{ padding: "var(--space-2) var(--space-6)", fontSize: "0.7rem" }}>
              {section.label}
            </div>
            {section.items.map(({ key, label, icon: Icon }) => {
              const active = activeItem === key;
              return (
                <div
                  key={key}
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate(key)}
                  onKeyDown={(e) => e.key === "Enter" && onNavigate(key)}
                  className={`sidebar-link${active ? " nav-active" : ""}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-3)",
                    padding: "var(--space-2) var(--space-6)",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <Icon className="icon" size={18} />
                  <span style={{ fontSize: "0.875rem" }}>{label}</span>
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
