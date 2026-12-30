import { Trash2, X } from "lucide-react";

export default function ManagerMobileModals({
  activeModal,
  workers,
  suppliers,
  newWorkerData,
  setNewWorkerData,
  newSupplierData,
  setNewSupplierData,
  taskData,
  setTaskData,
  selectedBlockToClear,
  setSelectedBlockToClear,
  onClose,
  onAddWorker,
  onAssignTask,
  onClearDiseaseHistory,
  onAddSupplier,
  onRemoveSupplier,
}) {
  if (!activeModal) return null;
  const sheetStyle = { margin: "auto 16px 16px 16px" };

  if (activeModal === "newWorker") {
    return (
      <div className="modal-backdrop">
        <div className="modal-card" style={sheetStyle}>
          <div className="modal-header">
            <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)" }}>New Worker Registration</h3>
            <button className="btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
          <form onSubmit={onAddWorker}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="input-primary" placeholder="e.g. Ruwan Jayasuriya" required value={newWorkerData.name} onChange={(e) => setNewWorkerData({ ...newWorkerData, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="input-primary" value={newWorkerData.role} onChange={(e) => setNewWorkerData({ ...newWorkerData, role: e.target.value })}>
                <option value="Field Worker">Field Worker</option>
                <option value="Supervisor">Supervisor</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Assigned Block</label>
              <select className="input-primary" value={newWorkerData.block} onChange={(e) => setNewWorkerData({ ...newWorkerData, block: e.target.value })}>
                <option value="Block A01">Block A01</option>
                <option value="Block A03">Block A03</option>
                <option value="Block B02">Block B02</option>
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-primary">Register</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (activeModal === "assignSupervisor" || activeModal === "assignWorker") {
    return (
      <div className="modal-backdrop">
        <div className="modal-card" style={sheetStyle}>
          <div className="modal-header">
            <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)" }}>
              Assign Task ({activeModal === "assignSupervisor" ? "Supervisor" : "Worker"})
            </h3>
            <button className="btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
          <form onSubmit={onAssignTask}>
            <div className="form-group">
              <label className="form-label">Task Description</label>
              <input type="text" className="input-primary" placeholder="Task title" required value={taskData.title} onChange={(e) => setTaskData({ ...taskData, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <select className="input-primary" required value={taskData.assignee} onChange={(e) => setTaskData({ ...taskData, assignee: e.target.value })}>
                <option value="">Select Personnel</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.name}>{w.name} ({w.role})</option>
                ))}
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-primary">Assign</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (activeModal === "clearHistory") {
    return (
      <div className="modal-backdrop">
        <div className="modal-card" style={sheetStyle}>
          <div className="modal-header">
            <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", color: "var(--color-danger)" }}>
              Clear Block Disease History
            </h3>
            <button className="btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
          <div className="form-group">
            <label className="form-label">Target Block</label>
            <select className="input-primary" value={selectedBlockToClear} onChange={(e) => setSelectedBlockToClear(e.target.value)}>
              <option value="Block A01">Block A01</option>
              <option value="Block A03">Block A03</option>
              <option value="Block B02">Block B02</option>
            </select>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn-danger" onClick={onClearDiseaseHistory}>Clear</button>
          </div>
        </div>
      </div>
    );
  }

  if (activeModal === "manageSuppliers") {
    return (
      <div className="modal-backdrop">
        <div className="modal-card" style={sheetStyle}>
          <div className="modal-header">
            <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)" }}>Manage Suppliers</h3>
            <button className="btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto", marginBottom: "var(--space-3)" }}>
            {suppliers.map((s) => (
              <div key={s.id} className="flex-between" style={{ padding: "6px 8px", background: "var(--color-bg)", borderRadius: "var(--radius-sm)", marginBottom: 4, fontSize: "11px" }}>
                <div><strong>{s.name}</strong> <span className="text-muted">({s.category})</span></div>
                <button type="button" className="btn-icon" style={{ color: "var(--color-danger)" }} onClick={() => onRemoveSupplier(s.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={onAddSupplier}>
            <div className="form-group">
              <input type="text" className="input-primary" placeholder="New Supplier Name" required value={newSupplierData.name} onChange={(e) => setNewSupplierData({ ...newSupplierData, name: e.target.value })} />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>Close</button>
              <button type="submit" className="btn-primary">Add</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return null;
}
