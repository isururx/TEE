import { Camera, Trash2, X } from "lucide-react";
import { API_BASE_URL } from "../../../services/authFetch.js";

export default function AvatarPreviewModal({ user, onClose, onUpload, onRemove }) {
  if (!user?.profile_image) return null;
  const imgSrc = user.profile_image.startsWith("http")
    ? user.profile_image
    : `${API_BASE_URL}${user.profile_image}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 420, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 16 }}>
          <h2 className="section-title" style={{ margin: 0 }}>Profile Photo</h2>
          <button type="button" className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <img
            src={imgSrc}
            alt={user.name}
            style={{ width: 240, height: 240, borderRadius: "50%", objectFit: "cover", border: "4px solid var(--color-primary)", boxShadow: "var(--shadow-card)" }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
          <label className="btn-secondary" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Camera size={15} /> Change Photo
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { onUpload(e); onClose(); }} />
          </label>
          <button
            type="button"
            className="btn-primary"
            style={{ background: "#DC2626", borderColor: "#DC2626", display: "inline-flex", alignItems: "center", gap: 6 }}
            onClick={onRemove}
          >
            <Trash2 size={15} /> Remove Photo
          </button>
        </div>
      </div>
    </div>
  );
}
