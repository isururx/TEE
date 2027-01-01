import { Eye, EyeOff } from "lucide-react";

export default function PasswordVisibilityInput({
  id,
  value,
  onChange,
  show,
  onToggle,
  placeholder,
  autoComplete = "new-password",
  required = true,
  inputStyle,
}) {
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <input
        id={id}
        type={show ? "text" : "password"}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...inputStyle, paddingRight: 40 }}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute",
          right: 12,
          background: "none",
          border: "none",
          padding: 4,
          display: "flex",
          alignItems: "center",
          color: "#6B7280",
          cursor: "pointer",
        }}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}
