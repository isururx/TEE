import React, { useCallback, useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { Plus, Trash2, Edit2, MapPin, Phone, Mail, FileText, X } from "lucide-react";

function toInitials(name) {
  return (name || "SP")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const emptySupplierForm = {
  name: "",
  categories: "",
  contact_name: "",
  phone_num: "",
  email: "",
  location: "",
  status: "Active",
};

const SupplierManagement = ({ onNavigate = () => {} }) => {
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [activeTab, setActiveTab] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [activeModal, setActiveModal] = useState(null); // 'add' | 'edit' | null
  const [formState, setFormState] = useState(emptySupplierForm);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSuppliers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await authFetch(`${API_BASE_URL}/api/suppliers`);
      const data = await res.json().catch(() => []);
      if (!res.ok) {
        throw new Error(data.detail || "Unable to load suppliers.");
      }
      const list = Array.isArray(data) ? data : [];
      setSuppliers(list);
      setSelectedSupplierId((prev) =>
        list.some((s) => s.id === prev) ? prev : list[0]?.id ?? null
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((sup) => {
      const matchesTab =
        activeTab === "All" ||
        sup.categories.some((cat) => cat.toLowerCase().includes(activeTab.toLowerCase()));
      const matchesStatus =
        statusFilter === "All Status" ||
        (sup.status || "").toLowerCase() === statusFilter.toLowerCase();
      return matchesTab && matchesStatus;
    });
  }, [suppliers, activeTab, statusFilter]);

  const selectedSupplier =
    filteredSuppliers.find((s) => s.id === selectedSupplierId) ||
    filteredSuppliers[0] ||
    null;

  const openAddModal = () => {
    setModalError("");
    setFormState(emptySupplierForm);
    setActiveModal("add");
  };

  const openEditModal = (supplier) => {
    if (!supplier) return;
    setModalError("");
    setSelectedSupplierId(supplier.id);
    setFormState({
      name: supplier.name || "",
      categories: (supplier.categories || []).join(", "),
      contact_name: supplier.contact_name || "",
      phone_num: supplier.phone_num || "",
      email: supplier.email || "",
      location: supplier.location || "",
      status: supplier.status || "Active",
    });
    setActiveModal("edit");
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    setModalError("");
    if (!formState.name.trim() || !formState.phone_num.trim() || !formState.email.trim()) {
      setModalError("Company name, phone number, and email are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const isEdit = activeModal === "edit" && selectedSupplier;
      const url = isEdit
        ? `${API_BASE_URL}/api/suppliers/${selectedSupplier.id}`
        : `${API_BASE_URL}/api/suppliers`;
      const res = await authFetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formState.name.trim(),
          categories: formState.categories.trim() || "GENERAL",
          contact_name: formState.contact_name.trim(),
          phone_num: formState.phone_num.trim(),
          email: formState.email.trim(),
          location: formState.location.trim(),
          status: formState.status || "Active",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Unable to save supplier.");
      }
      setActiveModal(null);
      await loadSuppliers();
      if (data.id) setSelectedSupplierId(data.id);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSupplier = async (supplierId) => {
    if (!supplierId) return;
    setError("");
    try {
      const res = await authFetch(`${API_BASE_URL}/api/suppliers/${supplierId}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Unable to delete supplier.");
      }
      await loadSuppliers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      <Header
        title="Supplier Management"
        crumbs={[{ label: "Home", href: "#" }, { label: "Suppliers", href: "#" }]}
      />

      <div style={{ display: "flex", minHeight: "calc(100vh - var(--topbar-height))" }}>
        <RoleSidebar activeItem="suppliers" onNavigate={onNavigate} />

        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <main style={{ flex: 1, padding: "var(--space-6) var(--space-8)" }}>
            <div style={{ maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
              {error && (
                <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: "flex", gap: "var(--space-8)", flexWrap: "wrap", alignItems: "flex-start" }}>
                {/* Left Area (Catalogue & Table) */}
                <div style={{ flex: "1 1 60%" }}>
                  <button
                    style={{ marginBottom: "10px", gap: "8px" }}
                    type="button"
                    className="btn-primary"
                    onClick={openAddModal}
                  >
                    <Plus size={16} />
                    <span>Add New Supplier</span>
                  </button>

                  {/* Main Catalogue Card */}
                  <div className="card" style={{ position: "relative", paddingBottom: "var(--space-10)" }}>
                    {/* Category Tabs */}
                    <div
                      style={{
                        display: "flex",
                        gap: "var(--space-6)",
                        borderBottom: "1px solid var(--color-border)",
                        paddingBottom: "var(--space-2)",
                        marginBottom: "var(--space-6)",
                        overflowX: "auto",
                      }}
                    >
                      {["All", "Packaging", "Fertilizer", "Equipment"].map((tab) => (
                        <span
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          style={{
                            fontSize: "var(--fs-sm)",
                            cursor: "pointer",
                            fontWeight: activeTab === tab ? "var(--fw-semibold)" : "var(--fw-normal)",
                            color: activeTab === tab ? "var(--color-primary)" : "var(--color-text-secondary)",
                            borderBottom: activeTab === tab ? "2px solid var(--color-primary)" : "none",
                            paddingBottom: activeTab === tab ? "var(--space-2)" : "0",
                            marginBottom: activeTab === tab ? "calc(-1 * var(--space-2) - 1px)" : "0",
                          }}
                        >
                          {tab}
                        </span>
                      ))}
                    </div>

                    {/* Status Filters */}
                    <div style={{ display: "flex", gap: "var(--space-3)", marginBottom: "var(--space-6)", flexWrap: "wrap" }}>
                      {["All Status", "Active", "Under review"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={statusFilter === st ? "btn-secondary" : "btn-ghost"}
                          style={{
                            background: statusFilter === st ? undefined : "var(--color-bg)",
                            borderRadius: "var(--radius-full)",
                            padding: "4px 16px",
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    {/* Table */}
                    <div className="table-responsive" style={{ minHeight: "300px" }}>
                      <table className="table-modern">
                        <thead>
                          <tr>
                            <th>COMPANY NAME</th>
                            <th>CATEGORIES</th>
                            <th>PRIMARY CONTACT</th>
                            <th>STATUS</th>
                            <th>MANAGE</th>
                          </tr>
                        </thead>
                        <tbody>
                          {isLoading ? (
                            <tr>
                              <td colSpan="5" style={{ textAlign: "center", padding: "var(--space-6)" }}>
                                Loading suppliers...
                              </td>
                            </tr>
                          ) : filteredSuppliers.length === 0 ? (
                            <tr>
                              <td colSpan="5" style={{ textAlign: "center", padding: "var(--space-6)", color: "var(--color-text-muted)" }}>
                                No suppliers found.
                              </td>
                            </tr>
                          ) : (
                            filteredSuppliers.map((sup) => (
                              <tr
                                key={sup.id}
                                style={{
                                  cursor: "pointer",
                                  background: selectedSupplier?.id === sup.id ? "var(--color-hover-green)" : "transparent",
                                }}
                                onClick={() => setSelectedSupplierId(sup.id)}
                              >
                                <td style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                                  <div
                                    style={{
                                      width: "32px",
                                      height: "32px",
                                      borderRadius: "50%",
                                      background: "var(--color-bg)",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      fontSize: "10px",
                                      fontWeight: "var(--fw-bold)",
                                      color: "var(--color-text-primary)",
                                    }}
                                  >
                                    {toInitials(sup.name)}
                                  </div>
                                  <div style={{ fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)", fontSize: "var(--fs-sm)" }}>
                                    {sup.name}
                                  </div>
                                </td>
                                <td>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                    {sup.categories.map((cat) => (
                                      <span key={cat} className="badge-info" style={{ fontSize: "9px" }}>
                                        {cat}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td>
                                  <div style={{ fontWeight: "var(--fw-medium)", color: "var(--color-text-primary)", fontSize: "var(--fs-sm)" }}>
                                    {sup.contact_name || "—"}
                                  </div>
                                  <div style={{ color: "var(--color-text-muted)", fontSize: "10px" }}>{sup.email}</div>
                                </td>
                                <td>
                                  <span className="badge-info" style={{ fontSize: "10px", background: "var(--color-card)" }}>
                                    {sup.status}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ display: "flex", gap: "var(--space-2)" }}>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openEditModal(sup);
                                      }}
                                      className="btn-ghost"
                                      style={{ padding: "2px 8px", fontSize: "10px", fontWeight: "var(--fw-bold)" }}
                                    >
                                      EDIT
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteSupplier(sup.id);
                                      }}
                                      className="btn-ghost"
                                      style={{ padding: "2px 8px", fontSize: "10px", fontWeight: "var(--fw-bold)", color: "var(--color-danger)" }}
                                    >
                                      DELETE
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right Area (Sidebar Details Panel) */}
                <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
                  <div className="card" style={{ background: "var(--color-bg)" }}>
                    {selectedSupplier ? (
                      <>
                        <div className="flex-between" style={{ marginBottom: "var(--space-2)" }}>
                          <span style={{ fontSize: "10px", fontWeight: "var(--fw-bold)", color: "var(--color-text-muted)", textTransform: "uppercase" }}>
                            SUPPLIER ID: SUP-{selectedSupplier.id}
                          </span>
                          <div style={{ display: "flex", gap: "var(--space-4)" }}>
                            <Trash2
                              size={16}
                              color="var(--color-text-primary)"
                              style={{ cursor: "pointer" }}
                              onClick={() => handleDeleteSupplier(selectedSupplier.id)}
                            />
                            <Edit2
                              size={16}
                              color="var(--color-text-primary)"
                              style={{ cursor: "pointer" }}
                              onClick={() => openEditModal(selectedSupplier)}
                            />
                          </div>
                        </div>

                        <h2 style={{ fontSize: "var(--fs-xl)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)", marginBottom: "var(--space-2)" }}>
                          {selectedSupplier.name}
                        </h2>

                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", color: "var(--color-text-primary)", fontSize: "var(--fs-sm)", marginBottom: "var(--space-6)", fontWeight: "var(--fw-medium)" }}>
                          <MapPin size={16} />
                          <span>{selectedSupplier.location || "Location not specified"}</span>
                        </div>

                        <div style={{ marginBottom: "var(--space-6)" }}>
                          <h3 style={{ fontSize: "10px", fontWeight: "var(--fw-bold)", color: "var(--color-text-muted)", textTransform: "uppercase", marginBottom: "var(--space-3)" }}>
                            CONTACT INFORMATION
                          </h3>
                          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", background: "var(--color-card)", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                              <Phone size={14} color="var(--color-text-primary)" />
                              <span style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-medium)", color: "var(--color-text-primary)" }}>
                                {selectedSupplier.phone_num}
                              </span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", background: "var(--color-card)", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                              <Mail size={14} color="var(--color-text-primary)" />
                              <span style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-medium)", color: "var(--color-text-primary)" }}>
                                {selectedSupplier.email}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 style={{ fontSize: "10px", fontWeight: "var(--fw-bold)", color: "var(--color-text-muted)", textTransform: "uppercase", marginBottom: "var(--space-4)" }}>
                            RECORD DETAILS
                          </h3>
                          <div style={{ display: "flex", gap: "var(--space-3)" }}>
                            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "var(--color-hover-green)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <FileText size={14} color="var(--color-text-primary)" />
                            </div>
                            <div>
                              <div style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)" }}>
                                Registered in database
                              </div>
                              <div style={{ fontSize: "10px", color: "var(--color-text-muted)" }}>
                                Created: {selectedSupplier.created_at || "—"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-muted" style={{ fontSize: "var(--fs-sm)" }}>
                        Select a supplier to view details.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </div>

      {/* Modal Dialog */}
      {activeModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            zIndex: "var(--z-modal-backdrop)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-4)",
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: "600px", padding: 0, overflow: "hidden" }}>
            <form onSubmit={handleSaveSupplier} style={{ padding: "var(--space-6)" }}>
              <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
                <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>
                  {activeModal === "add" ? "Add New Supplier" : "Edit Supplier Details"}
                </h3>
                <button type="button" className="btn-icon" onClick={() => setActiveModal(null)}>
                  <X size={18} />
                </button>
              </div>

              {modalError && (
                <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                  <span>{modalError}</span>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Company Name</label>
                  <input
                    type="text"
                    className="input-primary"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="e.g. Acme Corp"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Categories (comma separated)</label>
                  <input
                    type="text"
                    className="input-primary"
                    value={formState.categories}
                    onChange={(e) => setFormState({ ...formState, categories: e.target.value })}
                    placeholder="e.g. FERTILIZER, PACKAGING"
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Contact Name</label>
                    <input
                      type="text"
                      className="input-primary"
                      value={formState.contact_name}
                      onChange={(e) => setFormState({ ...formState, contact_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Phone Number</label>
                    <input
                      type="text"
                      className="input-primary"
                      required
                      value={formState.phone_num}
                      onChange={(e) => setFormState({ ...formState, phone_num: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Email Address</label>
                    <input
                      type="email"
                      className="input-primary"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Status</label>
                    <select
                      className="input-primary"
                      value={formState.status}
                      onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Under review">Under review</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Location</label>
                  <input
                    type="text"
                    className="input-primary"
                    value={formState.location}
                    onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-4)", marginTop: "var(--space-6)" }}>
                <button type="button" className="btn-ghost" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? "Saving..." : "Save Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierManagement;
