import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { API_BASE_URL, authFetch, clearStoredAuthSession } from "../services/authFetch.js";
import { validateAddress, validateDob, validatePersonName, validatePhone } from "../services/validators.js";
import CompleteProfileBanner from "./components/profile/CompleteProfileBanner.jsx";
import CompleteProfileFields from "./components/profile/CompleteProfileFields.jsx";

export default function CompleteProfile({ onNavigate = () => {} }) {
  const storedUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
  }, []);

  const userId = storedUser.id || Number(localStorage.getItem("user_id") || 0);
  const role = storedUser.role || localStorage.getItem("user_role") || "Worker";
  const isWorker = role.toLowerCase().includes("worker");

  const [form, setForm] = useState({
    full_name: storedUser.name || "",
    phone_num: storedUser.phone_num || "",
    nic: "",
    dob: "",
    address: "",
    new_password: "",
    confirm_password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const phoneErr = validatePhone(form.phone_num, true);
    if (phoneErr) return phoneErr;
    if (isWorker) {
      const nameErr = validatePersonName(form.full_name, "Full name", true);
      if (nameErr) return nameErr;
      if (!form.nic.trim() || !/^\d{12}$/.test(form.nic.trim())) return "NIC must be exactly 12 digits (numbers only).";
      const dobErr = validateDob(form.dob, true, 16);
      if (dobErr) return dobErr;
      const addrErr = validateAddress(form.address, true);
      if (addrErr) return addrErr;
    }
    if (form.new_password) {
      if (form.new_password.length < 6) return "New password must be at least 6 characters.";
      if (form.new_password !== form.confirm_password) return "New password and confirm password do not match.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errMsg = validateForm();
    if (errMsg) { setError(errMsg); return; }

    setIsSubmitting(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        phone_num: form.phone_num.trim(),
        nic: isWorker ? form.nic.trim() : null,
        dob: isWorker ? form.dob : null,
        address: isWorker ? form.address.trim() : null,
        new_password: form.new_password || null,
      };
      const res = await authFetch(`${API_BASE_URL}/api/users/${userId}/complete-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to save profile details.");
      localStorage.removeItem("needs_profile_completion");
      localStorage.setItem("user", JSON.stringify({ ...storedUser, ...data }));
      window.dispatchEvent(new Event("tee-user-updated"));
      onNavigate("dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try { await authFetch(`${API_BASE_URL}/api/auth/logout`, { method: "POST" }); } catch { /* ignore */ }
    clearStoredAuthSession();
    localStorage.removeItem("needs_profile_completion");
    onNavigate("login");
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f7f1 0%, #e4efe6 50%, #f7faf7 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <div className="card" style={{ width: "100%", maxWidth: 620, padding: 0, overflow: "hidden", borderRadius: "16px", boxShadow: "0 20px 45px rgba(27, 94, 32, 0.12)", border: "1px solid rgba(46, 125, 50, 0.15)" }}>
        <CompleteProfileBanner role={role} onLogout={handleLogout} />
        <form onSubmit={handleSubmit} style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
          {error && (
            <div style={{ padding: "10px 14px", borderRadius: 8, background: "#FEF2F2", borderLeft: "4px solid #DC2626", color: "#B91C1C", fontSize: "0.875rem" }}>
              {error}
            </div>
          )}
          <CompleteProfileFields form={form} setForm={setForm} isWorker={isWorker} />
          <button type="submit" className="btn-primary" disabled={isSubmitting} style={{ width: "100%", padding: "12px 18px", fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
            {isSubmitting ? "Saving..." : "Save & Continue to Dashboard"}
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
    </div>
  );
}
