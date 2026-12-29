import { X } from "lucide-react";

const CATEGORY_OPTIONS = [
  "Fertilizers",
  "Fungicides",
  "Pesticides",
  "Equipment",
  "Tools",
];

export default function InventoryItemFormModal({
  mode,
  formState,
  setFormState,
  suppliers = [],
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
      <div className="card" style={{ width: "100%", maxWidth: "560px", padding: "var(--space-6)" }}>
        <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
          <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>
            {mode === "edit" ? "Edit Inventory Item" : "Add Inventory Item"}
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

        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Item Name *
              </label>
              <input
                type="text"
                className="input-primary"
                required
                placeholder="e.g. Urea Fertilizer"
                value={formState.name}
                onChange={handleChange("name")}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Category *
              </label>
              <select
                className="input-primary"
                value={formState.category}
                onChange={handleChange("category")}
              >
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Unit *
              </label>
              <input
                type="text"
                className="input-primary"
                required
                placeholder="kg / L / units"
                value={formState.unit}
                onChange={handleChange("unit")}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Min Threshold *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                className="input-primary"
                value={formState.min_threshold}
                onChange={handleChange("min_threshold")}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
              Supplier (Optional)
            </label>
            <select
              className="input-primary"
              value={formState.supplier_id}
              onChange={handleChange("supplier_id")}
            >
              <option value="">-- No supplier assigned --</option>
              {suppliers.map((sup) => (
                <option key={sup.id} value={String(sup.id)}>
                  {sup.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "Saving..." : mode === "edit" ? "Update Item" : "Save Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
