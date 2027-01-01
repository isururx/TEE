import { Mail, MapPin, Phone } from "lucide-react";

export default function ProfileInfoCards({ user, darkTitle = false }) {
  const statusItems = [
    { label: "Role", value: user.role },
    { label: "Employee ID", value: user.employeeId },
    { label: "Joined", value: user.joined || "—" },
    { label: "Tenure", value: user.tenure || "—" },
  ];

  const contactItems = [
    { icon: Phone, label: "Phone", value: user.phone },
    { icon: MapPin, label: "Address", value: user.address },
    { icon: Mail, label: "Email", value: user.email },
  ];

  const cardStyle = {
    background: "var(--color-hover-green)",
    border: "1px solid var(--color-primary)",
    borderRadius: "var(--radius-lg)",
    padding: "var(--space-6)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-5)",
  };
  const titleStyle = darkTitle ? { margin: 0, color: "var(--color-dark-green)" } : { margin: 0 };

  return (
    <div className="grid-2">
      <div style={cardStyle}>
        <h2 className="section-title" style={titleStyle}>Account Status</h2>
        <div className="flex-col gap-md">
          {statusItems.map((item) => (
            <div key={item.label}>
              <div style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)" }}>{item.label}</div>
              <div style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)", marginTop: 2 }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={cardStyle}>
        <h2 className="section-title" style={titleStyle}>Contact & Personal</h2>
        <div className="flex-col gap-md">
          {contactItems.map(({ icon: Icon, label, value }) => (
            <div key={label} style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-4)" }}>
              <div style={{ marginTop: 3, color: "var(--color-text-primary)", flexShrink: 0 }}><Icon size={24} /></div>
              <div>
                <div style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)" }}>{label}</div>
                <div style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)", marginTop: 2, wordBreak: "break-all" }}>{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
