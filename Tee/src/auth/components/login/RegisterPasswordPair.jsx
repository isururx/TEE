import { Eye, EyeOff, Lock } from "lucide-react";
import { cardInputStyle, cardLabelStyle } from "./loginStyles.js";

const REQUIRED = <span style={{ color: "#DC2626", marginLeft: 2 }}>*</span>;

export function FieldError({ message }) {
  if (!message) return null;
  return (
    <div style={{ color: "#EF4444", fontSize: "0.75rem", marginTop: "4px", paddingLeft: "10px" }}>
      {message}
    </div>
  );
}

function EyeToggle({ show, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Hide password" : "Show password"}
      title={show ? "Hide password" : "Show password"}
      style={{
        background: "none", border: "none", padding: 0, display: "flex",
        alignItems: "center", color: "#6B7280", cursor: "pointer", flexShrink: 0,
      }}
    >
      {show ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  );
}

export function RegisterPasswordPair({
  registerForm,
  registerFieldErrors,
  showRegPassword,
  showRegRepeatPassword,
  onTogglePassword,
  onToggleRepeatPassword,
  onUpdateField,
  wrapStyle,
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
      <div>
        <label style={cardLabelStyle}>Password{REQUIRED}</label>
        <div style={wrapStyle("password")}>
          <Lock size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
          <input
            type={showRegPassword ? "text" : "password"}
            placeholder="Min 6 chars"
            value={registerForm.password}
            onChange={onUpdateField("password")}
            style={cardInputStyle}
          />
          <EyeToggle show={showRegPassword} onToggle={onTogglePassword} />
        </div>
        <FieldError message={registerFieldErrors.password} />
      </div>
      <div>
        <label style={cardLabelStyle}>Repeat Password{REQUIRED}</label>
        <div style={wrapStyle("repeatPassword")}>
          <Lock size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
          <input
            type={showRegRepeatPassword ? "text" : "password"}
            placeholder="Repeat password"
            value={registerForm.repeatPassword}
            onChange={onUpdateField("repeatPassword")}
            style={cardInputStyle}
          />
          <EyeToggle show={showRegRepeatPassword} onToggle={onToggleRepeatPassword} />
        </div>
        <FieldError message={registerFieldErrors.repeatPassword} />
      </div>
    </div>
  );
}
