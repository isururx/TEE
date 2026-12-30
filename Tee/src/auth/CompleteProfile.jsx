import React, { useMemo, useState } from "react";
import {
  Leaf,
  UserCheck,
  Phone,
  CreditCard,
  Calendar,
  MapPin,
  Lock,
  ArrowRight,
  LogOut,
} from "lucide-react";
import { API_BASE_URL, authFetch, clearStoredAuthSession } from "../services/authFetch.js";
import { validateAddress, validateDob, validatePersonName, validatePhone } from "../services/validators.js";

export default function CompleteProfile({ onNavigate = () => {} }) {
  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const phoneErr = validatePhone(form.phone_num, true);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }

    if (isWorker) {
      const nameErr = validatePersonName(form.full_name, "Full name", true);
      if (nameErr) {
        setError(nameErr);
        return;
      }
      if (!form.nic.trim() || !/^\d{12}$/.test(form.nic.trim())) {
        setError("NIC must be exactly 12 digits (numbers only).");
        return;
      }
      const dobErr = validateDob(form.dob, true, 16);
      if (dobErr) {
        setError(dobErr);
        return;
      }
      const addrErr = validateAddress(form.address, true);
      if (addrErr) {
        setError(addrErr);
        return;
      }
    }

    if (form.new_password) {
      if (form.new_password.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }
      if (form.new_password !== form.confirm_password) {
        setError("New password and confirm password do not match.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        phone_num: form.phone_num.trim(),
        nic: isWorker ? form.nic.trim() : null,
        dob: isWorker ? form.dob : null,
        address: isWorker ? form.address.trim() : null,
        new_password: form.new_password ? form.new_password : null,
      };

      const res = await authFetch(`${API_BASE_URL}/api/users/${userId}/complete-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Unable to save profile details.");
      }

      localStorage.removeItem("needs_profile_completion");
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...data,
        })
      );
      window.dispatchEvent(new Event("tee-user-updated"));
      onNavigate("dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authFetch(`${API_BASE_URL}/api/auth/logout`, { method: "POST" });
    } catch {}
    clearStoredAuthSession();
    localStorage.removeItem("needs_profile_completion");
    onNavigate("login");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f0f7f1 0%, #e4efe6 50%, #f7faf7 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: 620,
          padding: 0,
          overflow: "hidden",
          borderRadius: "16px",
          boxShadow: "0 20px 45px rgba(27, 94, 32, 0.12)",
          border: "1px solid rgba(46, 125, 50, 0.15)",
        }}
      >
        {/* Top Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)",
            padding: "24px 28px",
            color: "#FFFFFF",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Leaf size={18} color="#FFFFFF" />
              </div>
              <span style={{ fontWeight: 700, fontSize: "0.9rem", letterSpacing: "0.03em" }}>
                TEE ESTATE SYSTEM
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700 }}>
              Complete Your Profile
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: "0.875rem", opacity: 0.9 }}>
              Please provide your mandatory details for the <strong>{role}</strong> role before entering your dashboard.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: "rgba(255,255,255,0.16)",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.28)",
              borderRadius: 8,
              padding: "6px 12px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
          {error && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 8,
                background: "#FEF2F2",
                borderLeft: "4px solid #DC2626",
                color: "#B91C1C",
                fontSize: "0.875rem",
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <UserCheck size={14} color="var(--color-primary)" /> Full Name *
              </label>
              <input
                className="input-primary"
                required
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                placeholder="Your full name"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Phone size={14} color="var(--color-primary)" /> Phone Number *
              </label>
              <input
                className="input-primary"
                required
                value={form.phone_num}
                onChange={(e) => setForm((p) => ({ ...p, phone_num: e.target.value }))}
                placeholder="0771234567"
              />
            </div>
          </div>

          {isWorker && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <CreditCard size={14} color="var(--color-primary)" /> NIC Number *
                  </label>
                  <input
                    className="input-primary"
                    required
                    value={form.nic}
                    onChange={(e) => setForm((p) => ({ ...p, nic: e.target.value }))}
                    placeholder="e.g. 199912345678"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Calendar size={14} color="var(--color-primary)" /> Date of Birth *
                  </label>
                  <input
                    type="date"
                    className="input-primary"
                    required
                    value={form.dob}
                    onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={14} color="var(--color-primary)" /> Residential Address *
                </label>
                <input
                  className="input-primary"
                  required
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Estate quarters / street address"
                />
              </div>
            </>
          )}

          {/* Optional Temporary Password Update */}
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 10,
              background: "var(--color-bg)",
              border: "1px solid var(--color-border)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", fontWeight: 600 }}>
              <Lock size={14} color="var(--color-primary)" />
              Update Temporary Password (Optional)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              <input
                type="password"
                className="input-primary"
                autoComplete="new-password"
                value={form.new_password}
                onChange={(e) => setForm((p) => ({ ...p, new_password: e.target.value }))}
                placeholder="New password (min 6 chars)"
              />
              <input
                type="password"
                className="input-primary"
                autoComplete="new-password"
                value={form.confirm_password}
                onChange={(e) => setForm((p) => ({ ...p, confirm_password: e.target.value }))}
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "12px 18px",
              fontSize: "0.95rem",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: 4,
            }}
          >
            {isSubmitting ? "Saving..." : "Save & Continue to Dashboard"}
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
    </div>
  );
}
