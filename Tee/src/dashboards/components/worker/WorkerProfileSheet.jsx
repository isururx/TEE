import { Calendar, Clock, Leaf, Mail, MapPin, Phone, ShieldCheck, User, X } from "lucide-react";

export default function WorkerProfileSheet({ workerInfo, tasks, onClose, onOpenFullProfile }) {
  const doneCount = (tasks || []).filter((t) => t.completed).length;

  return (
    <div className="modal-backdrop" style={{ alignItems: "flex-end" }}>
      <div className="modal-card" style={{ margin: "auto 0 0 0", maxWidth: 520, width: "100%", borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "90vh", overflowY: "auto", padding: "20px", boxShadow: "0 -8px 30px rgba(0,0,0,0.25)" }}>
        <div className="modal-header" style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <User size={18} color="var(--color-primary)" />Worker Profile
          </h3>
          <button type="button" className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        <div style={{ background: "linear-gradient(135deg, #1B5E20 0%, #2E7D32 60%, #388E3C 100%)", color: "#FFFFFF", padding: "18px 16px", borderRadius: "var(--radius-lg)", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#FFFFFF", color: "#1B5E20", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22, flexShrink: 0 }}>
              {(workerInfo.name || "W").charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#FFFFFF" }}>{workerInfo.name}</h3>
                <span style={{ background: "rgba(255,255,255,0.25)", padding: "1px 7px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{workerInfo.workerId}</span>
              </div>
              <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>{workerInfo.designation || "Field Worker"}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                <span style={{ background: "rgba(255,255,255,0.2)", padding: "2px 8px", borderRadius: 12, fontSize: 10, display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <ShieldCheck size={12} /> {workerInfo.status}
                </span>
                <span style={{ background: "rgba(255,255,255,0.2)", padding: "2px 8px", borderRadius: 12, fontSize: 10, display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <Leaf size={12} /> {workerInfo.assignedBlock}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
          <div style={{ background: "var(--color-bg)", padding: "10px 8px", borderRadius: 12, textAlign: "center" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "var(--color-primary)" }}>{doneCount}/{(tasks || []).length}</div>
            <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>Tasks Done</div>
          </div>
          <div style={{ background: "var(--color-bg)", padding: "10px 8px", borderRadius: 12, textAlign: "center" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#D97706" }}>{workerInfo.clockInTime}</div>
            <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>Clock In</div>
          </div>
          <div style={{ background: "var(--color-bg)", padding: "10px 8px", borderRadius: 12, textAlign: "center" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#2563EB" }}>{workerInfo.tenure || "Not recorded"}</div>
            <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>Experience</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          {[
            { icon: Phone, color: "var(--color-primary)", label: "Phone Number", value: workerInfo.phone, call: true },
            { icon: ShieldCheck, color: "#D97706", label: "National ID (NIC)", value: workerInfo.nic },
            { icon: Calendar, color: "#2563EB", label: "Date of Birth", value: workerInfo.dob },
            { icon: MapPin, color: "#DC2626", label: "Estate Residence / Address", value: workerInfo.address },
            { icon: Mail, color: "#059669", label: "Email Address", value: workerInfo.email },
            { icon: Clock, color: "var(--color-text-secondary)", label: "Daily Working Hours", value: workerInfo.shiftTime },
          ].map(({ icon: Icon, color, label, value, call }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "var(--color-bg)", borderRadius: 12 }}>
              <Icon size={16} color={color} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{label}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)" }}>{value}</div>
              </div>
              {call && value && <a href={`tel:${value}`} style={{ background: "rgba(46,125,50,0.1)", color: "var(--color-primary)", padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 700, textDecoration: "none" }}>Call</a>}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn-primary" onClick={onOpenFullProfile} style={{ flex: 1, padding: "11px", fontSize: "12px", fontWeight: 700, borderRadius: 12 }}>Open Full Profile</button>
          <button type="button" className="btn-secondary" onClick={onClose} style={{ padding: "11px 16px", fontSize: "12px", fontWeight: 700, borderRadius: 12 }}>Close</button>
        </div>
      </div>
    </div>
  );
}
