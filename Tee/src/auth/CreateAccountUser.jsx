import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL } from "../services/authFetch.js";
import {
  validateAddress,
  validateDob,
  validateEmail,
  validatePersonName,
  validatePhone,
  validateUsername,
} from "../services/validators.js";

const initialForm = {
  username: "",
  email: "",
  firstName: "",
  lastName: "",
  nic: "",
  address: "",
  dob: "",
  role: "Worker",
  phone1: "",
  phone2: "",
  password: "",
  repeatPassword: "",
};

/* Reusable Form Field Component defined outside the parent to preserve input focus across renders */
function InputField({ label, field, type = "text", placeholder, value, onChange, error }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label className="form-label">{label}</label>
      <input
        type={type}
        className={`input-primary ${error ? "input-invalid" : ""}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

/**
 * CreateAccountUser
 * "Create account" page for new user registration.
 * Matches the reference wireframe: top navbar, centered form card, and footer.
 * Fully styled with index.css classes and design tokens.
 *
 * Props:
 *  - onNavigate: (pageKey: string) => void
 */
export default function CreateAccountUser({ onNavigate = () => { } }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpInfo, setOtpInfo] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ---- helpers ---- */
  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    const usernameErr = validateUsername(form.username, "Username");
    if (usernameErr) e.username = usernameErr;

    const emailErr = validateEmail(form.email);
    if (emailErr) e.email = emailErr;

    const firstErr = validatePersonName(form.firstName, "First name", true);
    if (firstErr) e.firstName = firstErr;

    const lastErr = validatePersonName(form.lastName, "Last name", true);
    if (lastErr) e.lastName = lastErr;

    const nicTrimmed = (form.nic || "").trim();
    if (!nicTrimmed) e.nic = "NIC is required";
    else if (!/^\d{12}$/.test(nicTrimmed)) e.nic = "NIC must be exactly 12 digits (numbers only)";

    const addrErr = validateAddress(form.address, true);
    if (addrErr) e.address = addrErr;

    const dobErr = validateDob(form.dob, true, 16);
    if (dobErr) e.dob = dobErr;

    const phoneErr = validatePhone(form.phone1, true);
    if (phoneErr) e.phone1 = phoneErr;

    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Password must be at least 6 characters";

    if (form.password !== form.repeatPassword) e.repeatPassword = "Passwords do not match";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username.trim(),
          email: form.email.trim(),
          first_name: form.firstName.trim(),
          last_name: form.lastName.trim(),
          nic: form.nic.trim(),
          address: form.address.trim(),
          dob: form.dob,
          role: form.role,
          phone_num: form.phone1.trim(),
          password: form.password,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSubmitError(data.detail || "Unable to create account. Please try again.");
        return;
      }
      setPendingEmail(data.email || form.email.trim().toLowerCase());
      setOtpCode("");
      setOtpInfo(
        data.message ||
          "A 6-digit verification code has been sent to your email. Enter the code to create your account."
      );
    } catch {
      setSubmitError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setSubmitError("");
    const code = otpCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setSubmitError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail, otp: code }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSubmitError(data.detail || "Invalid or expired verification code.");
        return;
      }
      setForm(initialForm);
      setPendingEmail("");
      setOtpCode("");
      setOtpInfo("");
      setSubmitSuccess(
        data.message ||
          "Your account has been created. Please wait for administrator approval — this may take some time."
      );
    } catch {
      setSubmitError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    setForm(initialForm);
    setErrors({});
    setSubmitError("");
    setSubmitSuccess("");
    setPendingEmail("");
    setOtpInfo("");
    setOtpCode("");
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      {/* ---- Main Form Content ---- */}
      <main style={{ flex: 1, padding: "var(--space-8) var(--space-6)", maxWidth: 860, width: "100%", margin: "0 auto" }}>
        
        <h1
          className="page-title text-center"
          style={{
            textAlign: "center",
            marginBottom: "var(--space-8)",
            color: "var(--color-primary)",
          }}
        >
          Create account
        </h1>

        {pendingEmail ? (
          <form onSubmit={handleVerifyOtp} className="card flex-col" style={{ gap: "var(--space-4)", padding: "var(--space-6)" }}>
            {otpInfo && (
              <div className="alert alert-info" style={{ padding: "var(--space-3)" }}>
                {otpInfo}
              </div>
            )}
            {submitError && (
              <div className="alert alert-danger" style={{ padding: "var(--space-3)" }}>
                {submitError}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">6-Digit Email OTP ({pendingEmail})</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="input-primary"
                placeholder="Enter 6-digit code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            </div>
            <div className="flex-center gap-md">
              <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ minWidth: 220, justifyContent: "center" }}>
                {isSubmitting ? "Verifying..." : "Verify Email & Create Account"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setPendingEmail("");
                  setOtpCode("");
                  setOtpInfo("");
                  setSubmitError("");
                }}
              >
                Edit Details
              </button>
            </div>
          </form>
        ) : (
        <form onSubmit={handleSubmit} className="flex-col" style={{ gap: "var(--space-5)" }}>
          {submitSuccess && (
            <div className="alert alert-success" style={{ padding: "var(--space-3)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
              <span>{submitSuccess}</span>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: "6px 14px", fontSize: "var(--fs-xs)" }}
                onClick={() => onNavigate("login")}
              >
                Back to Login
              </button>
            </div>
          )}

          {submitError && (
            <div className="alert alert-danger" style={{ padding: "var(--space-3)" }}>
              {submitError}
            </div>
          )}

          {/* Row 1: Username + Email — side by side */}
          <div className="grid-2">
            <InputField
              label="Username"
              field="username"
              placeholder="Enter your username"
              value={form.username}
              onChange={update("username")}
              error={errors.username}
            />
            <InputField
              label="Email"
              field="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={update("email")}
              error={errors.email}
            />
          </div>

          {/* Row 2: First name + Last Name — side by side */}
          <div className="grid-2">
            <InputField
              label="First name"
              field="firstName"
              placeholder="Enter first name"
              value={form.firstName}
              onChange={update("firstName")}
              error={errors.firstName}
            />
            <InputField
              label="Last Name"
              field="lastName"
              placeholder="Enter last name"
              value={form.lastName}
              onChange={update("lastName")}
              error={errors.lastName}
            />
          </div>

          {/* Row 3: NIC — full width */}
          <InputField
            label="NIC"
            field="nic"
            placeholder="Enter NIC number"
            value={form.nic}
            onChange={update("nic")}
            error={errors.nic}
          />

          {/* Row 4: Address — full width */}
          <InputField
            label="Address"
            field="address"
            placeholder="Enter your address"
            value={form.address}
            onChange={update("address")}
            error={errors.address}
          />

          {/* Row 5: Date of birthday + Role — side by side */}
          <div className="grid-2">
            <InputField
              label="Date of birthday"
              field="dob"
              type="date"
              placeholder=""
              value={form.dob}
              onChange={update("dob")}
              error={errors.dob}
            />
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Role</label>
              <select
                className="input-primary"
                value={form.role}
                onChange={update("role")}
              >
                <option value="Worker">Worker</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          {/* Row 6: Phone Number + Phone number 2 — side by side */}
          <div className="grid-2">
            <InputField
              label="Phone Number"
              field="phone1"
              type="tel"
              placeholder="Enter phone number"
              value={form.phone1}
              onChange={update("phone1")}
              error={errors.phone1}
            />
            <InputField
              label="Phone number 2"
              field="phone2"
              type="tel"
              placeholder="Optional"
              value={form.phone2}
              onChange={update("phone2")}
              error={errors.phone2}
            />
          </div>

          {/* Row 7: Password + Repeat Password — side by side */}
          <div className="grid-2">
            <InputField
              label="Password"
              field="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={update("password")}
              error={errors.password}
            />
            <InputField
              label="Repeat Password"
              field="repeatPassword"
              type="password"
              placeholder="••••••••"
              value={form.repeatPassword}
              onChange={update("repeatPassword")}
              error={errors.repeatPassword}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex-center gap-md" style={{ marginTop: "var(--space-4)" }}>
            <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ minWidth: 200, justifyContent: "center" }}>
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
            <button type="button" className="btn-secondary" style={{ minWidth: 200, justifyContent: "center" }} onClick={handleClear}>
              Clear
            </button>
            <button type="button" className="btn-danger" style={{ minWidth: 200, justifyContent: "center" }} onClick={() => onNavigate("workerLogin")}>
              Cancel
            </button>
          </div>
        </form>
        )}
      </main>

      {/* ---- Footer ---- */}
      <Footer />
    </div>
  );
}
