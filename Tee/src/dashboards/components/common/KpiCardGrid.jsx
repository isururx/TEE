export default function KpiCardGrid({ cards, onNavigate }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
        gap: "var(--space-4)",
      }}
    >
      {cards.map((card) => {
        const IconComp = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => (card.onClick ? card.onClick() : onNavigate?.(card.target))}
            className="card"
            style={{
              textAlign: "left",
              cursor: "pointer",
              padding: "var(--space-4) var(--space-5)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "var(--space-3)",
              transition: "transform var(--transition-fast), border-color var(--transition-fast)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.borderColor = "var(--color-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.borderColor = "var(--color-border)";
            }}
          >
            <div className="flex-between">
              <span style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "var(--color-text-secondary)" }}>
                {card.label}
              </span>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "var(--radius-md)",
                  background: card.bg,
                  color: card.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <IconComp size={18} />
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "var(--fs-2xl)",
                  fontWeight: "var(--fw-bold)",
                  color: "var(--color-text-primary)",
                  lineHeight: 1.15,
                }}
              >
                {card.value}
              </div>
              <div className="text-muted" style={{ fontSize: "11px", marginTop: 4 }}>
                {card.sub}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
