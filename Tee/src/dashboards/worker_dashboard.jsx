import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import WorkerMyTasks from "../worker_block/WorkerMyTasks.jsx";
import useWorkerDashboardData from "./components/worker/useWorkerDashboardData.js";
import WorkerHeroBanner from "./components/worker/WorkerHeroBanner.jsx";
import WorkerDiseaseScannerCard from "./components/worker/WorkerDiseaseScannerCard.jsx";
import WorkerTasksChecklistCard from "./components/worker/WorkerTasksChecklistCard.jsx";
import WorkerBottomNav from "./components/worker/WorkerBottomNav.jsx";
import WorkerProfileSheet from "./components/worker/WorkerProfileSheet.jsx";
import WorkerAddNoteModal from "./components/worker/WorkerAddNoteModal.jsx";

export default function WorkerDashboard({ onNavigate = () => {}, initialTab = "dashboard", initialModal = null }) {
  const [toastMessage, setToastMessage] = useState("");
  const [activeModal, setActiveModal] = useState(initialModal === "profile" ? null : initialModal);
  const [activeMobileTab, setActiveMobileTab] = useState(initialTab);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const fileInputRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  }, []);

  const { workerInfo, tasks, toggleTask, addLocalNote } = useWorkerDashboardData(showToast);

  useEffect(() => {
    if (initialModal === "profile") onNavigate("profile");
  }, [initialModal, onNavigate]);

  const handleFileScan = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    showToast("Image selected. Open Disease Detection to submit it for analysis.");
    e.target.value = "";
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addLocalNote(newTaskTitle.trim());
    setNewTaskTitle("");
    setActiveModal(null);
  };

  if (activeMobileTab === "tasks") {
    return (
      <WorkerMyTasks
        onNavigate={onNavigate}
        onBack={() => setActiveMobileTab("dashboard")}
        workerId={workerInfo.id}
      />
    );
  }

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingBottom: "70px" }}>
      <input type="file" ref={fileInputRef} accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleFileScan} />

      <main style={{ padding: "var(--space-4)", maxWidth: 520, margin: "0 auto" }}>
        {toastMessage && (
          <div className="alert alert-success" style={{ position: "fixed", top: 70, left: 16, right: 16, maxWidth: 480, margin: "0 auto", zIndex: "var(--z-toast)", boxShadow: "var(--shadow-modal)", display: "flex", alignItems: "center", gap: 8, fontSize: "13px" }}>
            <CheckCircle2 size={16} /><span>{toastMessage}</span>
          </div>
        )}

        <WorkerHeroBanner
          workerInfo={workerInfo}
          activeTaskCount={tasks.filter((t) => !t.completed).length}
          onNavigate={onNavigate}
          onOpenTasks={() => setActiveMobileTab("tasks")}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <WorkerDiseaseScannerCard
            onLaunchScanner={() => onNavigate("detection")}
            onQuickUpload={() => fileInputRef.current?.click()}
          />
          <WorkerTasksChecklistCard
            tasks={tasks}
            onToggleTask={toggleTask}
            onOpenTasks={() => setActiveMobileTab("tasks")}
            onAddNote={() => setActiveModal("addTask")}
          />
        </div>
      </main>

      <WorkerBottomNav
        activeTab={activeMobileTab}
        onHome={() => { setActiveMobileTab("dashboard"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onDetect={() => onNavigate("detection")}
        onTasks={() => setActiveMobileTab("tasks")}
        onProfile={() => onNavigate("profile")}
      />

      {activeModal === "profile" && (
        <WorkerProfileSheet
          workerInfo={workerInfo}
          tasks={tasks}
          onClose={() => setActiveModal(null)}
          onOpenFullProfile={() => { setActiveModal(null); onNavigate("profile"); }}
        />
      )}

      {activeModal === "addTask" && (
        <WorkerAddNoteModal
          value={newTaskTitle}
          onChange={setNewTaskTitle}
          onClose={() => setActiveModal(null)}
          onSubmit={handleAddTask}
        />
      )}
    </div>
  );
}
