export default function DeactivateUserConfirmModal({
  target,
  isSubmitting,
  onConfirm,
  onCancel,
}) {
  if (!target) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <h2 className="section-title" style={{ marginTop: 0, color: "#DC2626" }}>
          Permanently Deactivate User
        </h2>
        <p>
          Are you sure you want to permanently deactivate <strong>{target.name}</strong> ({target.email})?
          They will no longer be able to log in, and this action cannot be undone.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ background: "#DC2626", borderColor: "#DC2626" }}
            disabled={isSubmitting}
            onClick={onConfirm}
          >
            {isSubmitting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
