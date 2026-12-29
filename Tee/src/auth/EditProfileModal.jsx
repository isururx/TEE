import React, { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import {
  validateAddress,
  validateEmail,
  validatePhone,
  validateUsername,
} from "../services/validators.js";

/* Reusable Modal Input Field Component matching index.css */
function ModalInput({ label, type = "text", value, onChange, placeholder = "", required = false }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label className="form-label">{label}</label>
      <input
        type={type}
        className="input-primary"
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

/**
 * EditProfileModal
 * Reusable modal component for editing user profile details.
 * Used in both UserProfile.jsx and UserProfileForAdmin.jsx.
 *
 * Props:
 *  - isOpen: boolean
 *  - onClose: () => void
 *  - initialData: { name, phone, address, email, ... }
 *  - onSave: (updatedData) => void
 *  - title: string (defaults to "Edit Profile")
 */
export default function EditProfileModal({
  isOpen = false,
  onClose = () => { },
  initialData = {},
  onSave = () => { },
  title = "Edit Profile",
}) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    email: "",
    ...initialData,
  });
  const [formError, setFormError] = useState("");

  // Sync state whenever modal is opened or initialData changes
  useEffect(() => {
    if (isOpen && initialData) {
      setFormError("");
      setFormData({
        name: initialData.name || "",
        phone: initialData.phone || "",
        address: initialData.address || "",
        email: initialData.email || "",
        ...initialData,
      });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setFormError("");
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nameTrimmed = (formData.name || "").trim();
    const emailTrimmed = (formData.email || "").trim();
    const phoneTrimmed = (formData.phone || "").trim();
    const addressTrimmed = (formData.address || "").trim();

    const err =
      validateUsername(nameTrimmed, "Username") ||
      validatePhone(phoneTrimmed, false) ||
      validateAddress(addressTrimmed, false) ||
      validateEmail(emailTrimmed);

    if (err) {
      setFormError(err);
      return;
    }

    try {
      await onSave({
        ...formData,
        name: nameTrimmed,
        email: emailTrimmed,
        phone: phoneTrimmed,
        address: addressTrimmed,
      });
      onClose();
    } catch (saveErr) {
      setFormError(saveErr?.message || "Unable to update profile.");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header" style={{ borderBottom: "2px solid var(--color-primary)", paddingBottom: "10px", marginBottom: "20px" }}>
          <h2 className="section-title" style={{ margin: 0, color: "var(--color-dark-green)" }}>
            {title}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-col gap-sm">
          {formError && (
            <div style={{ color: "#DC2626", fontSize: "0.85rem", marginBottom: 4 }}>
              {formError}
            </div>
          )}
          <ModalInput
            label="Username"
            value={formData.name}
            onChange={handleChange("name")}
            placeholder="Enter username"
          />
          <ModalInput
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange("phone")}
            placeholder="Enter phone number"
          />
          <ModalInput
            label="Address"
            value={formData.address}
            onChange={handleChange("address")}
            placeholder="Enter address (optional)"
            required={false}
          />
          <ModalInput
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleChange("email")}
            placeholder="Enter email address"
          />

          {/* Modal Footer Buttons */}
          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Check size={16} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
