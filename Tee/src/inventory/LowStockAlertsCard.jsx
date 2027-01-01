import { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import RecordMovementModal from "./RecordMovementModal.jsx";
import { getLowStockAlerts, recordInventoryMovement } from "../services/inventoryService.js";

function getSeverityMeta(item) {
  const qty = Number(item?.quantity ?? 0);
  if (qty <= 0) {
    return { label: "Critical", badgeClass: "badge-danger" };
  }
  return { label: "Low Stock", badgeClass: "badge-warning" };
}

export default function LowStockAlertsCard({
  compact = false,
  onNavigate,
  onCountChange,
  onToast,
}) {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [restockItem, setRestockItem] = useState(null);
  const [actionType, setActionType] = useState("Stock In");
  const [movementForm, setMovementForm] = useState({
    itemId: "",
    quantity: "",
    blockId: "",
    purpose: "",
  });
  const [modalError, setModalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refreshAlerts = useCallback(async () => {
    try {
      const data = await getLowStockAlerts();
      const list = Array.isArray(data) ? data : [];
      setAlerts(list);
      setError("");
      onCountChange?.(list.length);
    } catch (err) {
      setError(err.message || "Unable to load low-stock alerts.");
    }
  }, [onCountChange]);

  useEffect(() => {
    let active = true;
    getLowStockAlerts()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setAlerts(list);
        setError("");
        onCountChange?.(list.length);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load low-stock alerts.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onCountChange]);

  const openRestockModal = (item) => {
    setModalError("");
    setActionType("Stock In");
    setMovementForm({
      itemId: String(item.id),
      quantity: "",
      blockId: "",
      purpose: `Restock for low stock (${item.name})`,
    });
    setRestockItem(item);
  };

  const handleConfirmRestock = async (e) => {
    e.preventDefault();
    setModalError("");
    const qty = Number(movementForm.quantity);
    if (!movementForm.itemId || !Number.isFinite(qty) || qty <= 0) {
      setModalError("Please enter a valid positive restock quantity.");
      return;
    }

    const storedUserId = typeof localStorage !== "undefined" ? localStorage.getItem("user_id") : null;
    const recordedBy = storedUserId && !Number.isNaN(Number(storedUserId)) ? Number(storedUserId) : null;

    setIsSubmitting(true);
    try {
      await recordInventoryMovement(
        {
          item_id: Number(movementForm.itemId),
          movement_type: actionType === "Stock Out" ? "OUT" : "IN",
          quantity: qty,
          purpose: movementForm.purpose.trim() || null,
          block_id: movementForm.blockId ? Number(movementForm.blockId) : null,
        },
        recordedBy
      );
      const itemName = restockItem?.name || "item";
      setRestockItem(null);
      await refreshAlerts();
      onToast?.(`Stock updated for ${itemName}`);
    } catch (err) {
      setModalError(err.message || "Unable to record stock movement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3
            style={{
              fontSize: compact ? "var(--fs-sm)" : "var(--fs-md)",
              fontWeight: compact ? "var(--fw-bold)" : "var(--fw-semibold)",
              color: "var(--color-text-primary)",
              display: "flex",
              alignItems: "center",
              gap: compact ? 6 : "var(--space-2)",
              margin: 0,
            }}
          >
            <AlertTriangle size={compact ? 16 : 18} color="#D97706" />
            Low Stocks
          </h3>
          <span className="badge-warning">
            {alerts.length} {compact ? "Low" : "Alerts"}
          </span>
        </div>

        {error ? (
          <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-danger)" }}>{error}</div>
        ) : isLoading ? (
          <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
            Loading stock alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
            All stock levels are healthy.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: compact ? "var(--space-2)" : "var(--space-3)" }}>
            {alerts.map((item) => {
              const severity = getSeverityMeta(item);
              return (
                <div
                  key={item.id}
                  style={{
                    padding: compact ? "8px 10px" : "var(--space-3)",
                    border: "1px solid #C8E6C9",
                    borderRadius: "var(--radius-md)",
                    background: "#EDF7ED",
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 4 }}>
                    <span
                      style={{
                        fontWeight: compact ? "var(--fw-bold)" : "var(--fw-semibold)",
                        fontSize: compact ? "11px" : "var(--fs-xs)",
                        color: "#111827",
                      }}
                    >
                      {item.name}
                    </span>
                    <span className={severity.badgeClass} style={{ fontSize: compact ? "9px" : "10px" }}>
                      {severity.label}
                    </span>
                  </div>
                  <div className="flex-between" style={{ fontSize: compact ? "10px" : "11px" }}>
                    <span style={{ color: "#4B5563" }}>
                      Current:{" "}
                      <strong style={{ color: "var(--color-danger)" }}>
                        {item.quantity} {item.unit}
                      </strong>{" "}
                      (Min: {item.min_threshold} {item.unit})
                    </span>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => openRestockModal(item)}
                      style={{
                        padding: compact ? "2px 6px" : "2px 8px",
                        fontSize: compact ? "9px" : "10px",
                      }}
                    >
                      Restock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {onNavigate && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate("inventory")}
            style={{
              width: "100%",
              marginTop: "var(--space-3)",
              fontSize: "var(--fs-xs)",
              color: "var(--color-primary)",
            }}
          >
            Open Inventory Catalogue
          </button>
        )}
      </div>

      {restockItem && (
        <RecordMovementModal
          actionType={actionType}
          setActionType={setActionType}
          formState={movementForm}
          setFormState={setMovementForm}
          items={alerts}
          blocks={[]}
          onClose={() => setRestockItem(null)}
          onSubmit={handleConfirmRestock}
          isSubmitting={isSubmitting}
          error={modalError}
        />
      )}
    </>
  );
}
