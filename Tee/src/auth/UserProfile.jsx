import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Camera, Lock, Pencil } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import EditProfileModal from "./EditProfileModal.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import ProfileInfoCards from "./components/profile/ProfileInfoCards.jsx";
import AvatarPreviewModal from "./components/profile/AvatarPreviewModal.jsx";
import ChangePasswordModal from "./components/profile/ChangePasswordModal.jsx";

const INITIAL = { name: "User", initials: "U", role: "Field Worker", employeeId: "—", joined: "—", tenure: "—", phone: "—", address: "—", email: "—" };
const toInitials = (name) => (name || "U").split(" ").filter(Boolean).map((n) => n[0]).join("").substring(0, 2).toUpperCase() || "U";

function loadInitialUser() {
  try {
    const stored = sessionStorage.getItem("tee-worker") || sessionStorage.getItem("tee-user") || localStorage.getItem("user");
    if (!stored) return INITIAL;
    const parsed = JSON.parse(stored);
    const name = parsed.name || parsed.full_name || parsed.username || INITIAL.name;
    return { ...INITIAL, ...parsed, name, initials: toInitials(name), role: parsed.role || parsed.designation || INITIAL.role, employeeId: parsed.worker_id || parsed.employeeId || parsed.nic || (parsed.id ? `W-${parsed.id}` : "—"), phone: parsed.phone_num || parsed.phone || "—", email: parsed.email || "—", address: parsed.address || "—" };
  } catch { return INITIAL; }
}

function syncStoredUser(patch) {
  try {
    const stored = localStorage.getItem("user");
    if (stored) {
      localStorage.setItem("user", JSON.stringify({ ...JSON.parse(stored), ...patch }));
      window.dispatchEvent(new Event("tee-user-updated"));
    }
  } catch { /* ignore */ }
}

