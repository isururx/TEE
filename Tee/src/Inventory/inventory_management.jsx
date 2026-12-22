import React, { useCallback, useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { Plus, Search, History, X, User } from "lucide-react";

const STATUS_BADGE = {
  "In Stock": "badge-success",
  "Low Stock": "badge-warning",
  Critical: "badge-danger",
};

const InventoryManagement = ({ onNavigate = () => {} }) => {
  const [items, setItems] = useState([]);
  const [movements, setMovements] = useState([]);
  const [supplierCount, setSupplierCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [activeModal, setActiveModal] = useState(null); // 'addItems' | 'newItem' | 'recentMovements' | null
  const [stockActionType, setStockActionType] = useState("Stock In"); // 'Stock In' | 'Stock Out'
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [movementForm, setMovementForm] = useState({
    itemId: "",
    quantity: "",
    purpose: "",
  });

  const [newItemForm, setNewItemForm] = useState({
    name: "",
    category: "Fertilizers",
    quantity: "0",
    unit: "kg",
    min_threshold: "10",
  });

  const loadInventoryData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [itemsRes, movementsRes, suppliersRes] = await Promise.all([
        authFetch(`${API_BASE_URL}/api/inventory`),
        authFetch(`${API_BASE_URL}/api/inventory/movements`),
        authFetch(`${API_BASE_URL}/api/suppliers`),
      ]);
      const itemsData = await itemsRes.json().catch(() => []);
      if (!itemsRes.ok) {
        throw new Error(itemsData.detail || "Unable to load inventory items.");
      }
      const loadedItems = Array.isArray(itemsData) ? itemsData : [];
      setItems(loadedItems);
      if (loadedItems.length > 0) {
        setMovementForm((prev) =>
          prev.itemId ? prev : { ...prev, itemId: String(loadedItems[0].id) }
        );
      }

      if (movementsRes.ok) {
        const mvData = await movementsRes.json().catch(() => []);
        setMovements(Array.isArray(mvData) ? mvData : []);
      }
      if (suppliersRes.ok) {
        const supData = await suppliersRes.json().catch(() => []);
        setSupplierCount(
          Array.isArray(supData)
            ? supData.filter((s) => (s.status || "").toLowerCase() === "active").length
            : 0
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventoryData();
  }, [loadInventoryData]);

  const lowestStockItem = useMemo(() => {
    if (!items.length) return null;
    return items.reduce((min, item) => (item.quantity < min.quantity ? item : min), items[0]);
  }, [items]);

  const lowStockAlerts = useMemo(
    () => items.filter((item) => item.status === "Low Stock" || item.status === "Critical"),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTab =
        activeTab === "All" ||
        (item.category || "").toLowerCase().includes(activeTab.toLowerCase());
      const matchesStatus =
        statusFilter === "All Status" || item.status === statusFilter;
      const matchesSearch =
        !q ||
        [item.name, item.category, item.unit]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesStatus && matchesSearch;
    });
  }, [items, activeTab, statusFilter, searchQuery]);

  const handleConfirmMovement = async (e) => {
    e.preventDefault();
    setActionError("");
    const qty = Number(movementForm.quantity);
    if (!movementForm.itemId || !Number.isFinite(qty) || qty <= 0) {
      setActionError("Please select an item and enter a valid positive quantity.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/inventory/movements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_id: Number(movementForm.itemId),
          movement_type: stockActionType === "Stock Out" ? "OUT" : "IN",
          quantity: qty,
          purpose: movementForm.purpose.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Unable to register stock movement.");
      }
      setMovementForm((prev) => ({ ...prev, quantity: "", purpose: "" }));
      setActiveModal(null);
      await loadInventoryData();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    setActionError("");
    if (!newItemForm.name.trim()) {
      setActionError("Item name is required.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/inventory/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newItemForm.name.trim(),
          category: newItemForm.category.trim(),
          quantity: Number(newItemForm.quantity) || 0,
          unit: newItemForm.unit.trim() || "units",
          min_threshold: Number(newItemForm.min_threshold) || 10,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Unable to create inventory item.");
      }
      setNewItemForm({
        name: "",
        category: "Fertilizers",
        quantity: "0",
        unit: "kg",
        min_threshold: "10",
      });
      setActiveModal(null);
      await loadInventoryData();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      <Header
        title="Inventory"
        crumbs={[{ label: "Home", href: "#" }, { label: "Inventory", href: "#" }]}
      />

      <div style={{ display: "flex", minHeight: "calc(100vh - var(--topbar-height))" }}>
        <RoleSidebar activeItem="inventory" onNavigate={onNavigate} />

        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <main style={{ flex: 1, padding: "var(--space-6) var(--space-8)" }}>
            <div style={{ maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
              {error && (
                <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                  <span>{error}</span>
                </div>
              )}

              {/* Top Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: "var(--space-6)",
                  marginBottom: "var(--space-8)",
                }}
              >
                <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100px" }}>
                  <span style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)" }}>Total Items</span>
                  <strong style={{ fontSize: "var(--fs-2xl)", color: "var(--color-text-primary)" }}>{items.length}</strong>
                </div>
                <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100px", borderTop: "4px solid var(--color-warning)" }}>
                  <span style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-medium)", marginBottom: "4px" }}>Lowest Stock</span>
                  <span className="text-muted" style={{ fontSize: "var(--fs-sm)" }}>
                    {lowestStockItem ? `${lowestStockItem.name} : ${lowestStockItem.quantity}` : "No items"}
                  </span>
                </div>
                <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100px" }}>
                  <span style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-secondary)" }}>Active Suppliers</span>
                  <strong style={{ fontSize: "var(--fs-2xl)", color: "var(--color-text-primary)" }}>{supplierCount}</strong>
                </div>
              </div>

              <div style={{ display: "flex", gap: "var(--space-8)", flexWrap: "wrap", alignItems: "flex-start" }}>
                {/* Left Content Area (Main) */}
                <div style={{ flex: "1 1 60%" }}>
                  {/* Search */}
                  <div style={{ marginBottom: "var(--space-4)", maxWidth: 320 }}>
                    <div className="input-search" style={{ background: "var(--color-card)", padding: "var(--space-2) var(--space-4)" }}>
                      <Search size={15} color="var(--color-text-muted)" />
                      <input
                        type="text"
                        placeholder="Search items..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Catalogue Card */}
                  <div className="card" style={{ position: "relative", paddingBottom: "var(--space-8)" }}>
                    <div className="flex-between" style={{ marginBottom: "var(--space-6)" }}>
                      <h2 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-semibold)" }}>Item Catalogue</h2>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: "var(--space-2) var(--space-4)", borderRadius: "var(--radius-full)" }}
                        onClick={() => {
                          setActionError("");
                          setActiveModal("newItem");
                        }}
                      >
                        + New Item
                      </button>
                    </div>

                    {/* Tabs */}
                    <div
                      style={{
                        display: "flex",
                        gap: "var(--space-6)",
                        borderBottom: "1px solid var(--color-border)",
                        paddingBottom: "var(--space-2)",
                        marginBottom: "var(--space-6)",
                        overflowX: "auto",
                      }}
                    >
                      {["All", "Fungicides", "Pesticides", "Fertilizers", "Equipment", "Tools"].map((tab) => (
                        <span
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          style={{
                            fontSize: "var(--fs-sm)",
                            cursor: "pointer",
                            fontWeight: activeTab === tab ? "var(--fw-semibold)" : "var(--fw-normal)",
                            color: activeTab === tab ? "var(--color-primary)" : "var(--color-text-secondary)",
                            borderBottom: activeTab === tab ? "2px solid var(--color-primary)" : "none",
                            paddingBottom: activeTab === tab ? "var(--space-2)" : "0",
                            marginBottom: activeTab === tab ? "calc(-1 * var(--space-2) - 1px)" : "0",
                          }}
                        >
                          {tab}
                        </span>
                      ))}
                    </div>

                    {/* Status Filters */}
                    <div style={{ display: "flex", gap: "var(--space-3)", marginBottom: "var(--space-6)", flexWrap: "wrap" }}>
                      {["All Status", "In Stock", "Low Stock", "Critical"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={statusFilter === st ? "btn-secondary" : "btn-ghost"}
                          style={{
                            background: statusFilter === st ? undefined : "var(--color-bg)",
                            borderRadius: "var(--radius-full)",
                            padding: "4px 16px",
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    {/* Table */}
                    <div className="table-responsive" style={{ minHeight: "260px" }}>
                      <table className="table-modern">
                        <thead>
                          <tr>
                            <th>ITEM</th>
                            <th>Category</th>
                            <th>UNIT</th>
                            <th>MIN THRESHOLD</th>
                            <th>QTY</th>
                            <th>STATUS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {isLoading ? (
                            <tr>
                              <td colSpan="6" style={{ textAlign: "center", padding: "var(--space-6)" }}>
                                Loading inventory...
                              </td>
                            </tr>
                          ) : filteredItems.length === 0 ? (
                            <tr>
                              <td colSpan="6" style={{ textAlign: "center", padding: "var(--space-6)", color: "var(--color-text-muted)" }}>
                                No inventory items match the selected filters.
                              </td>
                            </tr>
                          ) : (
                            filteredItems.map((item) => (
                              <tr key={item.id}>
                                <td>
                                  <div style={{ fontWeight: "var(--fw-semibold)" }}>{item.name}</div>
                                </td>
                                <td>{item.category}</td>
                                <td>{item.unit}</td>
                                <td>{item.min_threshold}</td>
                                <td><strong>{item.quantity}</strong></td>
                                <td>
                                  <span className={STATUS_BADGE[item.status] || "badge-info"} style={{ fontSize: "10px" }}>
                                    {item.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right Content Area */}
                <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
                  {/* Low Stock Alerts */}
                  <div className="card" style={{ background: "var(--color-bg)" }}>
                    <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
                      <span style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-semibold)" }}>Low Stock Alerts</span>
                      <span className="badge-info" style={{ fontSize: "10px", background: "var(--color-card)" }}>
                        {lowStockAlerts.length} Alerts
                      </span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                      {lowStockAlerts.length === 0 ? (
                        <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>All stock levels are healthy.</div>
                      ) : (
                        lowStockAlerts.slice(0, 5).map((item) => (
                          <div key={item.id} className="flex-between" style={{ fontSize: "var(--fs-sm)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                              <div
                                style={{
                                  width: "8px",
                                  height: "8px",
                                  borderRadius: "50%",
                                  background: item.status === "Critical" ? "var(--color-danger)" : "var(--color-warning)",
                                }}
                              />
                              <span style={{ color: "var(--color-text-primary)" }}>
                                {item.name} ({item.quantity})
                              </span>
                            </div>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ fontSize: "var(--fs-xs)", padding: "2px 6px", color: "var(--color-primary)" }}
                              onClick={() => {
                                setActionError("");
                                setStockActionType("Stock In");
                                setMovementForm((prev) => ({ ...prev, itemId: String(item.id) }));
                                setActiveModal("addItems");
                              }}
                            >
                              Reorder
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Recent Movements Button */}
                  <button
                    type="button"
                    onClick={() => setActiveModal("recentMovements")}
                    className="btn-primary"
                    style={{
                      width: "100%",
                      padding: "var(--space-4)",
                      fontSize: "var(--fs-md)",
                      background: "var(--color-hover-green)",
                      color: "var(--color-text-primary)",
                    }}
                  >
                    <History size={18} style={{ marginRight: "var(--space-2)" }} />
                    Recent Movements ({movements.length})
                  </button>

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setActionError("");
                      setActiveModal("addItems");
                    }}
                    style={{ padding: "var(--space-3) var(--space-5)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-hover)" }}
                  >
                    <Plus size={20} />
                    <span style={{ textAlign: "left" }}>Record Movement</span>
                  </button>
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </div>

      {/* 1. Register Stock Movement Modal */}
      {activeModal === "addItems" && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            zIndex: "var(--z-modal-backdrop)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-4)",
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: "600px", padding: 0, overflow: "hidden" }}>
            <div style={{ display: "flex", background: "var(--color-hover-green)" }}>
              <div
                onClick={() => setStockActionType("Stock In")}
                style={{
                  flex: 1,
                  padding: "var(--space-4)",
                  textAlign: "center",
                  cursor: "pointer",
                  background: stockActionType === "Stock In" ? "var(--color-card)" : "transparent",
                  fontWeight: stockActionType === "Stock In" ? "var(--fw-bold)" : "var(--fw-medium)",
                  borderTopLeftRadius: "var(--radius-lg)",
                }}
              >
                Stock In
              </div>
              <div
                onClick={() => setStockActionType("Stock Out")}
                style={{
                  flex: 1,
                  padding: "var(--space-4)",
                  textAlign: "center",
                  cursor: "pointer",
                  background: stockActionType === "Stock Out" ? "var(--color-card)" : "transparent",
                  fontWeight: stockActionType === "Stock Out" ? "var(--fw-bold)" : "var(--fw-medium)",
                  borderTopRightRadius: "var(--radius-lg)",
                }}
              >
                Stock Out
              </div>
            </div>

            <form onSubmit={handleConfirmMovement} style={{ padding: "var(--space-6)" }}>
              <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
                <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>Register Movement</h3>
                <button type="button" className="btn-icon" onClick={() => setActiveModal(null)}>
                  <X size={18} />
                </button>
              </div>

              {actionError && (
                <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                  <span>{actionError}</span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Item Selection</label>
                  <select
                    className="input-primary"
                    value={movementForm.itemId}
                    onChange={(e) => setMovementForm({ ...movementForm, itemId: e.target.value })}
                    required
                  >
                    <option value="">Select item</option>
                    {items.map((item) => (
                      <option key={item.id} value={String(item.id)}>
                        {item.name} (Qty: {item.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="input-primary"
                    placeholder="0"
                    required
                    value={movementForm.quantity}
                    onChange={(e) => setMovementForm({ ...movementForm, quantity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: "var(--space-4)" }}>
                <label className="form-label" style={{ fontSize: "10px", textTransform: "uppercase" }}>Purpose / Notes</label>
                <textarea
                  className="input-primary"
                  placeholder="Brief description of the movement..."
                  value={movementForm.purpose}
                  onChange={(e) => setMovementForm({ ...movementForm, purpose: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-4)", marginTop: "var(--space-6)" }}>
                <button type="button" className="btn-ghost" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? "Saving..." : `Confirm ${stockActionType}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Create New Inventory Item Modal */}
      {activeModal === "newItem" && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            zIndex: "var(--z-modal-backdrop)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-4)",
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: "560px", padding: "var(--space-6)" }}>
            <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
              <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>Add Inventory Item</h3>
              <button type="button" className="btn-icon" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>
            {actionError && (
              <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                <span>{actionError}</span>
              </div>
            )}
            <form onSubmit={handleCreateItem} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div className="form-group">
                  <label className="form-label">Item Name</label>
                  <input
                    type="text"
                    className="input-primary"
                    required
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="input-primary"
                    value={newItemForm.category}
                    onChange={(e) => setNewItemForm({ ...newItemForm, category: e.target.value })}
                  >
                    <option value="Fertilizers">Fertilizers</option>
                    <option value="Fungicides">Fungicides</option>
                    <option value="Pesticides">Pesticides</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Tools">Tools</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-3)" }}>
                <div className="form-group">
                  <label className="form-label">Initial Qty</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="input-primary"
                    value={newItemForm.quantity}
                    onChange={(e) => setNewItemForm({ ...newItemForm, quantity: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit</label>
                  <input
                    type="text"
                    className="input-primary"
                    placeholder="kg / L / units"
                    value={newItemForm.unit}
                    onChange={(e) => setNewItemForm({ ...newItemForm, unit: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Min Threshold</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="input-primary"
                    value={newItemForm.min_threshold}
                    onChange={(e) => setNewItemForm({ ...newItemForm, min_threshold: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-3)" }}>
                <button type="button" className="btn-ghost" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? "Saving..." : "Save Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Recent Movements Table Modal */}
      {activeModal === "recentMovements" && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            zIndex: "var(--z-modal-backdrop)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-4)",
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: "900px", padding: 0, overflow: "hidden", background: "var(--color-card)" }}>
            <div className="flex-between" style={{ padding: "var(--space-5) var(--space-6)", borderBottom: "1px solid var(--color-border)" }}>
              <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>Recent Stock Movements</h3>
              <button type="button" className="btn-icon" onClick={() => setActiveModal(null)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <div className="table-responsive" style={{ maxHeight: "420px", overflowY: "auto" }}>
              <table className="table-modern">
                <thead>
                  <tr>
                    <th>ITEM</th>
                    <th>TYPE</th>
                    <th>QTY</th>
                    <th>PURPOSE</th>
                    <th>RECORDED BY</th>
                    <th>TIME</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center", padding: "var(--space-6)" }}>
                        No inventory movements recorded yet.
                      </td>
                    </tr>
                  ) : (
                    movements.map((mv) => (
                      <tr key={mv.id}>
                        <td>{mv.item_name}</td>
                        <td>
                          <span className={mv.movement_type === "IN" ? "badge-success" : "badge-warning"} style={{ fontSize: "10px" }}>
                            {mv.movement_type}
                          </span>
                        </td>
                        <td>{mv.quantity}</td>
                        <td>{mv.purpose || "—"}</td>
                        <td>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <User size={12} /> {mv.recorded_by}
                          </span>
                        </td>
                        <td>{mv.timestamp}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
