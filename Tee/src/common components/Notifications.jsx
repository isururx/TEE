import React, { useEffect, useMemo, useState } from "react";
import { Bell, CheckCheck, AlertTriangle, Info, CheckCircle2, Trash2 } from "lucide-react";
import Header from "./header.jsx";
import RoleSidebar from "./sidebars/RoleSidebar.jsx";
import Footer from "./footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

const DEFAULT_NOTIFICATIONS = [
  {
    id: "n-1",
    title: "New disease report on Sector A03",
    message: "AI detection flagged potential Blister Blight symptoms in Sector A03. Review recommended treatment.",
    time: "10 mins ago",
    type: "warning",
    unread: true,
  },
  {
    id: "n-2",
    title: "Task assigned: Harvest inspection",
    message: "A new harvest quality inspection task has been scheduled for today's morning shift.",
    time: "1 hour ago",
    type: "info",
    unread: true,
  },
  {
    id: "n-3",
    title: "Supplier delivery confirmed",
    message: "Fertilizer restock delivery has been logged and verified in inventory.",
    time: "Yesterday",
    type: "success",
    unread: false,
  },
];

export default function Notifications({ onNavigate = () => {} }) {
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [filter, setFilter] = useState("all"); // all | unread

  useEffect(() => {
    let active = true;
    const loadLowStockAlerts = async () => {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/inventory/alerts/low-stock`);
        if (!res.ok) return;
        const alerts = await res.json().catch(() => []);
        if (!active || !Array.isArray(alerts) || alerts.length === 0) return;
        const mapped = alerts.slice(0, 5).map((item) => ({
          id: `low-stock-${item.id}`,
          title: `${item.status === "Critical" ? "Critical Stock" : "Low Stock"}: ${item.name}`,
          message: `Current stock is ${item.quantity} ${item.unit || "units"} (minimum threshold: ${item.min_threshold}).`,
          time: "Live alert",
          type: "warning",
          unread: true,
        }));
        setNotifications((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const fresh = mapped.filter((m) => !existingIds.has(m.id));
          return [...fresh, ...prev];
        });
      } catch {
        // Keep default notifications if endpoint is unavailable for this role
      }
    };
    loadLowStockAlerts();
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const visibleNotifications = useMemo(() => {
    if (filter === "unread") return notifications.filter((n) => n.unread);
    return notifications;
  }, [notifications, filter]);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const renderIcon = (type) => {
    if (type === "warning") return <AlertTriangle size={18} color="#D97706" />;
    if (type === "success") return <CheckCircle2 size={18} color="#16A34A" />;
    return <Info size={18} color="var(--color-primary)" />;
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header title="Notifications" notificationCount={unreadCount} />

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="" onNavigate={onNavigate} />

        <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6)", overflowX: "hidden" }}>
          <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            {/* Page Heading */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-3)" }}>
              <div>
                <h1 className="page-title" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                  <Bell size={22} color="var(--color-primary)" />
                  Notifications
                </h1>
                <p className="text-muted" style={{ margin: "4px 0 0" }}>
                  Stay updated with estate alerts, stock warnings, and task updates.
                </p>
              </div>

              <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={filter === "all" ? "btn-primary" : "btn-secondary"}
                  onClick={() => setFilter("all")}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  className={filter === "unread" ? "btn-primary" : "btn-secondary"}
                  onClick={() => setFilter("unread")}
                >
                  Unread ({unreadCount})
                </button>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={markAllRead}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    <CheckCheck size={15} />
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            {/* Notification List */}
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              {visibleNotifications.length === 0 ? (
                <div style={{ padding: "var(--space-8)", textAlign: "center" }} className="text-muted">
                  No notifications to display.
                </div>
              ) : (
                visibleNotifications.map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => markAsRead(item.id)}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "var(--space-4)",
                      padding: "var(--space-4) var(--space-5)",
                      borderBottom: idx < visibleNotifications.length - 1 ? "1px solid var(--color-border)" : "none",
                      background: item.unread ? "rgba(46, 125, 50, 0.06)" : "transparent",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-3)", minWidth: 0 }}>
                      <div style={{ marginTop: 2, flexShrink: 0 }}>{renderIcon(item.type)}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ fontWeight: item.unread ? 700 : 600, fontSize: "0.95rem" }}>
                            {item.title}
                          </span>
                          {item.unread && (
                            <span className="badge badge-success" style={{ fontSize: "0.68rem" }}>
                              New
                            </span>
                          )}
                        </div>
                        <p className="text-muted" style={{ margin: "4px 0 6px", fontSize: "0.85rem", lineHeight: 1.45 }}>
                          {item.message}
                        </p>
                        <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                          {item.time}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-icon"
                      title="Remove notification"
                      aria-label="Remove notification"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeNotification(item.id);
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
