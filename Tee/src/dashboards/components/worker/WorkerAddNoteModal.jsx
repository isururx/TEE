import { Plus, X } from "lucide-react";

export default function WorkerAddNoteModal({ value, onChange, onClose, onSubmit }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ margin: "auto 16px 16px 16px" }}>
        <div className="modal-header">
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <Plus size={18} color="var(--color-primary)" />
            Add Field Note / Task
          </h3>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-group" style={{ marginBottom: "var(--space-4)" }}>
            <label className="form-label" style={{ fontSize: "11px" }}>Task or Observation Description</label>
            <input
              type="text"
              required
              placeholder="e.g. Inspect drain blockage near bush 42"
              className="input-primary"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              autoFocus
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Add to Checklist</button>
          </div>
        </form>
      </div>
    </div>
  );
}
