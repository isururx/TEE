import { useState } from "react";
import { Leaf } from "lucide-react";
import Footer from "../common components/footer.jsx";
import { authRequest } from "./authSession.js";
import LoginFormPanel from "./components/login/LoginFormPanel.jsx";
import RegisterFormPanel from "./components/login/RegisterFormPanel.jsx";
import RegisterOtpPanel from "./components/login/RegisterOtpPanel.jsx";
import { useRegisterFlow } from "./components/login/useRegisterFlow.js";

export default function Login({ onNavigate = () => {}, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode === "register" ? "register" : "login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const register = useRegisterFlow({
    onRegistered: (createdUsername, message) => {
      setUsername(createdUsername);
      setPassword("");
      setMode("login");
      setSuccessMessage(message);
    },
  });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    register.resetRegisterFeedback();
    if (nextMode === "register") setSuccessMessage("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim()) { setError("Please enter your username or email"); return; }
    if (!password.trim()) { setError("Please enter your password"); return; }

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

  const isRegister = mode === "register";
  const tabBtnStyle = (active) => ({
    position: "relative", zIndex: 1, border: "none", background: "transparent",
    padding: "9px 12px", borderRadius: "var(--radius-full)", fontSize: "var(--fs-sm)",
    fontWeight: "var(--fw-semibold)", color: active ? "#FFFFFF" : "#1B5E20",
    cursor: "pointer", transition: "color 200ms ease",
  });

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <div className="flex-center" style={{ flex: 1, position: "relative", overflow: "hidden", padding: "var(--space-6)" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="/login-bg.png" alt="Tea Plantation" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(248, 250, 247, 0.6)" }} />
        </div>

        <div
          className="glass-card"
          style={{
            position: "relative", zIndex: 1, background: "rgba(255, 255, 255, 0.97)",
            padding: "var(--space-8)", width: "100%", maxWidth: isRegister ? 580 : 440,
            textAlign: "center", boxShadow: "var(--shadow-modal)", colorScheme: "light",
            transition: "max-width 300ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <div
            className="flex-center"
            style={{
              width: 56, height: 56, borderRadius: "var(--radius-full)",
              background: "#EDF7ED", border: "2px solid #C8E6C9", margin: "0 auto var(--space-3)",
            }}
          >
            <Leaf size={28} color="var(--color-primary)" />
          </div>

          <h1 style={{ fontSize: "var(--fs-2xl)", fontWeight: "var(--fw-bold)", color: "#111827", margin: "0 0 var(--space-1) 0" }}>
            {isRegister ? "Create Account" : "Login"}
          </h1>
          <p style={{ color: "#4B5563", fontSize: "var(--fs-sm)", margin: "0 0 var(--space-5) 0" }}>
            TEE AI-Based Tea Disease detection and<br />Estate management system
          </p>

          <div
            role="tablist"
            aria-label="Authentication mode"
            style={{
              position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr",
              background: "#EAF3EB", border: "1px solid #C8E6C9", borderRadius: "var(--radius-full)",
              padding: 4, marginBottom: "var(--space-6)",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute", top: 4, bottom: 4, left: 4, width: "calc(50% - 4px)",
                borderRadius: "var(--radius-full)", background: "var(--color-primary)",
                boxShadow: "0 2px 8px rgba(46, 125, 50, 0.25)",
                transform: isRegister ? "translateX(100%)" : "translateX(0%)",
                transition: "transform 260ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
            <button type="button" role="tab" aria-selected={!isRegister} onClick={() => switchMode("login")} style={tabBtnStyle(!isRegister)}>
              Login
            </button>
            <button type="button" role="tab" aria-selected={isRegister} onClick={() => switchMode("register")} style={tabBtnStyle(isRegister)}>
              Create Account
            </button>
          </div>

          <div style={{ overflow: "hidden", width: "100%" }}>
            <div
              style={{
                display: "flex", width: "200%", alignItems: "flex-start",
                transform: isRegister ? "translateX(-50%)" : "translateX(0%)",
                transition: "transform 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              <div style={{ width: "50%", paddingRight: "2px", boxSizing: "border-box", height: isRegister ? 0 : "auto", overflow: isRegister ? "hidden" : "visible" }}>
                <LoginFormPanel
                  username={username} password={password} showPassword={showPassword}
                  error={error} successMessage={successMessage} isLoading={isLoading}
                  onUsernameChange={setUsername} onPasswordChange={setPassword}
                  onTogglePassword={() => setShowPassword((prev) => !prev)}
                  onForgotPassword={() => onNavigate("forgotPassword")}
                  onSubmit={handleLogin}
                />
              </div>

              <div style={{ width: "50%", paddingLeft: "2px", boxSizing: "border-box", height: isRegister ? "auto" : 0, overflow: isRegister ? "visible" : "hidden" }}>
                {register.pendingRegEmail ? (
                  <RegisterOtpPanel
                    maskedRegEmail={register.maskedRegEmail} registerInfo={register.registerInfo}
                    registerError={register.registerError} regOtp={register.regOtp}
                    regOtpRefs={register.regOtpRefs} isRegistering={register.isRegistering}
                    onOtpChange={register.handleRegOtpChange} onOtpKeyDown={register.handleRegOtpKeyDown}
                    onOtpPaste={register.handleRegOtpPaste} onVerify={register.handleVerifyRegistrationOtp}
                    onResend={register.handleResendRegistrationOtp} onEditDetails={register.handleEditDetails}
                  />
                ) : (
                  <RegisterFormPanel
                    registerForm={register.registerForm} registerError={register.registerError}
                    registerFieldErrors={register.registerFieldErrors}
                    showRegPassword={register.showRegPassword}
                    showRegRepeatPassword={register.showRegRepeatPassword}
                    isRegistering={register.isRegistering}
                    onTogglePassword={() => register.setShowRegPassword((prev) => !prev)}
                    onToggleRepeatPassword={() => register.setShowRegRepeatPassword((prev) => !prev)}
                    onUpdateField={register.updateRegisterField}
                    onClear={register.handleClearRegister}
                    onSubmit={register.handleRegister}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
