import { useEffect, useRef, useState } from "react";
import {
  Leaf,
  User,
  Lock,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Calendar,
  ArrowRight,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Shield,
  RotateCcw,
} from "lucide-react";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL } from "../services/authFetch.js";
import { authRequest } from "./authSession.js";
import {
  validateAddress,
  validateDob,
  validateEmail,
  validatePersonName,
  validateUsername,
} from "../services/validators.js";

const initialRegisterForm = {
  username: "",
  firstName: "",
  lastName: "",
  email: "",
  nic: "",
  address: "",
  dob: "",
  phone1: "",
  role: "",
  gender: "",
  password: "",
  repeatPassword: "",
};

const cardLabelStyle = {
  display: "block",
  fontSize: "var(--fs-xs)",
  fontWeight: "var(--fw-semibold)",
  color: "#111827",
  marginBottom: "6px",
};

const cardInputWrapStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  background: "#F9FAFB",
  border: "1px solid #D1D5DB",
  borderRadius: "var(--radius-full)",
  padding: "10px 16px",
};

const cardInputStyle = {
  width: "100%",
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#111827",
  fontSize: "var(--fs-sm)",
};

/**
 * Login & Create Account Slider Card
 * Features a segmented pill slider to switch smoothly between Login and Create Account.
 */
