import { X } from "lucide-react";

export default function ClearHistoryModal({
  blocks,
  selectedBlockToClear,
  onSelectBlock,
  onClose,
  onConfirm,
}) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-danger)" }}>
            Clear Block Disease History
          </h3>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div style={{ marginBottom: "var(--space-4)" }}>
          <p style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)" }}>
            Select a tea estate block to reset its archived AI disease log records.
          </p>
          <div className="form-group" style={{ marginTop: "var(--space-3)" }}>
            <label className="form-label">Target Block</label>
            <select
              className="input-primary"
              value={selectedBlockToClear}
              onChange={(e) => onSelectBlock(e.target.value)}
            >
              {blocks.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-danger" onClick={onConfirm}>
            Clear History Log
          </button>
        </div>
      </div>
    </div>
  );
}
