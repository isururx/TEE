import React, { useEffect, useState } from "react";
import AdminSidebar from "./admin_sidebar.jsx";
import ManagerSidebar from "./manager_sidebar.jsx";
import SupervisorSidebar from "./supervisor_sidebar.jsx";
import WorkerSidebar from "./worker_sidebar.jsx";

/**
 * Reads user role from localStorage JSON ("user"), or direct keys ("user_role", "role").
 * Default fallback is "manager".
 */
export function getStoredRole() {
  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const parsed = JSON.parse(userStr);
      if (parsed?.role) return parsed.role.toLowerCase();
      if (parsed?.user_role) return parsed.user_role.toLowerCase();
    }
  } catch (e) {
    // ignore json error
  }
  const directRole = localStorage.getItem("user_role") || localStorage.getItem("role") || "manager";
  return directRole.toLowerCase();
}

export default function RoleSidebar({
  role,
  activeItem = "dashboard",
  onNavigate = () => {},
  isOpen = false,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    const handleClose = () => setMobileOpen(false);
    window.addEventListener("tee-toggle-sidebar", handleToggle);
    window.addEventListener("tee-navigate", handleClose);
    return () => {
      window.removeEventListener("tee-toggle-sidebar", handleToggle);
      window.removeEventListener("tee-navigate", handleClose);
    };
  }, []);

  const effectiveOpen = Boolean(isOpen || mobileOpen);
  const handleSidebarNavigate = (key) => {
    setMobileOpen(false);
    onNavigate(key);
  };

  const effectiveRole = (role || getStoredRole()).toLowerCase();

  let sidebarEl;
  if (effectiveRole.includes("admin")) {
    sidebarEl = <AdminSidebar activeItem={activeItem} onNavigate={handleSidebarNavigate} isOpen={effectiveOpen} />;
  } else if (effectiveRole.includes("supervisor")) {
    sidebarEl = <SupervisorSidebar activeItem={activeItem} onNavigate={handleSidebarNavigate} isOpen={effectiveOpen} />;
  } else if (effectiveRole.includes("worker") || effectiveRole.includes("field")) {
    sidebarEl = <WorkerSidebar activeItem={activeItem} onNavigate={handleSidebarNavigate} isOpen={effectiveOpen} />;
  } else {
    sidebarEl = <ManagerSidebar activeItem={activeItem} onNavigate={handleSidebarNavigate} isOpen={effectiveOpen} />;
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      {sidebarEl}
    </>
  );
}

