export default function WorkerDetailsFields({ form, blocks, onChangeField }) {
  return (
    <div
      style={{
        padding: 12,
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--color-border)",
        background: "var(--color-bg)",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-primary)" }}>
        Required Worker Profile Details
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">NIC *</label>
          <input
            className="input-primary"
            required
            value={form.nic}
            onChange={(e) => onChangeField("nic", e.target.value.replace(/\D/g, "").slice(0, 12))}
            placeholder="199912345678"
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Date of Birth *</label>
          <input
            type="date"
            className="input-primary"
            required
            value={form.dob}
            onChange={(e) => onChangeField("dob", e.target.value)}
          />
        </div>
      </div>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Address *</label>
        <input
          className="input-primary"
          required
          value={form.address}
          onChange={(e) => onChangeField("address", e.target.value)}
          placeholder="Estate Quarters, Block A"
        />
      </div>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Assigned Block (Optional)</label>
        <select
          className="input-primary"
          value={form.assigned_block}
          onChange={(e) => onChangeField("assigned_block", e.target.value)}
        >
          <option value="">Unassigned</option>
          {blocks.map((b) => {
            const bId = b.id ?? b.block_id;
            return (
              <option key={bId} value={String(bId)}>
                {b.name || b.label || `Block ${bId}`}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
}