export default function Login({ onNavigate = () => {}, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode === "register" ? "register" : "login");

  // Login state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Register state
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegRepeatPassword, setShowRegRepeatPassword] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [registerFieldErrors, setRegisterFieldErrors] = useState({});
  const [registerInfo, setRegisterInfo] = useState("");
  const [pendingRegEmail, setPendingRegEmail] = useState("");
  const [maskedRegEmail, setMaskedRegEmail] = useState("");
  const [regOtp, setRegOtp] = useState(["", "", "", "", "", ""]);
  const regOtpRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    if (pendingRegEmail) {
      regOtpRefs[0]?.current?.focus();
    }
  }, [pendingRegEmail]);

  const handleRegOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    setRegisterError("");
    const next = [...regOtp];
    next[index] = value.length > 1 ? value.slice(-1) : value;
    setRegOtp(next);
    if (value && index < 5) {
      regOtpRefs[index + 1]?.current?.focus();
    }
  };

  const handleRegOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!regOtp[index] && index > 0) {
        regOtpRefs[index - 1]?.current?.focus();
        const next = [...regOtp];
        next[index - 1] = "";
        setRegOtp(next);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      regOtpRefs[index - 1]?.current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      regOtpRefs[index + 1]?.current?.focus();
    }
  };

  const handleRegOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasted)) {
      setRegOtp(pasted.split(""));
      regOtpRefs[5]?.current?.focus();
      setRegisterError("");
    }
  };
  const [isSubmitHovered, setIsSubmitHovered] = useState(false);
  const [isClearHovered, setIsClearHovered] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setRegisterError("");
    setRegisterFieldErrors({});
    setRegisterInfo("");
    if (nextMode === "register") {
      setSuccessMessage("");
    }
  };

  const updateRegisterField = (field) => (e) => {
    const val = e.target.value;
    setRegisterForm((prev) => ({ ...prev, [field]: val }));
    setRegisterFieldErrors((prev) => {
      if (!prev[field] && !(field === "password" && prev.repeatPassword)) return prev;
      const next = { ...prev };
      delete next[field];
      if (field === "password") delete next.repeatPassword;
      return next;
    });
  };

  const handleClearRegister = () => {
    setRegisterForm(initialRegisterForm);
    setRegisterError("");
    setRegisterFieldErrors({});
    setRegisterInfo("");
    setShowRegPassword(false);
    setShowRegRepeatPassword(false);
  };

  const getRegLabelStyle = () => cardLabelStyle;

  const getRegWrapStyle = (field) =>
    registerFieldErrors[field]
      ? { ...cardInputWrapStyle, border: "1.5px solid #F87171" }
      : cardInputWrapStyle;

  const renderFieldError = (field) =>
    registerFieldErrors[field] ? (
      <div style={{ color: "#EF4444", fontSize: "0.75rem", marginTop: "4px", paddingLeft: "10px" }}>
        {registerFieldErrors[field]}
      </div>
    ) : null;

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim()) {
      setError("Please enter your username or email");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password");
      return;
    }

    setError("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      const data = await authRequest("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (data.success && data.requires_2fa && data.challenge_id) {
        sessionStorage.setItem("login_challenge_id", data.challenge_id);
        localStorage.setItem("verification_email", data.masked_email || "your registered email");
        localStorage.setItem("verification_phone", data.masked_phone || "No phone number configured");
        localStorage.setItem("verification_method", data.delivery_method || "email");
        localStorage.setItem("verification_delivery_status", data.delivery_status || "sent");
        localStorage.removeItem("token");
        localStorage.removeItem("access_token");
        localStorage.removeItem("user_id");
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          if (data.user.role) localStorage.setItem("user_role", data.user.role);
        }
        onNavigate("twoStepVerification");
      } else {
        setError("Unable to start verification. Please try again.");
      }
    } catch (err) {
      console.warn("Backend login request warning:", err.message);
      setError(err.message || "Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const EMAIL_DOMAIN_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  const requiredAsterisk = <span style={{ color: "#DC2626", marginLeft: 2 }}>*</span>;

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");

    const fieldErrors = {};
    const emailTrimmed = registerForm.email.trim();
    const nicTrimmed = registerForm.nic.trim();
    const phoneTrimmed = registerForm.phone1.trim();

    const usernameErr = validateUsername(registerForm.username, "Username");
    if (usernameErr) fieldErrors.username = usernameErr;

    const firstNameErr = validatePersonName(registerForm.firstName, "First name", true);
    if (firstNameErr) fieldErrors.firstName = firstNameErr;

    const lastNameErr = validatePersonName(registerForm.lastName, "Last name", true);
    if (lastNameErr) fieldErrors.lastName = lastNameErr;

    const emailErr = validateEmail(emailTrimmed);
    if (!emailTrimmed) {
      fieldErrors.email = "Email address is required.";
    } else if (emailErr) {
      fieldErrors.email = emailErr;
    }

    const dobErr = validateDob(registerForm.dob, true, 16);
    if (dobErr) fieldErrors.dob = dobErr;

    const addressErr = validateAddress(registerForm.address, true);
    if (addressErr) fieldErrors.address = addressErr;
    if (!nicTrimmed) {
      fieldErrors.nic = "NIC number is required.";
    } else if (!/^\d+$/.test(nicTrimmed)) {
      fieldErrors.nic = "NIC must contain only numbers (no letters or symbols).";
    } else if (nicTrimmed.length !== 12) {
      fieldErrors.nic = "NIC must be exactly 12 digits.";
    }
    if (!phoneTrimmed) {
      fieldErrors.phone1 = "Phone number is required.";
    } else if (!/^\d+$/.test(phoneTrimmed)) {
      fieldErrors.phone1 = "Phone number must contain only numbers.";
    } else if (phoneTrimmed.length !== 10) {
      fieldErrors.phone1 = "Phone number must be exactly 10 digits.";
    }
    if (!registerForm.role) {
      fieldErrors.role = "Please select a role.";
    }
    if (!registerForm.password || registerForm.password.length < 6) {
      fieldErrors.password = "Min 6 characters required.";
    }
    if (registerForm.password !== registerForm.repeatPassword) {
      fieldErrors.repeatPassword = "Passwords do not match.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      setRegisterFieldErrors(fieldErrors);
      setRegisterError("Please fix the highlighted required fields.");
      return;
    }
    setRegisterFieldErrors({});

    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: registerForm.username.trim(),
          first_name: registerForm.firstName.trim() || null,
          last_name: registerForm.lastName.trim() || null,
          email: emailTrimmed,
          nic: nicTrimmed,
          address: registerForm.address.trim() || null,
          dob: registerForm.dob || null,
          phone_num: phoneTrimmed,
          role: registerForm.role,
          gender: registerForm.gender || null,
          password: registerForm.password,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = data.detail || "Unable to create account. Please check your details.";
        const lower = String(detail).toLowerCase();
        const serverFieldErrors = {};
        if (lower.includes("nic")) serverFieldErrors.nic = detail;
        else if (lower.includes("email")) serverFieldErrors.email = detail;
        else if (lower.includes("username")) serverFieldErrors.username = detail;
        else if (lower.includes("phone")) serverFieldErrors.phone1 = detail;
        if (Object.keys(serverFieldErrors).length > 0) {
          setRegisterFieldErrors(serverFieldErrors);
        }
        setRegisterError(detail);
        return;
      }

      setPendingRegEmail(data.email || registerForm.email.trim().toLowerCase());
      setMaskedRegEmail(data.masked_email || registerForm.email.trim());
      setRegOtp(["", "", "", "", "", ""]);
      setRegisterInfo(
        data.message ||
          "A 6-digit verification code has been sent to your email. Enter the code to create your account."
      );
    } catch (err) {
      console.warn("Backend register request warning:", err.message);
      setRegisterError("Unable to connect to the server. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleVerifyRegistrationOtp = async (e) => {
    e.preventDefault();
    setRegisterError("");
    const code = regOtp.join("");
    if (!/^\d{6}$/.test(code)) {
      setRegisterError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: pendingRegEmail,
          otp: code,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setRegisterError(data.detail || "Invalid or expired verification code.");
        return;
      }

      const createdUsername = data.username || registerForm.username.trim();
      setRegisterForm(initialRegisterForm);
      setPendingRegEmail("");
      setMaskedRegEmail("");
      setRegOtp(["", "", "", "", "", ""]);
      setRegisterInfo("");
      setUsername(createdUsername);
      setPassword("");
      setMode("login");
      setSuccessMessage(
        data.message ||
          "Your account has been created. Please wait for administrator approval — this may take some time."
      );
    } catch (err) {
      console.warn("Backend verify registration OTP warning:", err.message);
      setRegisterError("Unable to connect to the server. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleResendRegistrationOtp = async () => {
    if (!pendingRegEmail) return;
    setRegisterError("");
    setRegisterInfo("");
    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/resend-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingRegEmail }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setRegisterError(data.detail || "Unable to resend verification code.");
        return;
      }
      setRegOtp(["", "", "", "", "", ""]);
      setRegisterInfo(data.message || "A new verification code has been sent to your email.");
    } catch {
      setRegisterError("Unable to connect to the server. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      {/* ---- Main Section with Background Image ---- */}
      <div
        className="flex-center"
        style={{ flex: 1, position: "relative", overflow: "hidden", padding: "var(--space-6)" }}
      >
        {/* Background Plantation Image & Overlay */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img
            src="/login-bg.png"
            alt="Tea Plantation"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(248, 250, 247, 0.6)",
            }}
          />
        </div>

        {/* Auth Slider Card */}
        <div
          className="glass-card"
          style={{
            position: "relative",
            zIndex: 1,
            background: "rgba(255, 255, 255, 0.97)",
            padding: "var(--space-8) var(--space-8) var(--space-8)",
            width: "100%",
            maxWidth: isRegister ? 580 : 440,
            textAlign: "center",
            boxShadow: "var(--shadow-modal)",
            colorScheme: "light",
            transition: "max-width 300ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {/* Logo Badge */}
          <div
            className="flex-center"
            style={{
              width: 56,
              height: 56,
              borderRadius: "var(--radius-full)",
              background: "#EDF7ED",
              border: "2px solid #C8E6C9",
              margin: "0 auto var(--space-3)",
            }}
          >
            <Leaf size={28} color="var(--color-primary)" />
          </div>

          <h1
            style={{
              fontSize: "var(--fs-2xl)",
              fontWeight: "var(--fw-bold)",
              color: "#111827",
              margin: "0 0 var(--space-1) 0",
            }}
          >
            {isRegister ? "Create Account" : "Login"}
          </h1>
          <p style={{ color: "#4B5563", fontSize: "var(--fs-sm)", margin: "0 0 var(--space-5) 0" }}>
            TEE AI-Based Tea Disease detection and
            <br />
            Estate management system
          </p>

          {/* Slider Toggle Switch (Login | Create Account) */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              background: "#EAF3EB",
              border: "1px solid #C8E6C9",
              borderRadius: "var(--radius-full)",
              padding: 4,
              marginBottom: "var(--space-6)",
            }}
          >
            {/* Animated Sliding Thumb */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 4,
                bottom: 4,
                left: 4,
                width: "calc(50% - 4px)",
                borderRadius: "var(--radius-full)",
                background: "var(--color-primary)",
                boxShadow: "0 2px 8px rgba(46, 125, 50, 0.25)",
                transform: isRegister ? "translateX(100%)" : "translateX(0%)",
                transition: "transform 260ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />

            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => switchMode("login")}
              style={{
                position: "relative",
                zIndex: 1,
                border: "none",
                background: "transparent",
                padding: "9px 12px",
                borderRadius: "var(--radius-full)",
                fontSize: "var(--fs-sm)",
                fontWeight: "var(--fw-semibold)",
                color: !isRegister ? "#FFFFFF" : "#1B5E20",
                cursor: "pointer",
                transition: "color 200ms ease",
              }}
            >
              Login
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => switchMode("register")}
              style={{
                position: "relative",
                zIndex: 1,
                border: "none",
                background: "transparent",
                padding: "9px 12px",
                borderRadius: "var(--radius-full)",
                fontSize: "var(--fs-sm)",
                fontWeight: "var(--fw-semibold)",
                color: isRegister ? "#FFFFFF" : "#1B5E20",
                cursor: "pointer",
                transition: "color 200ms ease",
              }}
            >
              Create Account
            </button>
          </div>

          {/* Sliding Two-Panel Viewport */}
          <div style={{ overflow: "hidden", width: "100%" }}>
            <div
              style={{
                display: "flex",
                width: "200%",
                alignItems: "flex-start",
                transform: isRegister ? "translateX(-50%)" : "translateX(0%)",
                transition: "transform 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              {/* ---- Panel 1: Login ---- */}
              <div
                style={{
                  width: "50%",
                  paddingRight: "2px",
                  boxSizing: "border-box",
                  height: isRegister ? 0 : "auto",
                  overflow: isRegister ? "hidden" : "visible",
                }}
              >
                <form onSubmit={handleLogin} className="flex-col" style={{ textAlign: "left", gap: "var(--space-4)" }}>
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
                        onChange={(e) => setUsername(e.target.value)}
                        style={cardInputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                      <label style={{ ...cardLabelStyle, marginBottom: 0 }}>Password</label>
                      <button
                        type="button"
                        onClick={() => onNavigate("forgotPassword")}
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
                        onChange={(e) => setPassword(e.target.value)}
                        style={cardInputStyle}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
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
              </div>

              {/* ---- Panel 2: Create Account ---- */}
              <div
                style={{
                  width: "50%",
                  paddingLeft: "2px",
                  boxSizing: "border-box",
                  height: isRegister ? "auto" : 0,
                  overflow: isRegister ? "visible" : "hidden",
                }}
              >
                {pendingRegEmail ? (
                  <form onSubmit={handleVerifyRegistrationOtp} className="flex-col" style={{ textAlign: "left", gap: "var(--space-4)" }}>
                    {registerInfo && (
                      <div className="alert alert-info" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
                        <Mail size={15} style={{ flexShrink: 0 }} />
                        <span>{registerInfo}</span>
                      </div>
                    )}

                    {registerError && (
                      <div className="alert alert-danger" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
                        <AlertCircle size={15} style={{ flexShrink: 0 }} />
                        <span>{registerError}</span>
                      </div>
                    )}

                    <div style={{ fontSize: "var(--fs-xs)", color: "#4B5563" }}>
                      Verifying email: <strong style={{ color: "#111827" }}>{maskedRegEmail}</strong>
                    </div>

                    <div>
                      <label style={{ ...cardLabelStyle, textAlign: "center", marginBottom: "12px" }}>6-Digit Email OTP</label>
                      <div
                        className="flex-center"
                        style={{
                          gap: "var(--space-3)",
                          justifyContent: "center",
                        }}
                      >
                        {regOtp.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={regOtpRefs[idx]}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleRegOtpChange(idx, e.target.value)}
                            onKeyDown={(e) => handleRegOtpKeyDown(idx, e)}
                            onPaste={handleRegOtpPaste}
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: "var(--radius-full)",
                              background: digit ? "#FFFFFF" : "#EDF7ED",
                              border: digit ? "2px solid var(--color-primary)" : "2px solid #C8E6C9",
                              textAlign: "center",
                              fontSize: "var(--fs-xl)",
                              fontWeight: "var(--fw-bold)",
                              color: "#111827",
                              outline: "none",
                              transition: "all var(--transition-fast)",
                              boxShadow: digit ? "var(--shadow-card)" : "none",
                              cursor: "text",
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = "var(--color-primary)";
                              e.target.style.background = "#FFFFFF";
                              e.target.style.boxShadow = "0 0 0 3px rgba(46, 125, 50, 0.2)";
                              e.target.style.transform = "scale(1.06)";
                            }}
                            onBlur={(e) => {
                              e.target.style.transform = "scale(1)";
                              if (!digit) {
                                e.target.style.borderColor = "#C8E6C9";
                                e.target.style.background = "#EDF7ED";
                                e.target.style.boxShadow = "none";
                              } else {
                                e.target.style.boxShadow = "var(--shadow-card)";
                              }
                            }}
                            aria-label={`Digit ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isRegistering}
                      className="btn-primary"
                      style={{ width: "100%", justifyContent: "center" }}
                    >
                      {isRegistering ? "Verifying..." : "Verify Email & Create Account"} <CheckCircle2 size={16} />
                    </button>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "var(--fs-xs)" }}>
                      <button
                        type="button"
                        disabled={isRegistering}
                        onClick={handleResendRegistrationOtp}
                        style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: "var(--fw-semibold)", cursor: "pointer", padding: 0 }}
                      >
                        Resend OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPendingRegEmail("");
                          setRegOtp(["", "", "", "", "", ""]);
                          setRegisterError("");
                          setRegisterInfo("");
                        }}
                        style={{ background: "none", border: "none", color: "#4B5563", cursor: "pointer", padding: 0 }}
                      >
                        Edit registration details
                      </button>
                    </div>
                  </form>
                ) : (
                <form onSubmit={handleRegister} noValidate className="flex-col" style={{ textAlign: "left", gap: "var(--space-3)" }}>
                  {registerError && (
                    <div className="alert alert-danger" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
                      <AlertCircle size={15} style={{ flexShrink: 0 }} />
                      <span>{registerError}</span>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                    <div>
                      <label style={getRegLabelStyle("username")}>Username{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("username")}>
                        <User size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type="text"
                          placeholder="Username"
                          value={registerForm.username}
                          onChange={updateRegisterField("username")}
                          style={cardInputStyle}
                        />
                      </div>
                      {renderFieldError("username")}
                    </div>
                    <div>
                      <label style={getRegLabelStyle("email")}>Email{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("email")}>
                        <Mail size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type="email"
                          placeholder="Email address"
                          value={registerForm.email}
                          onChange={updateRegisterField("email")}
                          style={cardInputStyle}
                        />
                      </div>
                      {renderFieldError("email")}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                    <div>
                      <label style={cardLabelStyle}>First Name</label>
                      <div style={cardInputWrapStyle}>
                        <input
                          type="text"
                          placeholder="First name"
                          value={registerForm.firstName}
                          onChange={updateRegisterField("firstName")}
                          style={cardInputStyle}
                        />
                      </div>
                    </div>
                    <div>
                      <label style={cardLabelStyle}>Last Name</label>
                      <div style={cardInputWrapStyle}>
                        <input
                          type="text"
                          placeholder="Last name"
                          value={registerForm.lastName}
                          onChange={updateRegisterField("lastName")}
                          style={cardInputStyle}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                    <div>
                      <label style={getRegLabelStyle("nic")}>NIC{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("nic")}>
                        <CreditCard size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type="text"
                          placeholder="12-digit NIC number"
                          value={registerForm.nic}
                          onChange={updateRegisterField("nic")}
                          style={cardInputStyle}
                        />
                      </div>
                      {renderFieldError("nic")}
                    </div>
                    <div>
                      <label style={cardLabelStyle}>Date of Birth</label>
                      <div style={cardInputWrapStyle}>
                        <Calendar size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type="date"
                          value={registerForm.dob}
                          onChange={updateRegisterField("dob")}
                          style={cardInputStyle}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                    <div>
                      <label style={getRegLabelStyle("phone1")}>Phone Number{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("phone1")}>
                        <Phone size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type="tel"
                          placeholder="07XXXXXXXX"
                          value={registerForm.phone1}
                          onChange={updateRegisterField("phone1")}
                          style={cardInputStyle}
                        />
                      </div>
                      {renderFieldError("phone1")}
                    </div>
                    <div>
                      <label style={cardLabelStyle}>Address</label>
                      <div style={cardInputWrapStyle}>
                        <MapPin size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type="text"
                          placeholder="Your address"
                          value={registerForm.address}
                          onChange={updateRegisterField("address")}
                          style={cardInputStyle}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                    <div>
                      <label style={getRegLabelStyle("role")}>Role Type{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("role")}>
                        <Shield size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <select
                          value={registerForm.role}
                          onChange={updateRegisterField("role")}
                          style={{ ...cardInputStyle, cursor: "pointer" }}
                          aria-label="Role Type"
                        >
                          <option value="">Select role</option>
                          <option value="Worker">Worker</option>
                          <option value="Supervisor">Supervisor</option>
                          <option value="Manager">Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>
                      {renderFieldError("role")}
                    </div>
                    <div>
                      <label style={cardLabelStyle}>Gender</label>
                      <div style={cardInputWrapStyle}>
                        <User size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <select
                          value={registerForm.gender}
                          onChange={updateRegisterField("gender")}
                          style={{ ...cardInputStyle, cursor: "pointer" }}
                          aria-label="Gender"
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                    <div>
                      <label style={getRegLabelStyle("password")}>Password{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("password")}>
                        <Lock size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type={showRegPassword ? "text" : "password"}
                          placeholder="Min 6 chars"
                          value={registerForm.password}
                          onChange={updateRegisterField("password")}
                          style={cardInputStyle}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={showRegPassword ? "Hide password" : "Show password"}
                          title={showRegPassword ? "Hide password" : "Show password"}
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
                          {showRegPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {renderFieldError("password")}
                    </div>
                    <div>
                      <label style={getRegLabelStyle("repeatPassword")}>Repeat Password{requiredAsterisk}</label>
                      <div style={getRegWrapStyle("repeatPassword")}>
                        <Lock size={15} style={{ color: "#6B7280", flexShrink: 0 }} />
                        <input
                          type={showRegRepeatPassword ? "text" : "password"}
                          placeholder="Repeat password"
                          value={registerForm.repeatPassword}
                          onChange={updateRegisterField("repeatPassword")}
                          style={cardInputStyle}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegRepeatPassword((prev) => !prev)}
                          aria-label={showRegRepeatPassword ? "Hide password" : "Show password"}
                          title={showRegRepeatPassword ? "Hide password" : "Show password"}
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
                          {showRegRepeatPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {renderFieldError("repeatPassword")}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
                    <button
                      type="submit"
                      disabled={isRegistering}
                      onMouseEnter={() => setIsSubmitHovered(true)}
                      onMouseLeave={() => setIsSubmitHovered(false)}
                      className="btn-primary"
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        cursor: isRegistering ? "not-allowed" : "pointer",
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
                      onClick={handleClearRegister}
                      onMouseEnter={() => setIsClearHovered(true)}
                      onMouseLeave={() => setIsClearHovered(false)}
                      className="btn-secondary"
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        background: isClearHovered ? "#C8E6C9" : "#E8F5E9",
                        borderColor: isClearHovered ? "#66BB6A" : "#A5D6A7",
                        color: "#1B5E20",
                        cursor: isRegistering ? "not-allowed" : "pointer",
                        transform: isClearHovered && !isRegistering ? "translateY(-2px)" : "translateY(0)",
                        boxShadow: isClearHovered && !isRegistering ? "0 4px 12px rgba(27, 94, 32, 0.16)" : "none",
                        transition: "all 150ms ease",
                      }}
                    >
                      <RotateCcw size={15} /> Clear
                    </button>
                  </div>
                </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Footer ---- */}
      <Footer />
    </div>
  );
}
