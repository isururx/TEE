import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  UserPlus,
  Upload,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  X,
  Shield,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

const ROLES = ["Admin", "Manager", "Supervisor", "Worker"];
const PAGE_SIZE = 10;

function toInitials(name) {
  return (
    (name || "U")
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

function getRoleBadgeClass(role) {
  const r = (role || "").toLowerCase();
  if (r.includes("admin")) return "badge-danger";
  if (r.includes("manager")) return "badge-info";
  if (r.includes("supervisor")) return "badge-warning";
  return "badge-success";
}

export default function UserManagement({ onNavigate = () => {} }) {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Instant UI search & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  // Single user form
  const [singleForm, setSingleForm] = useState({
    name: "",
    email: "",
    phone_num: "",
    role: "Worker",
    password: "",
    is_active: true,
  });

  // Bulk CSV text
  const [bulkCsvText, setBulkCsvText] = useState(
    "name,email,password,role,phone_num,is_active\n"
  );
  const [bulkResult, setBulkResult] = useState(null);

  const currentUserId = useMemo(() => {
    try {
      const raw = localStorage.getItem("user");
      if (raw) return JSON.parse(raw).id;
    } catch {
      // ignore
    }
    const idStr = localStorage.getItem("user_id");
    return idStr ? Number(idStr) : null;
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users`);
      const data = await res.json().catch(() => []);
      if (!res.ok) {
        throw new Error(data.detail || "Failed to load users.");
      }
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Summary counts
  const summary = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => Boolean(u.is_active)).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [users]);

  // Fast client-side instant search across all user details + status & role filters
  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === "active" && !u.is_active) return false;
      if (statusFilter === "inactive" && u.is_active) return false;
      if (
        roleFilter !== "all" &&
        !(u.role || "").toLowerCase().includes(roleFilter.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      const empId =
        (u.role || "").toLowerCase() === "worker"
          ? `w-${u.id}`
          : `usr-${String(u.id).padStart(3, "0")}`;
      const statusText = u.is_active ? "active" : "inactive pending deactivated";
      const haystack = [
        u.id,
        empId,
        u.name,
        u.email,
        u.phone_num,
        u.role,
        statusText,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, roleFilter]);

  const handleToggleStatus = async (user) => {
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !user.is_active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update user status.");
      showToast(
        `${user.name} is now ${!user.is_active ? "Active (Approved)" : "Deactivated"}.`
      );
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateSingleUser = async (e) => {
    e.preventDefault();
    setModalError("");
    if (!singleForm.name.trim() || !singleForm.email.trim() || singleForm.password.length < 6) {
      setModalError("Name, valid email, and password (min 6 chars) are required.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(singleForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to create user.");
      setShowAddModal(false);
      setSingleForm({
        name: "",
        email: "",
        phone_num: "",
        role: "Worker",
        password: "",
        is_active: true,
      });
      showToast(`User "${data.name}" created successfully.`);
      await loadUsers();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const parseCsvToUsers = (csvText) => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return [];
    const hasHeader = lines[0].toLowerCase().includes("email");
    const dataLines = hasHeader ? lines.slice(1) : lines;
    return dataLines.map((line) => {
      const [name = "", email = "", password = "", role = "Worker", phone_num = "", activeRaw = "true"] =
        line.split(",").map((c) => c.trim());
      return {
        name,
        email,
        password,
        role: role || "Worker",
        phone_num,
        is_active: !["false", "0", "no", "inactive"].includes(activeRaw.toLowerCase()),
      };
    });
  };

  const handleBulkCsvFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBulkCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const sample =
      "name,email,password,role,phone_num,is_active\n" +
      "kamal_perera,kamal@tee.lk,TempPass123,Worker,0771234567,true\n" +
      "nimal_silva,nimal@tee.lk,TempPass123,Supervisor,0719876543,true\n";
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk_users_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setModalError("");
    setBulkResult(null);
    const parsed = parseCsvToUsers(bulkCsvText).filter((u) => u.name && u.email && u.password);
    if (!parsed.length) {
      setModalError("Please provide at least one valid row: name,email,password,role,phone_num,is_active");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users: parsed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Bulk upload failed.");
      setBulkResult(data);
      showToast(`Created ${data.created_count} user(s).`);
      await loadUsers();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to delete user.");
      }
      showToast(`Deleted user "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewAdminProfile = (userId) => {
    localStorage.setItem("selected_user_id", String(userId));
    onNavigate("adminProfile");
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header
        title="User Management"
        crumbs={[
          { label: "Home", href: "#" },
          { label: "Admin", href: "#" },
        ]}
        onSearch={(val) => setSearchQuery(val)}
        onProfile={() => onNavigate("profile")}
      />

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="users" onNavigate={onNavigate} />

        <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6)", overflowX: "hidden" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            {/* Top Header Row + Right-aligned Stacked Action Buttons */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-4)" }}>
              <div>
                <h1 className="page-title" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                  <Shield size={24} color="var(--color-primary)" />
                  User Management
                </h1>
                <p className="text-muted" style={{ margin: "4px 0 0" }}>
                  Manage system users, approve pending accounts, assign roles, and add users individually or in bulk.
                </p>
              </div>

              {/* Two buttons aligned horizontally on the right */}
              <div style={{ display: "flex", flexDirection: "row", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                  onClick={() => {
                    setModalError("");
                    setShowAddModal(true);
                  }}
                >
                  <UserPlus size={16} />
                  Add User
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                  onClick={() => {
                    setModalError("");
                    setBulkResult(null);
                    setShowBulkModal(true);
                  }}
                >
                  <Upload size={16} />
                  Bulk Add Users
                </button>
              </div>
            </div>

            {toast && (
              <div
                className="card"
                style={{
                  padding: "12px 16px",
                  background: "var(--color-primary-light, #E8F5E9)",
                  borderLeft: "4px solid var(--color-primary)",
                  color: "var(--color-dark-green, #1B5E20)",
                  fontWeight: 600,
                }}
              >
                {toast}
              </div>
            )}

            {error && (
              <div
                className="card"
                style={{
                  padding: "12px 16px",
                  background: "#FEF2F2",
                  borderLeft: "4px solid #DC2626",
                  color: "#B91C1C",
                }}
              >
                {error}
              </div>
            )}

            {/* Part 1: User Summary Cards above filter & table */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "var(--space-4)",
              }}
            >
              <div
                className="card"
                style={{ padding: "var(--space-4)", cursor: "pointer" }}
                onClick={() => setStatusFilter("all")}
              >
                <div className="flex-between">
                  <span className="text-muted" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    Total Users
                  </span>
                  <Users size={20} color="var(--color-primary)" />
                </div>
                <div style={{ fontSize: "1.75rem", fontWeight: 700, marginTop: 6 }}>
                  {summary.total}
                </div>
              </div>

              <div
                className="card"
                style={{ padding: "var(--space-4)", cursor: "pointer" }}
                onClick={() => setStatusFilter("active")}
              >
                <div className="flex-between">
                  <span className="text-muted" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    Active Users
                  </span>
                  <UserCheck size={20} color="#16A34A" />
                </div>
                <div style={{ fontSize: "1.75rem", fontWeight: 700, marginTop: 6, color: "#16A34A" }}>
                  {summary.active}
                </div>
              </div>

              <div
                className="card"
                style={{ padding: "var(--space-4)", cursor: "pointer" }}
                onClick={() => setStatusFilter("inactive")}
              >
                <div className="flex-between">
                  <span className="text-muted" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    Pending Users
                  </span>
                  <UserX size={20} color="#D97706" />
                </div>
                <div style={{ fontSize: "1.75rem", fontWeight: 700, marginTop: 6, color: "#D97706" }}>
                  {summary.inactive}
                </div>
              </div>
            </div>

            {/* Part 2: Instant UI Search + Status & Role Filters above table */}
            <div
              className="card"
              style={{
                padding: "var(--space-4)",
                display: "flex",
                flexWrap: "wrap",
                gap: "var(--space-3)",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div className="input-search" style={{ flex: "1 1 280px", maxWidth: 480 }}>
                <Search size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Instant search by name, email, phone, role, ID, or status..."
                />
              </div>

              <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
                <select
                  className="input-primary"
                  style={{ width: 170 }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="all">All Status ({summary.total})</option>
                  <option value="active">Active ({summary.active})</option>
                  <option value="inactive">Pending ({summary.inactive})</option>
                </select>

                <select
                  className="input-primary"
                  style={{ width: 160 }}
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  aria-label="Filter by role"
                >
                  <option value="all">All Roles</option>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Part 3: Users Table */}
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ overflowX: "auto" }}>
                <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--color-bg)", borderBottom: "1px solid var(--color-border)" }}>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>User</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Email</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Phone</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Role</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Status</th>
                      <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan={6} style={{ padding: "24px", textAlign: "center" }}>
                          Loading users...
                        </td>
                      </tr>
                    ) : paginatedUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: "24px", textAlign: "center" }} className="text-muted">
                          No users match your search or filter.
                        </td>
                      </tr>
                    ) : (
                      paginatedUsers.map((u) => (
                        <tr key={u.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div className="avatar" style={{ width: 34, height: 34, fontSize: "0.8rem" }}>
                                {toInitials(u.name)}
                              </div>
                              <div>
                                <div style={{ fontWeight: 600 }}>{u.name}</div>
                                <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                                  ID #{u.id}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px" }}>{u.email}</td>
                          <td style={{ padding: "12px 16px" }}>{u.phone_num || "—"}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <span className={`badge ${getRoleBadgeClass(u.role)}`}>{u.role}</span>
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            {u.is_active ? (
                              <span className="badge badge-success">Active</span>
                            ) : (
                              <span className="badge badge-warning">Pending</span>
                            )}
                          </td>
                          <td style={{ padding: "12px 16px", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ color: "var(--color-primary)" }}
                                onClick={() => handleViewAdminProfile(u.id)}
                                title="Manage Profile"
                                aria-label={`Manage ${u.name}`}
                              >
                                <Eye size={17} />
                              </button>
                              <button
                                type="button"
                                className="btn-icon"
                                style={{
                                  color: "#DC2626",
                                  opacity: u.id === currentUserId ? 0.35 : 1,
                                  cursor: u.id === currentUserId ? "not-allowed" : "pointer",
                                }}
                                disabled={u.id === currentUserId}
                                onClick={() => setDeleteTarget(u)}
                                title={u.id === currentUserId ? "Cannot delete yourself" : "Delete User"}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div
                className="flex-between"
                style={{
                  padding: "12px 16px",
                  borderTop: "1px solid var(--color-border)",
                  background: "var(--color-card)",
                }}
              >
                <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                  Showing {paginatedUsers.length} of {filteredUsers.length} users
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="btn-icon"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-icon"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />

      {/* Single Add User Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div
            className="modal-card"
            style={{ maxWidth: 520, width: "92%", maxHeight: "90vh", overflowY: "auto", padding: "var(--space-5)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header" style={{ marginBottom: 14 }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                Add New User
              </h2>
              <button type="button" className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            {modalError && (
              <div style={{ color: "#DC2626", marginBottom: 10, fontSize: "0.875rem" }}>{modalError}</div>
            )}
            <form onSubmit={handleCreateSingleUser} autoComplete="off" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Username / Name</label>
                  <input
                    className="input-primary"
                    required
                    autoComplete="off"
                    value={singleForm.name}
                    onChange={(e) => setSingleForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. kamal_perera"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="input-primary"
                    required
                    autoComplete="off"
                    value={singleForm.email}
                    onChange={(e) => setSingleForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="user@tee.lk"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <input
                    className="input-primary"
                    value={singleForm.phone_num}
                    onChange={(e) => setSingleForm((p) => ({ ...p, phone_num: e.target.value }))}
                    placeholder="0771234567"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Role</label>
                  <select
                    className="input-primary"
                    value={singleForm.role}
                    onChange={(e) => setSingleForm((p) => ({ ...p, role: e.target.value }))}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Temporary Password</label>
                <input
                  type="password"
                  className="input-primary"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={singleForm.password}
                  onChange={(e) => setSingleForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min 6 characters"
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2, fontSize: "0.9rem" }}>
                <input
                  type="checkbox"
                  checked={singleForm.is_active}
                  onChange={(e) => setSingleForm((p) => ({ ...p, is_active: e.target.checked }))}
                />
                <span>Activate account immediately</span>
              </label>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add Users Modal */}
      {showBulkModal && (
        <div className="modal-backdrop" onClick={() => setShowBulkModal(false)}>
          <div className="modal-card" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ marginBottom: 16 }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                Bulk Add Users (CSV)
              </h2>
              <button type="button" className="btn-icon" onClick={() => setShowBulkModal(false)}>
                <X size={18} />
              </button>
            </div>
            <p className="text-muted" style={{ fontSize: "0.85rem", marginTop: 0 }}>
              Upload a CSV file or paste rows with columns: <code>name,email,password,role,phone_num,is_active</code>
            </p>
            <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
              <label className="btn-secondary" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Upload size={14} />
                Upload CSV
                <input type="file" accept=".csv,text/csv" style={{ display: "none" }} onChange={handleBulkCsvFile} />
              </label>
              <button
                type="button"
                className="btn-secondary"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                onClick={handleDownloadSampleCsv}
              >
                <Download size={14} />
                Sample CSV
              </button>
            </div>
            {modalError && (
              <div style={{ color: "#DC2626", marginBottom: 12, fontSize: "0.875rem" }}>{modalError}</div>
            )}
            {bulkResult && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: "var(--color-bg)",
                  marginBottom: 12,
                  fontSize: "0.85rem",
                }}
              >
                <strong>Created:</strong> {bulkResult.created_count} | <strong>Skipped/Errors:</strong>{" "}
                {bulkResult.error_count}
                {bulkResult.errors?.length > 0 && (
                  <ul style={{ margin: "6px 0 0 18px", color: "#DC2626" }}>
                    {bulkResult.errors.map((er, i) => (
                      <li key={i}>
                        Row {er.row}: {er.error} ({er.email || er.name})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <form onSubmit={handleBulkSubmit}>
              <textarea
                className="input-primary"
                rows={7}
                style={{ width: "100%", fontFamily: "monospace", fontSize: "0.82rem" }}
                value={bulkCsvText}
                onChange={(e) => setBulkCsvText(e.target.value)}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
                <button type="button" className="btn-secondary" onClick={() => setShowBulkModal(false)}>
                  Close
                </button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Importing..." : "Import Users"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <h2 className="section-title" style={{ marginTop: 0, color: "#DC2626" }}>
              Delete User
            </h2>
            <p>
              Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong> ({deleteTarget.email})?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
              <button type="button" className="btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ background: "#DC2626", borderColor: "#DC2626" }}
                disabled={isSubmitting}
                onClick={handleDeleteUser}
              >
                {isSubmitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
