import { X } from "lucide-react";

export default function SupplierFormModal({
  mode,
  formState,
  setFormState,
  onClose,
  onSubmit,
  isSubmitting,
  error,
}) {
  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  return (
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
        <form onSubmit={onSubmit} style={{ padding: "var(--space-6)" }}>
          <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
            <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>
              {mode === "edit" ? "Edit Supplier Details" : "Add New Supplier"}
            </h3>
            <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
              <X size={18} />
            </button>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert" style={{ marginBottom: "var(--space-4)" }}>
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Company Name *
              </label>
              <input
                type="text"
                className="input-primary"
                required
                value={formState.name}
                onChange={handleChange("name")}
                placeholder="e.g. GreenField Fertilizers"
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Categories (comma separated)
              </label>
              <input
                type="text"
                className="input-primary"
                value={formState.categories}
                onChange={handleChange("categories")}
                placeholder="e.g. FERTILIZER, PACKAGING"
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                  Contact Name
                </label>
                <input
                  type="text"
                  className="input-primary"
                  value={formState.contact_name}
                  onChange={handleChange("contact_name")}
                  placeholder="e.g. S. Perera"
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                  Phone Number *
                </label>
                <input
                  type="text"
                  className="input-primary"
                  required
                  value={formState.phone_num}
                  onChange={handleChange("phone_num")}
                  placeholder="e.g. +94 11 234 5678"
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  className="input-primary"
                  required
                  value={formState.email}
                  onChange={handleChange("email")}
                  placeholder="e.g. supply@company.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                  Status
                </label>
                <select
                  className="input-primary"
                  value={formState.status}
                  onChange={handleChange("status")}
                >
                  <option value="Active">Active</option>
                  <option value="Under review">Under review</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Location
              </label>
              <input
                type="text"
                className="input-primary"
                value={formState.location}
                onChange={handleChange("location")}
                placeholder="e.g. Kandy, Central Province"
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-4)", marginTop: "var(--space-6)" }}>
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "Saving..." : mode === "edit" ? "Update Supplier" : "Save Supplier"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
