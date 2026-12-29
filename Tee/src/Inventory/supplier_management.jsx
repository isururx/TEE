import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import SupplierFormModal from "./SupplierFormModal.jsx";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../services/supplierService.js";
import { Plus, Trash2, Edit2, MapPin, Phone, Mail, FileText, Search, User } from "lucide-react";

function toInitials(name) {
  return (name || "SP")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function parseCategories(categories) {
  if (Array.isArray(categories)) {
    return categories.map((c) => String(c).trim()).filter(Boolean);
  }
  if (typeof categories === "string") {
    return categories
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  return [];
}

function formatCreatedAt(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleDateString();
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
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModal, setActiveModal] = useState(null); // 'add' | 'edit' | null
  const [formState, setFormState] = useState(emptySupplierForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSuppliers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getSuppliers();
      const list = Array.isArray(data) ? data : [];
      setSuppliers(list);
      setSelectedSupplierId((prev) =>
        list.some((s) => s.id === prev) ? prev : list[0]?.id ?? null
      );
    } catch (err) {
      setError(err.message || "Unable to load suppliers.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getSuppliers()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setSuppliers(list);
        setSelectedSupplierId((prev) =>
          list.some((s) => s.id === prev) ? prev : list[0]?.id ?? null
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load suppliers.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredSuppliers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return suppliers.filter((sup) => {
      const cats = parseCategories(sup.categories);
      const matchesTab =
        activeTab === "All" ||
        cats.some((cat) => cat.toLowerCase().includes(activeTab.toLowerCase()));
      const matchesStatus =
        statusFilter === "All Status" ||
        (sup.status || "").toLowerCase() === statusFilter.toLowerCase();
      const matchesSearch =
        !query ||
        (sup.name || "").toLowerCase().includes(query) ||
        (sup.contact_name || "").toLowerCase().includes(query) ||
        (sup.email || "").toLowerCase().includes(query) ||
        (sup.location || "").toLowerCase().includes(query) ||
        cats.some((cat) => cat.toLowerCase().includes(query));
      return matchesTab && matchesStatus && matchesSearch;
    });
  }, [suppliers, activeTab, statusFilter, searchQuery]);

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
      categories: parseCategories(supplier.categories).join(", "),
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

    const payload = {
      name: formState.name.trim(),
      categories: formState.categories.trim() || null,
      contact_name: formState.contact_name.trim() || null,
      phone_num: formState.phone_num.trim(),
      email: formState.email.trim(),
      location: formState.location.trim() || null,
      status: formState.status || "Active",
    };

    setIsSubmitting(true);
    try {
      const isEdit = activeModal === "edit" && selectedSupplier;
      const saved = isEdit
        ? await updateSupplier(selectedSupplier.id, payload)
        : await createSupplier(payload);
      setActiveModal(null);
      await loadSuppliers();
      if (saved?.id) setSelectedSupplierId(saved.id);
    } catch (err) {
      setModalError(err.message || "Unable to save supplier.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError("");
    try {
      await deleteSupplier(deleteTarget.id);
      setDeleteTarget(null);
      await loadSuppliers();
    } catch (err) {
      setError(err.message || "Unable to delete supplier.");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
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
                <div className="alert alert-danger" role="alert" style={{ marginBottom: "var(--space-4)" }}>
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: "flex", gap: "var(--space-8)", flexWrap: "wrap", alignItems: "flex-start" }}>
                {/* Left Area (Catalogue & Table) */}
                <div style={{ flex: "1 1 60%" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "var(--space-4)",
                      flexWrap: "wrap",
                      marginBottom: "12px",
                    }}
                  >
                    <button
                      style={{ gap: "8px" }}
                      type="button"
                      className="btn-primary"
                      onClick={openAddModal}
                    >
                      <Plus size={16} />
                      <span>Add New Supplier</span>
                    </button>

                    <div className="input-search" style={{ background: "var(--color-card)", minWidth: "240px" }}>
                      <Search size={15} color="var(--color-text-muted)" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search suppliers..."
                        style={{
                          border: "none",
                          outline: "none",
                          background: "transparent",
                          width: "100%",
                          fontSize: "var(--fs-sm)",
                          color: "var(--color-text-primary)",
                        }}
                      />
                    </div>
                  </div>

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
                      {["All Status", "Active", "Under review", "Inactive"].map((st) => (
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
                            filteredSuppliers.map((sup) => {
                              const categoriesList = parseCategories(sup.categories);
                              return (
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
                                      {categoriesList.length > 0 ? (
                                        categoriesList.map((cat) => (
                                          <span key={cat} className="badge-info" style={{ fontSize: "9px" }}>
                                            {cat}
                                          </span>
                                        ))
                                      ) : (
                                        <span className="text-muted" style={{ fontSize: "10px" }}>—</span>
                                      )}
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
                                          setDeleteTarget(sup);
                                        }}
                                        className="btn-ghost"
                                        style={{ padding: "2px 8px", fontSize: "10px", fontWeight: "var(--fw-bold)", color: "var(--color-danger)" }}
                                      >
                                        DELETE
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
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
                              onClick={() => setDeleteTarget(selectedSupplier)}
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
                            {selectedSupplier.contact_name && (
                              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", background: "var(--color-card)", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                                <User size={14} color="var(--color-text-primary)" />
                                <span style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-medium)", color: "var(--color-text-primary)" }}>
                                  {selectedSupplier.contact_name}
                                </span>
                              </div>
                            )}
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
                                Created: {formatCreatedAt(selectedSupplier.created_at)}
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

      {/* Add / Edit Supplier Modal */}
      {activeModal && (
        <SupplierFormModal
          mode={activeModal}
          formState={formState}
          setFormState={setFormState}
          onClose={() => setActiveModal(null)}
          onSubmit={handleSaveSupplier}
          isSubmitting={isSubmitting}
          error={modalError}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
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
          <div className="card" style={{ width: "100%", maxWidth: "440px", padding: "var(--space-6)" }}>
            <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)", marginBottom: "var(--space-2)" }}>
              Delete Supplier
            </h3>
            <p style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-6)" }}>
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? Suppliers linked to existing inventory items cannot be deleted.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }}>
              <button
                type="button"
                className="btn-ghost"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={isDeleting}
                style={{ background: "var(--color-danger)" }}
                onClick={handleConfirmDelete}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierManagement;
