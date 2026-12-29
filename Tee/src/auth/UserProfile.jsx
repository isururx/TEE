import React, { useState, useEffect, useCallback } from "react";
import { Pencil, Phone, MapPin, Mail, ArrowLeft, Camera, Lock, Eye, EyeOff, X, Trash2 } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import EditProfileModal from "./EditProfileModal.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

const initialProfile = {
  name: "Sunil Shantha",
  initials: "SS",
  role: "Field Worker",
  employeeId: "W-104",
  joined: "Jan 2021",
  tenure: "3 years",
  phone: "+94 71 234 5678",
  address: "Block A Quarters #14, East Ridge Estate",
  email: "sunil.estate@teafarm.lk",
};

/**
 * UserProfile
 * User profile view showing account status, contact & personal details,
 * and an editable profile modal with standard Sidebar navigation.
 * Fully styled with index.css classes and design tokens.
 */
export default function UserProfile({ onNavigate = () => { } }) {
  const [user, setUser] = useState(() => {
    try {
      const stored =
        sessionStorage.getItem("tee-worker") ||
        sessionStorage.getItem("tee-user") ||
        localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        const name = parsed.name || parsed.full_name || parsed.username || initialProfile.name;
        const initials = name
          .split(" ")
          .filter(Boolean)
          .map((n) => n[0])
          .join("")
          .substring(0, 2)
          .toUpperCase() || "W";
        return {
          ...initialProfile,
          ...parsed,
          name,
          initials,
          role: parsed.role || parsed.designation || initialProfile.role,
          employeeId:
            parsed.worker_id ||
            parsed.employeeId ||
            parsed.nic ||
            (parsed.id ? `W-${parsed.id}` : initialProfile.employeeId),
          phone: parsed.phone_num || parsed.phone || initialProfile.phone,
          email: parsed.email || initialProfile.email,
          address: parsed.address || initialProfile.address,
        };
      }
    } catch (e) {
      console.warn("Failed to load stored user", e);
    }
    return initialProfile;
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isPwModalOpen, setIsPwModalOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ new_password: "", confirm_password: "" });
  const [showPw, setShowPw] = useState({ next: false, confirm: false });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  const getActiveUserId = useCallback(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.id) return parsed.id;
      }
    } catch {}
    const rawId = localStorage.getItem("user_id");
    return rawId ? Number(rawId) : null;
  }, []);

  const fetchProfile = useCallback(async () => {
    const uid = getActiveUserId();
    if (!uid) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}`);
      if (!res.ok) return;
      const data = await res.json();
      const initials = (data.name || "U")
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase() || "U";
      setUser((prev) => ({
        ...prev,
        ...data,
        initials,
        phone: data.phone_num || prev.phone,
        address: data.address ?? "",
      }));
    } catch {
      // ignore network error
    }
  }, [getActiveUserId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSave = async (updatedData) => {
    const uid = user.id || getActiveUserId();
    if (uid) {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/users/${uid}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: updatedData.name,
            email: updatedData.email,
            phone_num: updatedData.phone,
            address: updatedData.address,
          }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.detail || "Unable to update profile.");
        }
        const saved = await res.json();
        updatedData = { ...updatedData, ...saved, phone: saved.phone_num };
        setProfileMsg("Profile updated successfully!");
        setTimeout(() => setProfileMsg(""), 3000);
      } catch (err) {
        if (err instanceof Error && err.message) {
          throw err;
        }
      }
    }
    setUser((prev) => {
      const next = { ...prev, ...updatedData };
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          localStorage.setItem("user", JSON.stringify({ ...parsed, ...updatedData }));
          window.dispatchEvent(new Event("tee-user-updated"));
        }
      } catch {}
      return next;
    });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    const uid = user.id || getActiveUserId();
    if (!file || !uid) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/avatar`, {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => ({ ...prev, profile_image: data.profile_image }));
        try {
          const stored = localStorage.getItem("user");
          if (stored) {
            const parsed = JSON.parse(stored);
            localStorage.setItem("user", JSON.stringify({ ...parsed, profile_image: data.profile_image }));
            window.dispatchEvent(new Event("tee-user-updated"));
          }
        } catch {}
        setProfileMsg("Profile photo updated!");
        setTimeout(() => setProfileMsg(""), 3000);
      }
    } catch {}
  };

  const handleAvatarRemove = async () => {
    const uid = user.id || getActiveUserId();
    if (!uid) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/avatar`, {
        method: "DELETE",
      });
      if (res.ok) {
        setUser((prev) => ({ ...prev, profile_image: null }));
        try {
          const stored = localStorage.getItem("user");
          if (stored) {
            const parsed = JSON.parse(stored);
            localStorage.setItem("user", JSON.stringify({ ...parsed, profile_image: null }));
            window.dispatchEvent(new Event("tee-user-updated"));
          }
        } catch {}
        setIsAvatarModalOpen(false);
        setProfileMsg("Profile photo removed!");
        setTimeout(() => setProfileMsg(""), 3000);
      }
    } catch {}
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (pwForm.new_password.length < 6) {
      setPwErr("New password must be at least 6 characters.");
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwErr("New password and confirm password do not match.");
      return;
    }
    const uid = user.id || getActiveUserId();
    if (!uid) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          new_password: pwForm.new_password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPwErr(data.detail || "Unable to change password.");
        return;
      }
      setPwMsg("Password updated successfully!");
      setPwForm({ new_password: "", confirm_password: "" });
      setTimeout(() => setIsPwModalOpen(false), 1200);
    } catch {
      setPwErr("Network error while updating password.");
    }
  };

  const statusItems = [
    { label: "Role", value: user.role },
    { label: "Employee ID", value: user.employeeId },
    { label: "Joined", value: user.joined || "Jan 2021" },
    { label: "Tenure", value: user.tenure || "3 years" },
  ];

  const contactItems = [
    { icon: Phone, label: "Phone", value: user.phone },
    { icon: MapPin, label: "Address", value: user.address },
    { icon: Mail, label: "Email", value: user.email },
  ];

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      {/* ---- Header ---- */}
      <Header
        title="Profile"
        user={{ name: user.name, role: user.role, initials: user.initials }}
        onLogout={() => onNavigate("login")}
      />

      {/* ---- Layout with Sidebar and Main Content Area ---- */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="profile" onNavigate={onNavigate} />

        {/* ---- Main Profile Content ---- */}
        <main style={{ flex: 1, minWidth: 0, paddingBottom: "var(--space-12)", overflowX: "hidden" }}>
          {/* Back Navigation Bar */}
          <div
            style={{
              padding: "var(--space-3) var(--space-6)",
              background: "var(--color-card)",
              borderBottom: "1px solid var(--color-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "var(--color-hover-green)",
                border: "1px solid var(--color-primary)",
                padding: "6px 12px",
                borderRadius: "var(--radius-md)",
                fontSize: "12px",
                fontWeight: 600,
                color: "var(--color-primary)",
                cursor: "pointer",
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </button>
          </div>

          {/* Cover Banner */}
          <div style={{ height: 200, background: "linear-gradient(135deg, var(--color-dark-green) 0%, var(--color-primary) 100%)", width: "100%" }} />

          {/* Profile Container */}
          <div style={{ maxWidth: 1024, margin: "0 auto", padding: "0 var(--space-6)" }}>
            {/* Avatar & Edit Action */}
            <div className="flex-between" style={{ alignItems: "flex-end", marginTop: -60, marginBottom: "var(--space-8)", flexWrap: "wrap", gap: "var(--space-4)" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-4)", flexWrap: "wrap", minWidth: 0 }}>
                <div
                  className="profile-avatar-circle"
                  onClick={() => {
                    if (user.profile_image) setIsAvatarModalOpen(true);
                  }}
                  title={user.profile_image ? "Click to view or remove photo" : undefined}
                  style={{
                    position: "relative",
                    width: 140,
                    height: 140,
                    borderRadius: "var(--radius-full)",
                    background: "var(--color-primary)",
                    border: "5px solid var(--color-bg)",
                    boxShadow: "var(--shadow-card)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "3rem",
                    fontWeight: "var(--fw-medium)",
                    color: "#FFFFFF",
                    userSelect: "none",
                    overflow: "hidden",
                    cursor: user.profile_image ? "pointer" : "default",
                  }}
                >
                  {user.profile_image ? (
                    <img
                      src={user.profile_image.startsWith("http") ? user.profile_image : `${API_BASE_URL}${user.profile_image}`}
                      alt={user.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    user.initials
                  )}
                  <label
                    title="Upload Profile Photo"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: "absolute",
                      bottom: 6,
                      right: 10,
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "var(--color-card)",
                      color: "var(--color-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      boxShadow: "var(--shadow-card)",
                    }}
                  >
                    <Camera size={16} />
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarUpload} />
                  </label>
                </div>

                <div style={{ paddingBottom: "var(--space-3)" }}>
                  <h1 className="page-title" style={{ margin: 0 }}>{user.name}</h1>
                  {profileMsg && <div style={{ color: "#16A34A", fontSize: "0.85rem", marginTop: 4 }}>{profileMsg}</div>}
                </div>
              </div>

              <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-3)", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setPwErr("");
                    setPwMsg("");
                    setIsPwModalOpen(true);
                  }}
                  style={{ padding: "var(--space-2) var(--space-4)", display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <Lock size={15} /> Change Password
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setIsEditing(true)}
                  style={{ padding: "var(--space-2) var(--space-4)" }}
                >
                  <Pencil size={15} /> Edit Profile
                </button>
              </div>
            </div>

            {/* Cards Grid: Account Status & Contact */}
            <div className="grid-2">
              {/* Left Card: Account Status */}
              <div style={{ background: "var(--color-hover-green)", border: "1px solid var(--color-primary)", borderRadius: "var(--radius-lg)", padding: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
                <h2 className="section-title" style={{ margin: 0 }}>Account Status</h2>
                <div className="flex-col gap-md">
                  {statusItems.map((item) => (
                    <div key={item.label}>
                      <div style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)" }}>{item.label}</div>
                      <div style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)", marginTop: 2 }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Card: Contact & Personal */}
              <div style={{ background: "var(--color-hover-green)", border: "1px solid var(--color-primary)", borderRadius: "var(--radius-lg)", padding: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
                <h2 className="section-title" style={{ margin: 0 }}>Contact & Personal</h2>
                <div className="flex-col gap-md">
                  {contactItems.map(({ icon: Icon, label, value }) => (
                    <div key={label} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-4)" }}>
                      <div style={{ marginTop: 3, color: "var(--color-text-primary)", flexShrink: 0 }}>
                        <Icon size={24} />
                      </div>
                      <div>
                        <div style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)" }}>{label}</div>
                        <div style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)", marginTop: 2, wordBreak: "break-all" }}>{value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ---- Full-Width Footer across entire bottom ---- */}
      <Footer />

      {/* ---- Reusable Edit Profile Modal ---- */}
      <EditProfileModal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        initialData={user}
        onSave={handleSave}
      />

      {/* ---- Profile Photo Preview & Remove Modal ---- */}
      {isAvatarModalOpen && user.profile_image && (
        <div className="modal-backdrop" onClick={() => setIsAvatarModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 420, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ marginBottom: 16 }}>
              <h2 className="section-title" style={{ margin: 0 }}>Profile Photo</h2>
              <button type="button" className="btn-icon" onClick={() => setIsAvatarModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
              <img
                src={user.profile_image.startsWith("http") ? user.profile_image : `${API_BASE_URL}${user.profile_image}`}
                alt={user.name}
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "4px solid var(--color-primary)",
                  boxShadow: "var(--shadow-card)",
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
              <label className="btn-secondary" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Camera size={15} /> Change Photo
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    handleAvatarUpload(e);
                    setIsAvatarModalOpen(false);
                  }}
                />
              </label>
              <button
                type="button"
                className="btn-primary"
                style={{ background: "#DC2626", borderColor: "#DC2626", display: "inline-flex", alignItems: "center", gap: 6 }}
                onClick={handleAvatarRemove}
              >
                <Trash2 size={15} /> Remove Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---- Change Password Modal ---- */}
      {isPwModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsPwModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ marginBottom: 16 }}>
              <h2 className="section-title" style={{ margin: 0 }}>Change Password</h2>
              <button type="button" className="btn-icon" onClick={() => setIsPwModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {pwErr && <div style={{ color: "#DC2626", marginBottom: 10, fontSize: "0.85rem" }}>{pwErr}</div>}
            {pwMsg && <div style={{ color: "#16A34A", marginBottom: 10, fontSize: "0.85rem" }}>{pwMsg}</div>}
            <form onSubmit={handleChangePassword} className="flex-col gap-sm">
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    type={showPw.next ? "text" : "password"}
                    className="input-primary"
                    required
                    minLength={6}
                    value={pwForm.new_password}
                    onChange={(e) => setPwForm((p) => ({ ...p, new_password: e.target.value }))}
                    style={{ width: "100%", paddingRight: 38 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((p) => ({ ...p, next: !p.next }))}
                    aria-label={showPw.next ? "Hide password" : "Show password"}
                    style={{ position: "absolute", right: 10, background: "none", border: "none", padding: 4, display: "flex", alignItems: "center", color: "#6B7280", cursor: "pointer" }}
                  >
                    {showPw.next ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    type={showPw.confirm ? "text" : "password"}
                    className="input-primary"
                    required
                    minLength={6}
                    value={pwForm.confirm_password}
                    onChange={(e) => setPwForm((p) => ({ ...p, confirm_password: e.target.value }))}
                    style={{ width: "100%", paddingRight: 38 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))}
                    aria-label={showPw.confirm ? "Hide password" : "Show password"}
                    style={{ position: "absolute", right: 10, background: "none", border: "none", padding: 4, display: "flex", alignItems: "center", color: "#6B7280", cursor: "pointer" }}
                  >
                    {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
                <button type="button" className="btn-secondary" onClick={() => setIsPwModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
