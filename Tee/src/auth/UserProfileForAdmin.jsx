import React, { useState, useEffect, useCallback } from "react";
import {
  Pencil,
  Phone,
  MapPin,
  Mail,
  X,
  Check,
  UserCheck,
  AlertTriangle,
  Shield,
  ArrowLeft,
} from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import EditProfileModal from "./EditProfileModal.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

const initialProfile = {
  id: null,
  name: "Loading...",
  initials: "US",
  role: "Worker",
  employeeId: "—",
  joined: "—",
  tenure: "—",
  phone: "—",
  address: "—",
  email: "—",
  status: "Active",
};

function toInitials(name) {
  return (
    (name || "U")
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "U"
  );
}

/**
 * UserProfileForAdmin
 * Admin view of user profiles fully styled with index.css classes & design tokens.
 */
export default function UserProfileForAdmin({ onNavigate = () => { } }) {
  const [user, setUser] = useState(initialProfile);

  // Modal states
  const [isEditing, setIsEditing] = useState(false);

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(user.role);

  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState("");

  const showNotification = (msg) => {
    setActionSuccessMessage(msg);
    setTimeout(() => setActionSuccessMessage(""), 3500);
  };

  const getTargetUserId = useCallback(() => {
    const selected = localStorage.getItem("selected_user_id");
    if (selected) return Number(selected);
    const own = localStorage.getItem("user_id");
    if (own) return Number(own);
    try {
      const parsed = JSON.parse(localStorage.getItem("user") || "{}");
      if (parsed.id) return parsed.id;
    } catch {}
    return null;
  }, []);

  const loadTargetUser = useCallback(async () => {
    const targetId = getTargetUserId();
    if (!targetId) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${targetId}`);
      if (!res.ok) return;
      const data = await res.json();
      const normalizedStatus = String(data.status || "active").trim().toLowerCase();
      const statusLabel = normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1);
      setUser({
        ...initialProfile,
        ...data,
        initials: toInitials(data.name),
        phone: data.phone_num || "Not set",
        address: data.address || "Not set",
        status: statusLabel,
        rawStatus: normalizedStatus,
      });
      setSelectedRole(data.role || "Worker");
    } catch {}
  }, [getTargetUserId]);

  useEffect(() => {
    loadTargetUser();
  }, [loadTargetUser]);

  // Handle Edit Profile Save
  const handleSaveProfile = async (updatedData) => {
    if (!user.id) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}`, {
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
        throw new Error(errData.detail || "Unable to update user profile.");
      }
      const saved = await res.json();
      setUser((prev) => ({
        ...prev,
        ...saved,
        initials: toInitials(saved.name),
        phone: saved.phone_num || "Not set",
        address: saved.address || "Not set",
      }));
      showNotification("User profile updated successfully!");
    } catch (err) {
      if (err instanceof Error && err.message) {
        throw err;
      }
    }
  };

  // Handle Change Role Save
  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!user.id) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selectedRole }),
      });
      if (res.ok) {
        const saved = await res.json();
        setUser((prev) => ({ ...prev, role: saved.role }));
        setIsRoleModalOpen(false);
        showNotification(`User role changed to ${saved.role} successfully!`);
      }
    } catch {}
  };

  // Handle Status Change (active, hold, deactivated)
  const handleStatusChange = async (nextStatus) => {
    if (!user.id) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const saved = await res.json();
        const normalized = String(saved.status || nextStatus).trim().toLowerCase();
        const newStatus = normalized.charAt(0).toUpperCase() + normalized.slice(1);
        setUser((prev) => ({ ...prev, status: newStatus, rawStatus: normalized }));
        setIsDeactivateModalOpen(false);
        const msgMap = {
          active: "User has been activated successfully.",
          hold: "User has been placed on hold.",
          deactivated: "User has been permanently deactivated.",
        };
        showNotification(msgMap[normalized] || `User status updated to ${newStatus}.`);
      }
    } catch {}
  };

  const statusItems = [
    { label: "Role", value: user.role },
    { label: "Employee ID", value: user.employeeId },
    { label: "Joined", value: user.joined || "—" },
    { label: "Tenure", value: user.tenure || "—" },
  ];

  const contactItems = [
    { icon: Phone, label: "Phone", value: user.phone },
    { icon: MapPin, label: "Address", value: user.address },
    { icon: Mail, label: "Email", value: user.email },
  ];

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      {/* ---- Top Navigation Bar ---- */}
      <Header
        title="Workers & Blocks"
        crumbs={[
          { label: "Home", href: "#" },
          { label: "Dashboard", href: "#" },
        ]}
        user={{ name: "Admin", role: "Administrator", initials: "AD" }}
        onLogout={() => onNavigate("login")}
      />

      {/* ---- Main Layout (Sidebar + Main Content) ---- */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="users" onNavigate={onNavigate} />

        {/* ---- Profile Content ---- */}
        <main style={{ flex: 1, minWidth: 0, paddingBottom: "var(--space-12)", overflowX: "hidden" }}>
          <div style={{ padding: "var(--space-3) var(--space-6)", background: "var(--color-card)", borderBottom: "1px solid var(--color-border)" }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", fontSize: "12px" }}
              onClick={() => onNavigate("users")}
            >
              <ArrowLeft size={15} /> Back to User Management
            </button>
          </div>
          {/* Cover Banner */}
          <div
            style={{
              height: 200,
              background: "linear-gradient(135deg, var(--color-dark-green) 0%, var(--color-primary) 100%)",
              width: "100%",
            }}
          />

          {/* Profile Container */}
          <div style={{ maxWidth: 1024, margin: "0 auto", padding: "0 var(--space-6)" }}>
            {/* Header section: Avatar, User Info & Action Buttons */}
            <div
              className="flex-between"
              style={{
                alignItems: "flex-end",
                marginTop: -70,
                marginBottom: "var(--space-8)",
                flexWrap: "wrap",
                gap: "var(--space-4)",
              }}
            >
              {/* Avatar & Name */}
              <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-4)", flexWrap: "wrap", minWidth: 0 }}>
                <div
                  className="profile-avatar-circle"
                  style={{
                    width: 140,
                    height: 140,
                    borderRadius: "var(--radius-full)",
                    background: "var(--color-primary)",
                    border: "5px solid #FFFFFF",
                    boxShadow: "var(--shadow-card)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "3rem",
                    fontWeight: "var(--fw-medium)",
                    color: "#FFFFFF",
                    userSelect: "none",
                  }}
                >
                  {user.initials}
                </div>

                <div style={{ paddingBottom: "var(--space-3)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <h1 className="page-title" style={{ margin: 0 }}>
                      {user.name}
                    </h1>
                    {user.status === "Deactivated" && (
                      <span className="badge-danger" style={{ fontSize: "var(--fs-xs)" }}>
                        Deactivated
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Deactivate | Change Role | Edit Profile */}
              <div
                className="flex-center"
                style={{
                  gap: "var(--space-3)",
                  marginBottom: "var(--space-3)",
                  flexWrap: "wrap",
                }}
              >
                {/* 1. Status Action Buttons (hidden for own admin account or permanently deactivated users) */}
                {(() => {
                  const ownId = Number(localStorage.getItem("user_id") || 0);
                  const targetId = user.id ?? getTargetUserId();
                  const isSelf = Boolean(ownId && targetId && targetId === ownId);
                  const currentStatus = (user.rawStatus || user.status || "active").toLowerCase();
                  if (!user.id || isSelf) return null;
                  if (currentStatus === "deactivated") {
                    return (
                      <span
                        style={{
                          background: "rgba(229, 57, 53, 0.12)",
                          color: "var(--color-danger)",
                          borderRadius: "var(--radius-sm)",
                          padding: "var(--space-2) var(--space-4)",
                          fontSize: "var(--fs-sm)",
                          fontWeight: "var(--fw-semibold)",
                        }}
                      >
                        Permanently Deactivated
                      </span>
                    );
                  }
                  return (
                    <>
                      {(currentStatus === "pending" || currentStatus === "hold") && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange("active")}
                          style={{
                            background: "rgba(67, 160, 71, 0.14)",
                            color: "var(--color-success)",
                            border: "none",
                            borderRadius: "var(--radius-sm)",
                            padding: "var(--space-2) var(--space-4)",
                            fontSize: "var(--fs-sm)",
                            fontWeight: "var(--fw-semibold)",
                            cursor: "pointer",
                          }}
                          className="hover-fade"
                        >
                          {currentStatus === "pending" ? "Approve" : "Activate"}
                        </button>
                      )}
                      {currentStatus === "active" && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange("hold")}
                          style={{
                            background: "rgba(217, 119, 6, 0.14)",
                            color: "#D97706",
                            border: "none",
                            borderRadius: "var(--radius-sm)",
                            padding: "var(--space-2) var(--space-4)",
                            fontSize: "var(--fs-sm)",
                            fontWeight: "var(--fw-semibold)",
                            cursor: "pointer",
                          }}
                          className="hover-fade"
                        >
                          Hold
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsDeactivateModalOpen(true)}
                        style={{
                          background: "rgba(229, 57, 53, 0.12)",
                          color: "var(--color-danger)",
                          border: "none",
                          borderRadius: "var(--radius-sm)",
                          padding: "var(--space-2) var(--space-4)",
                          fontSize: "var(--fs-sm)",
                          fontWeight: "var(--fw-semibold)",
                          cursor: "pointer",
                        }}
                        className="hover-fade"
                      >
                        Deactivate
                      </button>
                    </>
                  );
                })()}

                {/* 2. Change Role Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole(user.role);
                    setIsRoleModalOpen(true);
                  }}
                  style={{
                    background: "var(--color-dark-green)",
                    color: "var(--color-text-inverse)",
                    border: "none",
                    borderRadius: "var(--radius-sm)",
                    padding: "var(--space-2) var(--space-4)",
                    fontSize: "var(--fs-sm)",
                    fontWeight: "var(--fw-semibold)",
                    cursor: "pointer",
                    transition: "background-color var(--transition-fast)",
                  }}
                  className="hover-lift"
                >
                  Change Role
                </button>

                {/* 3. Edit Profile Button */}
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  style={{
                    background: "var(--color-primary)",
                    color: "var(--color-text-inverse)",
                    border: "none",
                    borderRadius: "var(--radius-sm)",
                    padding: "var(--space-2) var(--space-4)",
                    fontSize: "var(--fs-sm)",
                    fontWeight: "var(--fw-semibold)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-2)",
                  }}
                  className="hover-lift"
                >
                  <Pencil size={15} /> Edit Profile
                </button>
              </div>
            </div>

            {/* Success Alert Notification */}
            {actionSuccessMessage && (
              <div className="alert alert-success" style={{ marginBottom: "var(--space-6)" }}>
                <Check size={18} />
                <span>{actionSuccessMessage}</span>
              </div>
            )}

            {/* Two-Column Cards Layout */}
            <div className="grid-2">
              {/* Left Card: Account Status */}
              <div
                style={{
                  background: "var(--color-hover-green)",
                  border: "1px solid var(--color-primary)",
                  borderRadius: "var(--radius-lg)",
                  padding: "var(--space-6)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-5)",
                }}
              >
                <h2 className="section-title" style={{ margin: 0, color: "var(--color-dark-green)" }}>
                  Account Status
                </h2>
                <div className="flex-col gap-md">
                  {statusItems.map((item) => (
                    <div key={item.label}>
                      <div
                        style={{
                          fontSize: "var(--fs-md)",
                          fontWeight: "var(--fw-bold)",
                          color: "var(--color-text-primary)",
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: "var(--fs-sm)",
                          color: "var(--color-text-secondary)",
                          marginTop: 2,
                        }}
                      >
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Card: Contact & Personal */}
              <div
                style={{
                  background: "var(--color-hover-green)",
                  border: "1px solid var(--color-primary)",
                  borderRadius: "var(--radius-lg)",
                  padding: "var(--space-6)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-5)",
                }}
              >
                <h2 className="section-title" style={{ margin: 0, color: "var(--color-dark-green)" }}>
                  Contact & Personal
                </h2>
                <div className="flex-col gap-md">
                  {contactItems.map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "var(--space-4)",
                      }}
                    >
                      <div
                        style={{
                          marginTop: 3,
                          color: "var(--color-text-primary)",
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={24} />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: "var(--fs-md)",
                            fontWeight: "var(--fw-bold)",
                            color: "var(--color-text-primary)",
                          }}
                        >
                          {label}
                        </div>
                        <div
                          style={{
                            fontSize: "var(--fs-sm)",
                            color: "var(--color-text-secondary)",
                            marginTop: 2,
                            wordBreak: "break-all",
                          }}
                        >
                          {value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ---- Footer ---- */}
      <Footer />

      {/* ======================================================== */}
      {/* 1. Reusable Edit Profile Modal                           */}
      {/* ======================================================== */}
      <EditProfileModal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        initialData={user}
        onSave={handleSaveProfile}
        title="Edit User Profile"
      />

      {/* ======================================================== */}
      {/* 2. Change Role Modal                                     */}
      {/* ======================================================== */}
      {isRoleModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsRoleModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div className="flex-center gap-xs">
                <Shield size={20} color="var(--color-primary)" />
                <h2 className="section-title" style={{ margin: 0 }}>
                  Change User Role
                </h2>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setIsRoleModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="flex-col gap-md" style={{ paddingTop: "var(--space-2)" }}>
              <p className="subtitle" style={{ margin: 0 }}>
                Select a new role for <strong>{user.name}</strong>:
              </p>

              <div className="flex-col gap-sm">
                {["Manager", "Supervisor", "Worker", "Admin"].map((r) => {
                  const isSelected = selectedRole === r;
                  return (
                    <label
                      key={r}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-3)",
                        padding: "var(--space-3) var(--space-4)",
                        borderRadius: "var(--radius-md)",
                        border: isSelected ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                        background: isSelected ? "var(--color-hover-green)" : "var(--color-card)",
                        cursor: "pointer",
                        transition: "all var(--transition-fast)",
                      }}
                    >
                      <input
                        type="radio"
                        name="userRole"
                        value={r}
                        className="radio-primary"
                        checked={isSelected}
                        onChange={() => setSelectedRole(r)}
                      />
                      <span
                        style={{
                          fontSize: "var(--fs-sm)",
                          fontWeight: isSelected ? "var(--fw-semibold)" : "var(--fw-normal)",
                          color: "var(--color-text-primary)",
                        }}
                      >
                        {r}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="modal-footer" style={{ marginTop: "var(--space-3)" }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsRoleModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Check size={16} /> Update Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. Deactivate / Activate Confirmation Modal               */}
      {/* ======================================================== */}
      {isDeactivateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsDeactivateModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div className="flex-center gap-xs">
                <AlertTriangle size={20} color="var(--color-danger)" />
                <h2 className="section-title" style={{ margin: 0 }}>
                  Permanently Deactivate User
                </h2>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setIsDeactivateModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: "var(--space-2) 0 var(--space-4)" }}>
              <p className="paragraph" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>
                Are you sure you want to permanently deactivate <strong>{user.name}</strong>? They will not be able to log in to the system, and this action cannot be undone.
              </p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsDeactivateModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange("deactivated")}
                className="btn-danger"
              >
                Yes, Permanently Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