export default function UserProfile({ onNavigate = () => {} }) {
  const [user, setUser] = useState(loadInitialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isPwModalOpen, setIsPwModalOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ new_password: "", confirm_password: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  const getActiveUserId = useCallback(() => {
    try { const p = JSON.parse(localStorage.getItem("user") || "{}"); if (p.id) return p.id; } catch { /* ignore */ }
    const rawId = localStorage.getItem("user_id");
    return rawId ? Number(rawId) : null;
  }, []);

  useEffect(() => {
    const uid = getActiveUserId();
    if (!uid) return;
    let active = true;
    authFetch(`${API_BASE_URL}/api/users/${uid}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setUser((prev) => ({ ...prev, ...data, initials: toInitials(data.name), phone: data.phone_num || prev.phone, address: data.address ?? "" }));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [getActiveUserId]);

  const flashMsg = (msg) => { setProfileMsg(msg); setTimeout(() => setProfileMsg(""), 3000); };

  const handleSave = async (updatedData) => {
    const uid = user.id || getActiveUserId();
    if (uid) {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: updatedData.name, email: updatedData.email, phone_num: updatedData.phone, address: updatedData.address }),
      });
      if (!res.ok) { const errData = await res.json().catch(() => ({})); throw new Error(errData.detail || "Unable to update profile."); }
      const saved = await res.json();
      updatedData = { ...updatedData, ...saved, phone: saved.phone_num };
      flashMsg("Profile updated successfully!");
    }
    setUser((prev) => ({ ...prev, ...updatedData }));
    syncStoredUser(updatedData);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]; const uid = user.id || getActiveUserId();
    if (!file || !uid) return;
    const formData = new FormData(); formData.append("file", file);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/avatar`, { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => ({ ...prev, profile_image: data.profile_image }));
        syncStoredUser({ profile_image: data.profile_image });
        flashMsg("Profile photo updated!");
      }
    } catch { /* ignore */ }
  };

  const handleAvatarRemove = async () => {
    const uid = user.id || getActiveUserId(); if (!uid) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/avatar`, { method: "DELETE" });
      if (res.ok) {
        setUser((prev) => ({ ...prev, profile_image: null }));
        syncStoredUser({ profile_image: null });
        setIsAvatarModalOpen(false); flashMsg("Profile photo removed!");
      }
    } catch { /* ignore */ }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault(); setPwErr(""); setPwMsg("");
    if (pwForm.new_password.length < 6) { setPwErr("New password must be at least 6 characters."); return; }
    if (pwForm.new_password !== pwForm.confirm_password) { setPwErr("New password and confirm password do not match."); return; }
    const uid = user.id || getActiveUserId(); if (!uid) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/change-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ new_password: pwForm.new_password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setPwErr(data.detail || "Unable to change password."); return; }
      setPwMsg("Password updated successfully!"); setPwForm({ new_password: "", confirm_password: "" });
      setTimeout(() => setIsPwModalOpen(false), 1200);
    } catch { setPwErr("Network error while updating password."); }
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header title="Profile" user={{ name: user.name, role: user.role, initials: user.initials }} onLogout={() => onNavigate("login")} />
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="profile" onNavigate={onNavigate} />
        <main style={{ flex: 1, minWidth: 0, paddingBottom: "var(--space-12)", overflowX: "hidden" }}>
          <div style={{ padding: "var(--space-3) var(--space-6)", background: "var(--color-card)", borderBottom: "1px solid var(--color-border)" }}>
            <button type="button" onClick={() => onNavigate("dashboard")} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--color-hover-green)", border: "1px solid var(--color-primary)", padding: "6px 12px", borderRadius: "var(--radius-md)", fontSize: "12px", fontWeight: 600, color: "var(--color-primary)", cursor: "pointer" }}>
              <ArrowLeft size={16} /><span>Back to Dashboard</span>
            </button>
          </div>
          <div style={{ height: 200, background: "linear-gradient(135deg, var(--color-dark-green) 0%, var(--color-primary) 100%)", width: "100%" }} />
          <div style={{ maxWidth: 1024, margin: "0 auto", padding: "0 var(--space-6)" }}>
            <div className="flex-between" style={{ alignItems: "flex-end", marginTop: -60, marginBottom: "var(--space-8)", flexWrap: "wrap", gap: "var(--space-4)" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-4)", flexWrap: "wrap", minWidth: 0 }}>
                <div className="profile-avatar-circle" onClick={() => user.profile_image && setIsAvatarModalOpen(true)} style={{ position: "relative", width: 140, height: 140, borderRadius: "var(--radius-full)", background: "var(--color-primary)", border: "5px solid var(--color-bg)", boxShadow: "var(--shadow-card)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem", fontWeight: "var(--fw-medium)", color: "#FFFFFF", overflow: "hidden", cursor: user.profile_image ? "pointer" : "default" }}>
                  {user.profile_image ? <img src={user.profile_image.startsWith("http") ? user.profile_image : `${API_BASE_URL}${user.profile_image}`} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : user.initials}
                  <label title="Upload Profile Photo" onClick={(e) => e.stopPropagation()} style={{ position: "absolute", bottom: 6, right: 10, width: 32, height: 32, borderRadius: "50%", background: "var(--color-card)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "var(--shadow-card)" }}>
                    <Camera size={16} /><input type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarUpload} />
                  </label>
                </div>
                <div style={{ paddingBottom: "var(--space-3)" }}>
                  <h1 className="page-title" style={{ margin: 0 }}>{user.name}</h1>
                  {profileMsg && <div style={{ color: "#16A34A", fontSize: "0.85rem", marginTop: 4 }}>{profileMsg}</div>}
                </div>
              </div>
              <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-3)", flexWrap: "wrap" }}>
                <button type="button" className="btn-secondary" onClick={() => { setPwErr(""); setPwMsg(""); setIsPwModalOpen(true); }} style={{ padding: "var(--space-2) var(--space-4)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Lock size={15} /> Change Password
                </button>
                <button type="button" className="btn-primary" onClick={() => setIsEditing(true)} style={{ padding: "var(--space-2) var(--space-4)" }}>
                  <Pencil size={15} /> Edit Profile
                </button>
              </div>
            </div>
            <ProfileInfoCards user={user} />
          </div>
        </main>
      </div>
      <Footer />
      <EditProfileModal isOpen={isEditing} onClose={() => setIsEditing(false)} initialData={user} onSave={handleSave} />
      {isAvatarModalOpen && <AvatarPreviewModal user={user} onClose={() => setIsAvatarModalOpen(false)} onUpload={handleAvatarUpload} onRemove={handleAvatarRemove} />}
      {isPwModalOpen && <ChangePasswordModal pwForm={pwForm} setPwForm={setPwForm} pwErr={pwErr} pwMsg={pwMsg} onClose={() => setIsPwModalOpen(false)} onSubmit={handleChangePassword} />}
    </div>
  );
}
