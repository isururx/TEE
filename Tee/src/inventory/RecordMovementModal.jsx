import { X } from "lucide-react";

export default function RecordMovementModal({
  actionType,
  setActionType,
  formState,
  setFormState,
  items = [],
  blocks = [],
  onClose,
  onSubmit,
  isSubmitting,
  error,
}) {
  const selectedItem = items.find((item) => String(item.id) === String(formState.itemId));
  const enteredQty = Number(formState.quantity);
  const exceedsStock =
    actionType === "Stock Out" &&
    selectedItem &&
    Number.isFinite(enteredQty) &&
    enteredQty > Number(selectedItem.quantity ?? 0);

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
        <div style={{ display: "flex", background: "var(--color-hover-green)" }}>
          {["Stock In", "Stock Out"].map((tab, idx) => {
            const active = actionType === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActionType(tab)}
                style={{
                  flex: 1,
                  border: "none",
                  padding: "var(--space-4)",
                  textAlign: "center",
                  cursor: "pointer",
                  background: active ? "var(--color-card)" : "transparent",
                  fontWeight: active ? "var(--fw-bold)" : "var(--fw-medium)",
                  color: "var(--color-text-primary)",
                  borderTopLeftRadius: idx === 0 ? "var(--radius-lg)" : 0,
                  borderTopRightRadius: idx === 1 ? "var(--radius-lg)" : 0,
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} style={{ padding: "var(--space-6)" }}>
          <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
            <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>
              Register Stock Movement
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

          {exceedsStock && (
            <div className="alert alert-warning" role="alert" style={{ marginBottom: "var(--space-4)" }}>
              <span>
                Requested quantity ({enteredQty} {selectedItem.unit}) exceeds available stock (
                {selectedItem.quantity} {selectedItem.unit}).
              </span>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Item Selection *
              </label>
              <select
                className="input-primary"
                value={formState.itemId}
                onChange={(e) => setFormState((prev) => ({ ...prev, itemId: e.target.value }))}
                required
              >
                <option value="">Select item</option>
                {items.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.name} ({item.quantity} {item.unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
                Quantity {selectedItem ? `(${selectedItem.unit})` : ""} *
              </label>
              <input
                type="number"
                min="0.01"
                step="any"
                className="input-primary"
                placeholder="0"
                required
                value={formState.quantity}
                onChange={(e) => setFormState((prev) => ({ ...prev, quantity: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: "var(--space-4)" }}>
            <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
              Plantation Block (Optional)
            </label>
            <select
              className="input-primary"
              value={formState.blockId || ""}
              onChange={(e) => setFormState((prev) => ({ ...prev, blockId: e.target.value }))}
            >
              <option value="">-- General Estate / Not Block-Specific --</option>
              {blocks.map((block) => (
                <option key={block.id} value={String(block.id)}>
                  Block {block.id} {block.tea_variety ? `(${block.tea_variety})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginTop: "var(--space-4)" }}>
            <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>
              Purpose / Notes
            </label>
            <textarea
              className="input-primary"
              placeholder="Brief description of the movement..."
              value={formState.purpose}
              onChange={(e) => setFormState((prev) => ({ ...prev, purpose: e.target.value }))}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-4)", marginTop: "var(--space-6)" }}>
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || exceedsStock}
              className="btn-primary"
            >
              {isSubmitting ? "Saving..." : `Confirm ${actionType}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
