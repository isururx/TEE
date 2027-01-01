export default function QuickAccessGrid({ actions, minWidth = 165 }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit, minmax(${minWidth}px, 1fr))`,
        gap: "var(--space-4)",
      }}
    >
      {actions.map((act) => {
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
  );
}
