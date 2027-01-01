import { useCallback, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, authFetch } from "../../../services/authFetch.js";
import {
  EMPTY_SINGLE_USER_FORM,
  normalizeUserStatus,
  USER_PAGE_SIZE,
  validateAndBuildUserPayload,
} from "./userManagementHelpers.js";

export function useUserManagement() {
  const [users, setUsers] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [showSinglePassword, setShowSinglePassword] = useState(false);
  const [singleForm, setSingleForm] = useState(EMPTY_SINGLE_USER_FORM);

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
      if (!res.ok) throw new Error(data.detail || "Failed to load users.");
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authFetch(`${API_BASE_URL}/api/users`)
      .then(async (res) => {
        const data = await res.json().catch(() => []);
        if (!res.ok) throw new Error(data.detail || "Failed to load users.");
        if (active) setUsers(Array.isArray(data) ? data : []);
      })
      .catch((err) => { if (active) setError(err.message || "Unable to load users."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    authFetch(`${API_BASE_URL}/api/blocks`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        setBlocks(Array.isArray(data) ? data : data.blocks ?? data.items ?? []);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const summary = useMemo(() => {
    const counts = { total: users.length, active: 0, pending: 0, hold: 0, deactivated: 0 };
    users.forEach((u) => {
      const s = normalizeUserStatus(u.status);
      if (counts[s] !== undefined) counts[s] += 1;
    });
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const userStatus = normalizeUserStatus(u.status);
      if (statusFilter !== "all" && userStatus !== statusFilter) return false;
      if (roleFilter !== "all" && !(u.role || "").toLowerCase().includes(roleFilter.toLowerCase())) return false;
      if (!q) return true;
      const empId = (u.role || "").toLowerCase() === "worker" ? `w-${u.id}` : `usr-${String(u.id).padStart(3, "0")}`;
      const haystack = [u.id, empId, u.name, u.email, u.phone_num, u.role, userStatus].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / USER_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * USER_PAGE_SIZE;
    return filteredUsers.slice(start, start + USER_PAGE_SIZE);
  }, [filteredUsers, safePage]);

  const handleSearchChange = (val) => { setSearchQuery(val); setPage(1); };
  const handleStatusChange = (val) => { setStatusFilter(val); setPage(1); };
  const handleRoleChange = (val) => { setRoleFilter(val); setPage(1); };
  const updateFormField = (field, value) => setSingleForm((prev) => ({ ...prev, [field]: value }));

  const handleChangeStatus = async (user, nextStatus) => {
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${user.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update user status.");
      const labelMap = { active: "Active", pending: "Pending", hold: "On Hold", deactivated: "Permanently Deactivated" };
      showToast(`${user.name} is now ${labelMap[nextStatus] || nextStatus}.`);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateSingleUser = async (e) => {
    e.preventDefault();
    setModalError("");
    const { error: validationErr, payload, isWorker } = validateAndBuildUserPayload(singleForm);
    if (validationErr) { setModalError(validationErr); return; }

    setIsSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to create user.");
      setShowAddModal(false);
      setSingleForm(EMPTY_SINGLE_USER_FORM);
      showToast(isWorker ? `Worker account "${data.name}" created and synced to Workers table.` : `User "${data.name}" created successfully.`);
      await loadUsers();
    } catch (errObj) {
      setModalError(errObj.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setIsSubmitting(true);
    try {
      await handleChangeStatus(deactivateTarget, "deactivated");
      setDeactivateTarget(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    blocks, isLoading, error, toast, searchQuery, setSearchQuery: handleSearchChange,
    statusFilter, setStatusFilter: handleStatusChange, roleFilter, setRoleFilter: handleRoleChange,
    safePage, totalPages, setPage, summary, filteredUsers, paginatedUsers,
    currentUserId, showAddModal, setShowAddModal, deactivateTarget, setDeactivateTarget,
    isSubmitting, modalError, setModalError, showSinglePassword, setShowSinglePassword,
    singleForm, updateFormField, handleChangeStatus, handleCreateSingleUser, handleConfirmDeactivate,
  };
}
