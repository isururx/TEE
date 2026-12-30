import { Pencil } from "lucide-react";

export default function AdminProfileActions({
  user,
  targetId,
  onStatusChange,
  onOpenDeactivate,
  onOpenRoleModal,
  onOpenEdit,
}) {
  const ownId = Number(localStorage.getItem("user_id") || 0);
  const isSelf = Boolean(ownId && targetId && targetId === ownId);
  const currentStatus = (user.rawStatus || user.status || "active").toLowerCase();

  return (
    <div className="flex-center" style={{ gap: "var(--space-3)", marginBottom: "var(--space-3)", flexWrap: "wrap" }}>
      {user.id && !isSelf && (
        currentStatus === "deactivated" ? (
          <span style={{ background: "rgba(229, 57, 53, 0.12)", color: "var(--color-danger)", borderRadius: "var(--radius-sm)", padding: "var(--space-2) var(--space-4)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)" }}>
            Permanently Deactivated
          </span>
        ) : (
          <>
            {(currentStatus === "pending" || currentStatus === "hold") && (
              <button type="button" onClick={() => onStatusChange("active")} style={{ background: "rgba(67, 160, 71, 0.14)", color: "var(--color-success)", border: "none", borderRadius: "var(--radius-sm)", padding: "var(--space-2) var(--space-4)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)", cursor: "pointer" }} className="hover-fade">
                {currentStatus === "pending" ? "Approve" : "Activate"}
              </button>
            )}
            {currentStatus === "active" && (
              <button type="button" onClick={() => onStatusChange("hold")} style={{ background: "rgba(217, 119, 6, 0.14)", color: "#D97706", border: "none", borderRadius: "var(--radius-sm)", padding: "var(--space-2) var(--space-4)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)", cursor: "pointer" }} className="hover-fade">
                Hold
              </button>
            )}
            <button type="button" onClick={onOpenDeactivate} style={{ background: "rgba(229, 57, 53, 0.12)", color: "var(--color-danger)", border: "none", borderRadius: "var(--radius-sm)", padding: "var(--space-2) var(--space-4)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)", cursor: "pointer" }} className="hover-fade">
              Deactivate
            </button>
          </>
        )
      )}

      <button type="button" onClick={onOpenRoleModal} style={{ background: "var(--color-dark-green)", color: "var(--color-text-inverse)", border: "none", borderRadius: "var(--radius-sm)", padding: "var(--space-2) var(--space-4)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)", cursor: "pointer" }} className="hover-lift">
        Change Role
      </button>

      <button type="button" onClick={onOpenEdit} style={{ background: "var(--color-primary)", color: "var(--color-text-inverse)", border: "none", borderRadius: "var(--radius-sm)", padding: "var(--space-2) var(--space-4)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)", cursor: "pointer", display: "flex", alignItems: "center", gap: "var(--space-2)" }} className="hover-lift">
        <Pencil size={15} /> Edit Profile
      </button>
    </div>
  );
}
