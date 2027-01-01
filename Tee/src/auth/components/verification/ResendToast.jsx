import { CheckCircle2, X } from "lucide-react";

export default function ResendToast({ message, onClose }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        top: 24,
        right: 24,
        zIndex: 1100,
        display: "flex",
        alignItems: "center",
        gap: "10px",
        maxWidth: 380,
        padding: "12px 16px",
        borderRadius: "12px",
        background: "#ECFDF5",
        border: "1px solid #86EFAC",
        color: "#166534",
        boxShadow: "0 10px 25px rgba(22, 101, 52, 0.16)",
        fontSize: "var(--fs-sm)",
        fontWeight: "var(--fw-medium)",
      }}
    >
      <CheckCircle2 size={18} style={{ flexShrink: 0, color: "#16A34A" }} />
      <span style={{ flex: 1 }}>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close popup"
        style={{
          background: "none",
          border: "none",
          padding: 2,
          display: "flex",
          alignItems: "center",
          color: "#166534",
          cursor: "pointer",
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
