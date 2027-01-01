import { Calendar, CreditCard, Lock, MapPin, Phone, UserCheck } from "lucide-react";

export default function CompleteProfileFields({ form, setForm, isWorker }) {
  const update = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <UserCheck size={14} color="var(--color-primary)" /> Full Name *
          </label>
          <input className="input-primary" required value={form.full_name} onChange={update("full_name")} placeholder="Your full name" />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Phone size={14} color="var(--color-primary)" /> Phone Number *
          </label>
          <input className="input-primary" required value={form.phone_num} onChange={update("phone_num")} placeholder="0771234567" />
        </div>
      </div>

      {isWorker && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <CreditCard size={14} color="var(--color-primary)" /> NIC Number *
              </label>
              <input className="input-primary" required value={form.nic} onChange={update("nic")} placeholder="e.g. 199912345678" />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Calendar size={14} color="var(--color-primary)" /> Date of Birth *
              </label>
              <input type="date" className="input-primary" required value={form.dob} onChange={update("dob")} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <MapPin size={14} color="var(--color-primary)" /> Residential Address *
            </label>
            <input className="input-primary" required value={form.address} onChange={update("address")} placeholder="Estate quarters / street address" />
          </div>
        </>
      )}

      <div style={{ padding: "14px 16px", borderRadius: 10, background: "var(--color-bg)", border: "1px solid var(--color-border)", display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", fontWeight: 600 }}>
          <Lock size={14} color="var(--color-primary)" /> Update Temporary Password (Optional)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <input type="password" className="input-primary" autoComplete="new-password" value={form.new_password} onChange={update("new_password")} placeholder="New password (min 6 chars)" />
          <input type="password" className="input-primary" autoComplete="new-password" value={form.confirm_password} onChange={update("confirm_password")} placeholder="Confirm new password" />
        </div>
      </div>
    </>
  );
}
