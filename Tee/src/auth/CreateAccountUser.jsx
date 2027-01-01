import { useState } from "react";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL } from "../services/authFetch.js";
import RegistrationOtpForm from "./components/users/RegistrationOtpForm.jsx";
import RegistrationFields from "./components/users/RegistrationFields.jsx";
import {
  INITIAL_REGISTER_FORM,
  validateRegistrationForm,
} from "./components/users/registrationValidation.js";

export default function CreateAccountUser({ onNavigate = () => {} }) {
  const [form, setForm] = useState(INITIAL_REGISTER_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpInfo, setOtpInfo] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    const v = validateRegistrationForm(form);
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
      if (!response.ok) { setSubmitError(data.detail || "Unable to create account. Please try again."); return; }
      setPendingEmail(data.email || form.email.trim().toLowerCase());
      setOtpCode("");
      setOtpInfo(data.message || "A 6-digit verification code has been sent to your email. Enter the code to create your account.");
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
    if (!/^\d{6}$/.test(code)) { setSubmitError("Please enter the 6-digit verification code sent to your email."); return; }
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail, otp: code }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setSubmitError(data.detail || "Invalid or expired verification code."); return; }
      setForm(INITIAL_REGISTER_FORM);
      setPendingEmail(""); setOtpCode(""); setOtpInfo("");
      setSubmitSuccess(data.message || "Your account has been created. Please wait for administrator approval — this may take some time.");
    } catch {
      setSubmitError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    setForm(INITIAL_REGISTER_FORM); setErrors({}); setSubmitError(""); setSubmitSuccess("");
    setPendingEmail(""); setOtpInfo(""); setOtpCode("");
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <main style={{ flex: 1, padding: "var(--space-8) var(--space-6)", maxWidth: 860, width: "100%", margin: "0 auto" }}>
        <h1 className="page-title text-center" style={{ textAlign: "center", marginBottom: "var(--space-8)", color: "var(--color-primary)" }}>
          Create account
        </h1>

        {pendingEmail ? (
          <RegistrationOtpForm
            pendingEmail={pendingEmail}
            otpInfo={otpInfo}
            submitError={submitError}
            otpCode={otpCode}
            setOtpCode={setOtpCode}
            isSubmitting={isSubmitting}
            onSubmit={handleVerifyOtp}
            onEditDetails={() => { setPendingEmail(""); setOtpCode(""); setOtpInfo(""); setSubmitError(""); }}
          />
        ) : (
          <form onSubmit={handleSubmit} className="flex-col" style={{ gap: "var(--space-5)" }}>
            {submitSuccess && (
              <div className="alert alert-success" style={{ padding: "var(--space-3)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
                <span>{submitSuccess}</span>
                <button type="button" className="btn-primary" style={{ padding: "6px 14px", fontSize: "var(--fs-xs)" }} onClick={() => onNavigate("login")}>
                  Back to Login
                </button>
              </div>
            )}
            {submitError && <div className="alert alert-danger" style={{ padding: "var(--space-3)" }}>{submitError}</div>}
            <RegistrationFields form={form} errors={errors} update={update} />
            <div className="flex-center gap-md" style={{ marginTop: "var(--space-4)" }}>
              <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ minWidth: 200, justifyContent: "center" }}>{isSubmitting ? "Submitting..." : "Submit"}</button>
              <button type="button" className="btn-secondary" style={{ minWidth: 200, justifyContent: "center" }} onClick={handleClear}>Clear</button>
              <button type="button" className="btn-danger" style={{ minWidth: 200, justifyContent: "center" }} onClick={() => onNavigate("workerLogin")}>Cancel</button>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
