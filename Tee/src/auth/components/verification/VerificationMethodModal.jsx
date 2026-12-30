import { Mail, Smartphone, X } from "lucide-react";

export default function VerificationMethodModal({
  isOpen,
  email,
  maskedPhone,
  verificationMethod,
  onSelectMethod,
  onClose,
}) {
  if (!isOpen) return null;

  const methods = [
    {
      id: "email",
      label: "Email Verification",
      detail: `Send code to ${localStorage.getItem("verification_email") || email}`,
      icon: Mail,
    },
    {
      id: "sms",
      label: "SMS Verification",
      detail: `Send code to ${maskedPhone || localStorage.getItem("verification_phone") || "your registered phone"}`,
      icon: Smartphone,
    },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2 className="section-title" style={{ margin: 0 }}>
            Choose Verification Method
          </h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="flex-col gap-sm" style={{ padding: "var(--space-2) 0 var(--space-4)" }}>
          {methods.map(({ id, label, detail, icon: Icon }) => {
            const isSelected = verificationMethod === id;
            return (
              <label
                key={id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-3)",
                  padding: "var(--space-3) var(--space-4)",
                  borderRadius: "var(--radius-md)",
                  border: isSelected ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                  background: isSelected ? "var(--color-hover-green)" : "var(--color-card)",
                  cursor: "pointer",
                  transition: "all var(--transition-fast)",
                }}
              >
                <input
                  type="radio"
                  name="method"
                  value={id}
                  className="radio-primary"
                  checked={isSelected}
                  onChange={() => onSelectMethod(id, label)}
                />
                <Icon size={18} color={isSelected ? "var(--color-primary)" : "var(--color-text-secondary)"} />
                <div>
                  <div
                    style={{
                      fontWeight: isSelected ? "var(--fw-semibold)" : "var(--fw-medium)",
                      fontSize: "var(--fs-sm)",
                      color: "var(--color-text-primary)",
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", marginTop: 2 }}>
                    {detail}
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
