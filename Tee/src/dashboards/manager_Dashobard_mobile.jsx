import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { getStoredUsername } from "../services/userSession.js";
import ManagerMobileBottomNav from "./components/managerMobile/ManagerMobileBottomNav.jsx";
import {
  buildManagerMobileShortcuts,
  INITIAL_MOBILE_SUPPLIERS,
  INITIAL_MOBILE_TASKS,
  INITIAL_MOBILE_WORKERS,
} from "./components/managerMobile/managerMobileData.js";
import ManagerMobileHeaderAndShortcuts from "./components/managerMobile/ManagerMobileHeaderAndShortcuts.jsx";
import ManagerMobileModals from "./components/managerMobile/ManagerMobileModals.jsx";
import ManagerMobileOpsCards from "./components/managerMobile/ManagerMobileOpsCards.jsx";
import ManagerMobileUsersCard from "./components/managerMobile/ManagerMobileUsersCard.jsx";

export default function ManagerDashboardMobile({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [activeModal, setActiveModal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [activeMobileTab, setActiveMobileTab] = useState("dashboard");
  const [workers, setWorkers] = useState(INITIAL_MOBILE_WORKERS);
  const [suppliers, setSuppliers] = useState(INITIAL_MOBILE_SUPPLIERS);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [assignedTasks, setAssignedTasks] = useState(INITIAL_MOBILE_TASKS);
  const [newWorkerData, setNewWorkerData] = useState({ name: "", role: "Field Worker", block: "Block A01" });
  const [newSupplierData, setNewSupplierData] = useState({ name: "", category: "", contact: "" });
  const [taskData, setTaskData] = useState({ title: "", assignee: "", priority: "Medium" });
  const [selectedBlockToClear, setSelectedBlockToClear] = useState("Block A01");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleAddWorker = (e) => {
    e.preventDefault();
    if (!newWorkerData.name) return;
    const newW = { id: `W00${workers.length + 1}`, ...newWorkerData, status: "Active" };
    setWorkers([...workers, newW]);
    setNewWorkerData({ name: "", role: "Field Worker", block: "Block A01" });
    setActiveModal(null);
    showToast(`Registered: ${newW.name}`);
  };

  const handleAddSupplier = (e) => {
    e.preventDefault();
    if (!newSupplierData.name) return;
    const newSup = {
      id: `SUP-0${suppliers.length + 1}`,
      name: newSupplierData.name,
      category: newSupplierData.category || "General Supplies",
      contact: newSupplierData.contact || "N/A",
    };
    setSuppliers([...suppliers, newSup]);
    setNewSupplierData({ name: "", category: "", contact: "" });
    showToast(`Added: ${newSup.name}`);
  };

  const handleRemoveSupplier = (id) => {
    setSuppliers(suppliers.filter((s) => s.id !== id));
    showToast("Supplier removed");
  };

  const handleAssignTask = (e) => {
    e.preventDefault();
    if (!taskData.title || !taskData.assignee) return;
    const newTask = {
      id: `TSK-${101 + assignedTasks.length}`,
      title: taskData.title,
      assignee: taskData.assignee,
      role: activeModal === "assignSupervisor" ? "Supervisor" : "Worker",
      progress: 0,
      priority: taskData.priority,
    };
    setAssignedTasks([newTask, ...assignedTasks]);
    setTaskData({ title: "", assignee: "", priority: "Medium" });
    setActiveModal(null);
    showToast(`Task assigned to ${newTask.assignee}`);
  };

  const handleClearDiseaseHistory = () => {
    setActiveModal(null);
    showToast(`Cleared log for ${selectedBlockToClear}`);
  };

  const shortcuts = buildManagerMobileShortcuts(lowStockCount, assignedTasks.length);

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingBottom: "70px" }}>
      <main style={{ padding: "var(--space-4)" }}>
        {toastMessage && (
          <div
            className="alert alert-success"
            style={{
              position: "fixed", top: 70, left: 16, right: 16, zIndex: "var(--z-toast)",
              boxShadow: "var(--shadow-modal)", display: "flex", alignItems: "center", gap: 8, fontSize: "13px",
            }}
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </div>
        )}

        <ManagerMobileHeaderAndShortcuts username={username} shortcuts={shortcuts} onNavigate={onNavigate} />

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <ManagerMobileUsersCard workers={workers} onOpenModal={setActiveModal} onNavigate={onNavigate} />
          <ManagerMobileOpsCards
            suppliers={suppliers}
            assignedTasks={assignedTasks}
            onOpenModal={setActiveModal}
            onNavigate={onNavigate}
            onLowStockCountChange={setLowStockCount}
            onToast={showToast}
          />
        </div>
      </main>

      <ManagerMobileBottomNav
        activeMobileTab={activeMobileTab}
        onSelectDashboard={() => setActiveMobileTab("dashboard")}
        onNavigateDetection={() => onNavigate("detection")}
        onOpenTasks={() => setActiveModal("assignSupervisor")}
        onOpenSettings={() => showToast("Settings menu opened")}
      />

      <ManagerMobileModals
        activeModal={activeModal}
        workers={workers}
        suppliers={suppliers}
        newWorkerData={newWorkerData}
        setNewWorkerData={setNewWorkerData}
        newSupplierData={newSupplierData}
        setNewSupplierData={setNewSupplierData}
        taskData={taskData}
        setTaskData={setTaskData}
        selectedBlockToClear={selectedBlockToClear}
        setSelectedBlockToClear={setSelectedBlockToClear}
        onClose={() => setActiveModal(null)}
        onAddWorker={handleAddWorker}
        onAssignTask={handleAssignTask}
        onClearDiseaseHistory={handleClearDiseaseHistory}
        onAddSupplier={handleAddSupplier}
        onRemoveSupplier={handleRemoveSupplier}
      />
    </div>
  );
}
