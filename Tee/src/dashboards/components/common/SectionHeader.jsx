import { ArrowRight } from "lucide-react";

export default function SectionHeader({ icon: Icon, title, subtitle, actionLabel, onAction }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "var(--space-2)",
        marginBottom: "var(--space-4)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        {Icon && <Icon size={18} color="var(--color-primary)" />}
        <div>
          <h2
            style={{
              fontSize: "var(--fs-lg)",
              fontWeight: "var(--fw-semibold)",
              color: "var(--color-text-primary)",
              margin: 0,
            }}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-muted" style={{ fontSize: "var(--fs-xs)", margin: "2px 0 0" }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          className="btn-ghost"
          onClick={onAction}
          style={{
            fontSize: "var(--fs-xs)",
            color: "var(--color-primary)",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 8px",
          }}
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
