import {
  AlertCircle,
  Calendar,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Shield,
  User,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { cardInputStyle, cardInputWrapStyle, cardLabelStyle } from "./loginStyles.js";
import { FieldError, RegisterPasswordPair } from "./RegisterPasswordPair.jsx";

const REQUIRED = <span style={{ color: "#DC2626", marginLeft: 2 }}>*</span>;

export default function RegisterFormPanel({
  registerForm,
  registerError,
  registerFieldErrors,
  showRegPassword,
  showRegRepeatPassword,
  isRegistering,
  onTogglePassword,
  onToggleRepeatPassword,
  onUpdateField,
  onClear,
  onSubmit,
}) {
  const [isSubmitHovered, setIsSubmitHovered] = useState(false);
  const [isClearHovered, setIsClearHovered] = useState(false);
  const wrapStyle = (field) =>
    registerFieldErrors[field] ? { ...cardInputWrapStyle, border: "1.5px solid #F87171" } : cardInputWrapStyle;
  const gridStyle = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" };

  return (
    <form onSubmit={onSubmit} noValidate className="flex-col" style={{ textAlign: "left", gap: "var(--space-3)" }}>
      {registerError && (
        <div className="alert alert-danger" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{registerError}</span>
        </div>
      )}

      <div style={gridStyle}>
        <div>
          <label style={cardLabelStyle}>Username{REQUIRED}</label>
          <div style={wrapStyle("username")}>
            <User size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <input type="text" placeholder="Username" value={registerForm.username} onChange={onUpdateField("username")} style={cardInputStyle} />
          </div>
          <FieldError message={registerFieldErrors.username} />
        </div>
        <div>
          <label style={cardLabelStyle}>Email{REQUIRED}</label>
          <div style={wrapStyle("email")}>
            <Mail size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <input type="email" placeholder="Email address" value={registerForm.email} onChange={onUpdateField("email")} style={cardInputStyle} />
          </div>
          <FieldError message={registerFieldErrors.email} />
        </div>
      </div>

      <div style={gridStyle}>
        <div>
          <label style={cardLabelStyle}>First Name</label>
          <div style={cardInputWrapStyle}>
            <input type="text" placeholder="First name" value={registerForm.firstName} onChange={onUpdateField("firstName")} style={cardInputStyle} />
          </div>
        </div>
        <div>
          <label style={cardLabelStyle}>Last Name</label>
          <div style={cardInputWrapStyle}>
            <input type="text" placeholder="Last name" value={registerForm.lastName} onChange={onUpdateField("lastName")} style={cardInputStyle} />
          </div>
        </div>
      </div>

      <div style={gridStyle}>
        <div>
          <label style={cardLabelStyle}>NIC{REQUIRED}</label>
          <div style={wrapStyle("nic")}>
            <CreditCard size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <input type="text" placeholder="12-digit NIC number" value={registerForm.nic} onChange={onUpdateField("nic")} style={cardInputStyle} />
          </div>
          <FieldError message={registerFieldErrors.nic} />
        </div>
        <div>
          <label style={cardLabelStyle}>Date of Birth</label>
          <div style={cardInputWrapStyle}>
            <Calendar size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <input type="date" value={registerForm.dob} onChange={onUpdateField("dob")} style={cardInputStyle} />
          </div>
        </div>
      </div>

      <div style={gridStyle}>
        <div>
          <label style={cardLabelStyle}>Phone Number{REQUIRED}</label>
          <div style={wrapStyle("phone1")}>
            <Phone size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <input type="tel" placeholder="07XXXXXXXX" value={registerForm.phone1} onChange={onUpdateField("phone1")} style={cardInputStyle} />
          </div>
          <FieldError message={registerFieldErrors.phone1} />
        </div>
        <div>
          <label style={cardLabelStyle}>Address</label>
          <div style={cardInputWrapStyle}>
            <MapPin size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <input type="text" placeholder="Your address" value={registerForm.address} onChange={onUpdateField("address")} style={cardInputStyle} />
          </div>
        </div>
      </div>

      <div style={gridStyle}>
        <div>
          <label style={cardLabelStyle}>Role Type{REQUIRED}</label>
          <div style={wrapStyle("role")}>
            <Shield size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <select value={registerForm.role} onChange={onUpdateField("role")} style={{ ...cardInputStyle, cursor: "pointer" }} aria-label="Role Type">
              <option value="">Select role</option>
              <option value="Worker">Worker</option>
              <option value="Supervisor">Supervisor</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <FieldError message={registerFieldErrors.role} />
        </div>
        <div>
          <label style={cardLabelStyle}>Gender</label>
          <div style={cardInputWrapStyle}>
            <User size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
            <select value={registerForm.gender} onChange={onUpdateField("gender")} style={{ ...cardInputStyle, cursor: "pointer" }} aria-label="Gender">
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>
      </div>

      <RegisterPasswordPair
        registerForm={registerForm}
        registerFieldErrors={registerFieldErrors}
        showRegPassword={showRegPassword}
        showRegRepeatPassword={showRegRepeatPassword}
        onTogglePassword={onTogglePassword}
        onToggleRepeatPassword={onToggleRepeatPassword}
        onUpdateField={onUpdateField}
        wrapStyle={wrapStyle}
      />

      <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
        <button
          type="submit"
          disabled={isRegistering}
          onMouseEnter={() => setIsSubmitHovered(true)}
          onMouseLeave={() => setIsSubmitHovered(false)}
          className="btn-primary"
          style={{
            flex: 1, justifyContent: "center", cursor: isRegistering ? "not-allowed" : "pointer",
            transform: isSubmitHovered && !isRegistering ? "translateY(-2px)" : "translateY(0)",
            boxShadow: isSubmitHovered && !isRegistering ? "0 4px 12px rgba(27, 94, 32, 0.22)" : "none",
            transition: "all 150ms ease",
          }}
        >
          {isRegistering ? "Sending OTP..." : "Create Account"} <UserPlus size={16} />
        </button>
        <button
          type="button"
          disabled={isRegistering}
          onClick={onClear}
          onMouseEnter={() => setIsClearHovered(true)}
          onMouseLeave={() => setIsClearHovered(false)}
          className="btn-secondary"
          style={{
            flex: 1, justifyContent: "center",
            background: isClearHovered ? "#C8E6C9" : "#E8F5E9",
            borderColor: isClearHovered ? "#66BB6A" : "#A5D6A7",
            color: "#1B5E20", cursor: isRegistering ? "not-allowed" : "pointer",
            transform: isClearHovered && !isRegistering ? "translateY(-2px)" : "translateY(0)",
            boxShadow: isClearHovered && !isRegistering ? "0 4px 12px rgba(27, 94, 32, 0.16)" : "none",
            transition: "all 150ms ease",
          }}
        >
          <RotateCcw size={15} /> Clear
        </button>
      </div>
    </form>
  );
}
