import React from "react";
import { Leaf } from "lucide-react";

/**
 * Footer
 * Reusable, compact footer for the TEE app across web and mobile.
 */
export default function Footer({
  links = [
    { label: "Home", href: "#" },
    { label: "Documentation", href: "#" },
    { label: "Contact Us", href: "#" },
    { label: "Terms", href: "#" },
  ],
  year = new Date().getFullYear(),
}) {
  return (
    <footer
      className="app-footer"
      style={{
        padding: "12px 20px",
        borderTop: "1px solid var(--color-border)",
        background: "var(--color-card)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "8px 18px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
        <Leaf size={16} color="var(--color-primary)" style={{ flexShrink: 0 }} />
        <span
          style={{
            fontSize: "0.82rem",
            fontWeight: "var(--fw-semibold)",
            color: "var(--color-text-primary)",
            whiteSpace: "nowrap",
          }}
        >
          TEE
        </span>
        <span
          className="text-muted"
          style={{
            fontSize: "0.75rem",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          · Tea Estate Management
        </span>
      </div>

      <nav
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px 16px",
        }}
      >
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-secondary)",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div
        className="text-muted"
        style={{
          fontSize: "0.75rem",
          whiteSpace: "nowrap",
        }}
      >
        © {year} TEE · All rights reserved.
      </div>
    </footer>
  );
}
