import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, User } from "lucide-react";
import { cardInputStyle, cardInputWrapStyle, cardLabelStyle } from "./loginStyles.js";

export default function LoginFormPanel({
  username,
  password,
  showPassword,
  error,
  successMessage,
  isLoading,
  onUsernameChange,
  onPasswordChange,
  onTogglePassword,
  onForgotPassword,
  onSubmit,
}) {
  return (
    <form onSubmit={onSubmit} className="flex-col" style={{ textAlign: "left", gap: "var(--space-4)" }}>
      {successMessage && (
        <div className="alert alert-success" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
          <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label style={cardLabelStyle}>Username or Email</label>
        <div style={cardInputWrapStyle}>
          <User size={16} style={{ color: "#6B7280", flexShrink: 0 }} />
          <input
            type="text"
            autoComplete="username"
            placeholder="Enter your username or email"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            style={cardInputStyle}
          />
        </div>
      </div>

      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
          <label style={{ ...cardLabelStyle, marginBottom: 0 }}>Password</label>
          <button
            type="button"
            onClick={onForgotPassword}
            style={{
              background: "none",
              border: "none",
              color: "var(--color-primary)",
              cursor: "pointer",
              fontSize: "var(--fs-xs)",
              fontWeight: "var(--fw-semibold)",
              padding: 0,
            }}
          >
            Forgot password?
          </button>
        </div>
        <div style={cardInputWrapStyle}>
          <Lock size={16} style={{ color: "#6B7280", flexShrink: 0 }} />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            style={cardInputStyle}
          />
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              display: "flex",
              alignItems: "center",
              color: "#6B7280",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary"
        style={{ width: "100%", justifyContent: "center", marginTop: "var(--space-2)" }}
      >
        {isLoading ? "Logging in..." : "Login"} <ArrowRight size={16} />
      </button>
    </form>
  );
}
