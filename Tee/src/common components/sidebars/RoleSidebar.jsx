import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  const containerRef = useRef(null);
  const [drawerOpen, setDrawerOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("tee-sidebar-open") === "true";
  });

  useEffect(() => {
    const handleToggle = () => {
      setDrawerOpen((prev) => {
        const next = !prev;
        try {
          sessionStorage.setItem("tee-sidebar-open", String(next));
        } catch {}
        return next;
      });
    };
    const handleCloseOnMobile = () => {
      if (typeof window !== "undefined" && window.innerWidth <= 1024) {
        setDrawerOpen(false);
        try {
          sessionStorage.setItem("tee-sidebar-open", "false");
        } catch {}
      }
    };
    window.addEventListener("tee-toggle-sidebar", handleToggle);
    window.addEventListener("tee-navigate", handleCloseOnMobile);
    return () => {
      window.removeEventListener("tee-toggle-sidebar", handleToggle);
      window.removeEventListener("tee-navigate", handleCloseOnMobile);
    };
  }, []);

  useLayoutEffect(() => {
    const nav = containerRef.current?.querySelector("nav");
    if (!nav) return;
    try {
      const saved = Number(sessionStorage.getItem("tee-sidebar-scroll") || 0);
      if (saved > 0) nav.scrollTop = saved;
    } catch {}
    const onScroll = () => {
      try {
        sessionStorage.setItem("tee-sidebar-scroll", String(nav.scrollTop));
      } catch {}
    };
    nav.addEventListener("scroll", onScroll, { passive: true });
    return () => nav.removeEventListener("scroll", onScroll);
  }, []);

  const effectiveOpen = Boolean(isOpen || drawerOpen);
  const handleSidebarNavigate = (key) => {
    if (typeof window !== "undefined" && window.innerWidth <= 1024) {
      setDrawerOpen(false);
      try {
        sessionStorage.setItem("tee-sidebar-open", "false");
      } catch {}
    }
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
    <div ref={containerRef} style={{ display: "contents" }}>
      {drawerOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => {
            setDrawerOpen(false);
            try {
              sessionStorage.setItem("tee-sidebar-open", "false");
            } catch {}
          }}
          aria-hidden="true"
        />
      )}
      {sidebarEl}
    </div>
  );
}

