import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import EditProfileModal from "./EditProfileModal.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import ProfileInfoCards from "./components/profile/ProfileInfoCards.jsx";
import AdminProfileActions from "./components/profile/AdminProfileActions.jsx";
import ChangeRoleModal from "./components/profile/ChangeRoleModal.jsx";
import DeactivateUserModal from "./components/profile/DeactivateUserModal.jsx";

const INITIAL = { id: null, name: "Loading...", initials: "US", role: "Worker", employeeId: "—", joined: "—", tenure: "—", phone: "—", address: "—", email: "—", status: "Active" };
const toInitials = (name) => (name || "U").split(" ").filter(Boolean).map((n) => n[0]).join("").substring(0, 2).toUpperCase() || "U";

export default function UserProfileForAdmin({ onNavigate = () => {} }) {
  const [user, setUser] = useState(INITIAL);
  const [isEditing, setIsEditing] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(INITIAL.role);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState("");

  const showNotification = (msg) => { setActionSuccessMessage(msg); setTimeout(() => setActionSuccessMessage(""), 3500); };

  const getTargetUserId = useCallback(() => {
    const selected = localStorage.getItem("selected_user_id");
    if (selected) return Number(selected);
    const own = localStorage.getItem("user_id");
    if (own) return Number(own);
    try { const p = JSON.parse(localStorage.getItem("user") || "{}"); if (p.id) return p.id; } catch { /* ignore */ }
    return null;
  }, []);

  useEffect(() => {
    const targetId = getTargetUserId();
    if (!targetId) return;
    let active = true;
    authFetch(`${API_BASE_URL}/api/users/${targetId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const normalized = String(data.status || "active").trim().toLowerCase();
        setUser({ ...INITIAL, ...data, initials: toInitials(data.name), phone: data.phone_num || "Not set", address: data.address || "Not set", status: normalized.charAt(0).toUpperCase() + normalized.slice(1), rawStatus: normalized });
        setSelectedRole(data.role || "Worker");
      })
      .catch(() => {});
    return () => { active = false; };
  }, [getTargetUserId]);

  const handleSaveProfile = async (updatedData) => {
    if (!user.id) return;
    const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: updatedData.name, email: updatedData.email, phone_num: updatedData.phone, address: updatedData.address }),
    });
    if (!res.ok) { const errData = await res.json().catch(() => ({})); throw new Error(errData.detail || "Unable to update user profile."); }
    const saved = await res.json();
    setUser((prev) => ({ ...prev, ...saved, initials: toInitials(saved.name), phone: saved.phone_num || "Not set", address: saved.address || "Not set" }));
    showNotification("User profile updated successfully!");
  };

  const handleSaveRole = async (e) => {
    e.preventDefault(); if (!user.id) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}/role`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: selectedRole }) });
      if (res.ok) {
        const saved = await res.json();
        setUser((prev) => ({ ...prev, role: saved.role }));
        setIsRoleModalOpen(false); showNotification(`User role changed to ${saved.role} successfully!`);
      }
    } catch { /* ignore */ }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!user.id) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
      if (res.ok) {
        const saved = await res.json();
        const normalized = String(saved.status || nextStatus).trim().toLowerCase();
        const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);
        setUser((prev) => ({ ...prev, status: label, rawStatus: normalized }));
        setIsDeactivateModalOpen(false);
        const msgMap = { active: "User has been activated successfully.", hold: "User has been placed on hold.", deactivated: "User has been permanently deactivated." };
        showNotification(msgMap[normalized] || `User status updated to ${label}.`);
      }
    } catch { /* ignore */ }
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header title="Workers & Blocks" crumbs={[{ label: "Home", href: "#" }, { label: "Dashboard", href: "#" }]} user={{ name: "Admin", role: "Administrator", initials: "AD" }} onLogout={() => onNavigate("login")} />
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="users" onNavigate={onNavigate} />
        <main style={{ flex: 1, minWidth: 0, paddingBottom: "var(--space-12)", overflowX: "hidden" }}>
          <div style={{ padding: "var(--space-3) var(--space-6)", background: "var(--color-card)", borderBottom: "1px solid var(--color-border)" }}>
            <button type="button" className="btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", fontSize: "12px" }} onClick={() => onNavigate("users")}>
              <ArrowLeft size={15} /> Back to User Management
            </button>
          </div>
          <div style={{ height: 200, background: "linear-gradient(135deg, var(--color-dark-green) 0%, var(--color-primary) 100%)", width: "100%" }} />
          <div style={{ maxWidth: 1024, margin: "0 auto", padding: "0 var(--space-6)" }}>
            <div className="flex-between" style={{ alignItems: "flex-end", marginTop: -70, marginBottom: "var(--space-8)", flexWrap: "wrap", gap: "var(--space-4)" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-4)", flexWrap: "wrap", minWidth: 0 }}>
                <div className="profile-avatar-circle" style={{ width: 140, height: 140, borderRadius: "var(--radius-full)", background: "var(--color-primary)", border: "5px solid #FFFFFF", boxShadow: "var(--shadow-card)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem", fontWeight: "var(--fw-medium)", color: "#FFFFFF", userSelect: "none" }}>
                  {user.initials}
                </div>
                <div style={{ paddingBottom: "var(--space-3)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <h1 className="page-title" style={{ margin: 0 }}>{user.name}</h1>
                    {user.status === "Deactivated" && <span className="badge-danger" style={{ fontSize: "var(--fs-xs)" }}>Deactivated</span>}
                  </div>
                </div>
              </div>
              <AdminProfileActions
                user={user}
                targetId={user.id ?? getTargetUserId()}
                onStatusChange={handleStatusChange}
                onOpenDeactivate={() => setIsDeactivateModalOpen(true)}
                onOpenRoleModal={() => { setSelectedRole(user.role); setIsRoleModalOpen(true); }}
                onOpenEdit={() => setIsEditing(true)}
              />
            </div>
            {actionSuccessMessage && (
              <div className="alert alert-success" style={{ marginBottom: "var(--space-6)" }}>
                <Check size={18} /><span>{actionSuccessMessage}</span>
              </div>
            )}
            <ProfileInfoCards user={user} darkTitle />
          </div>
        </main>
      </div>
      <Footer />
      <EditProfileModal isOpen={isEditing} onClose={() => setIsEditing(false)} initialData={user} onSave={handleSaveProfile} title="Edit User Profile" />
      {isRoleModalOpen && <ChangeRoleModal userName={user.name} selectedRole={selectedRole} setSelectedRole={setSelectedRole} onClose={() => setIsRoleModalOpen(false)} onSubmit={handleSaveRole} />}
      {isDeactivateModalOpen && <DeactivateUserModal userName={user.name} onClose={() => setIsDeactivateModalOpen(false)} onConfirm={() => handleStatusChange("deactivated")} />}
    </div>
  );
}
