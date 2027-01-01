import { Calendar, Download, ShieldCheck } from "lucide-react";

export default function DashboardBanner({
  title,
  subtitle,
  scopeLabel,
  exportLabel,
  exportBusy = false,
  onExport,
}) {
  return (
    <section
      className="card"
      style={{
        background: "linear-gradient(135deg, #EDF7ED 0%, #D8EED9 100%)",
        border: "1px solid #BFE0C1",
        padding: "var(--space-5) var(--space-6)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "var(--space-4)",
      }}
    >
      <div>
        <h1
          style={{
            fontSize: "var(--fs-2xl)",
            fontWeight: "var(--fw-bold)",
            color: "#111827",
            letterSpacing: "-0.02em",
            margin: 0,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontSize: "var(--fs-sm)",
            fontWeight: "var(--fw-medium)",
            color: "#1B5E20",
            margin: "4px 0 0 0",
          }}
        >
          {subtitle}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div
          className="status-chip"
          style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}
        >
          <ShieldCheck size={14} color="var(--color-primary)" />
          <span>{scopeLabel}</span>
        </div>
        <div
          className="status-chip"
          style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}
        >
          <Calendar size={14} color="#374151" />
          <span>
            {new Date().toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
        {exportLabel && onExport && (
          <button
            type="button"
            className="btn-secondary"
            disabled={exportBusy}
            onClick={onExport}
            style={{
              background: "#FFFFFF",
              borderColor: "#A5D6A7",
              color: "#1B5E20",
              padding: "6px 12px",
              fontSize: "var(--fs-xs)",
            }}
          >
            <Download size={14} />
            <span>{exportLabel}</span>
          </button>
        )}
      </div>
    </section>
  );
}
