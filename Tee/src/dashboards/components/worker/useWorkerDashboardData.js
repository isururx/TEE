import { useEffect, useState } from "react";
import { API_BASE_URL, authFetch } from "../../../services/authFetch.js";

const INITIAL_WORKER = {
  name: "",
  workerId: "",
  id: null,
  nic: "",
  dob: "",
  phone: "",
  email: "",
  address: "",
  assignedBlock: "",
  supervisor: "",
  supervisorPhone: "",
  shiftTime: "",
  clockInTime: "",
  status: "",
  joinedDate: "",
  tenure: "",
  designation: "Field Worker",
};

export default function useWorkerDashboardData(showToast) {
  const [workerInfo, setWorkerInfo] = useState(INITIAL_WORKER);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    try {
      const stored =
        sessionStorage.getItem("tee-worker") ||
        sessionStorage.getItem("tee-user") ||
        localStorage.getItem("user");
      if (!stored) return;
      const parsed = JSON.parse(stored);
      const rawId = parsed.id ?? parsed.user_id ?? parsed.worker_id ?? parsed.workerId;
      const wId = typeof rawId === "string" && rawId.startsWith("W-")
        ? Number(rawId.replace("W-", ""))
        : Number(rawId);
      if (!Number.isFinite(wId) || wId <= 0) return;

      setWorkerInfo((prev) => ({
        ...prev,
        name: parsed.name || parsed.full_name || prev.name,
        workerId: parsed.worker_id || (parsed.id ? `W-${parsed.id}` : prev.workerId),
        id: wId,
        nic: parsed.nic || parsed.NIC || prev.nic,
        dob: parsed.dob || prev.dob,
        phone: parsed.phone_num || parsed.phone || prev.phone,
        email: parsed.email || prev.email,
        address: parsed.address || prev.address,
        assignedBlock: parsed.assigned_block ? `Block ${parsed.assigned_block}` : prev.assignedBlock,
      }));

      authFetch(`${API_BASE_URL}/api/workers/${wId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          setWorkerInfo((prev) => ({
            ...prev,
            name: data.name || prev.name,
            nic: data.NIC || data.nic || prev.nic,
            dob: data.dob || prev.dob,
            phone: data.phone_num || prev.phone,
            email: data.email || prev.email,
            address: data.address || prev.address,
            assignedBlock: data.assigned_block ? `Block ${data.assigned_block}` : prev.assignedBlock,
          }));
        })
        .catch(() => {});
    } catch (e) {
      console.error("Failed to parse worker session", e);
    }
  }, []);

  useEffect(() => {
    if (!workerInfo.id) return;
    let active = true;
    async function fetchWorkerTasks() {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/workers/${workerInfo.id}/tasks`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data) && data.length > 0) {
          setTasks(
            data.map((t) => ({
              id: t.id,
              title: t.description || `Task #${t.id}`,
              time: t.deadline
                ? `Due: ${t.deadline}`
                : t.plantation_block
                  ? `Block ${t.plantation_block}`
                  : "Current Shift",
              completed: t.status === "FINISHED" || t.status === "COMPLETED",
              status: t.status,
              priority: t.priority,
            }))
          );
        }
      } catch {
        // Keep current task list if backend is temporarily unreachable
      }
    }
    fetchWorkerTasks();
    return () => { active = false; };
  }, [workerInfo.id]);

  const toggleTask = async (taskId) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || !workerInfo.id) return;
    const nextStatus = task.completed ? "IN PROGRESS" : "FINISHED";
    try {
      const res = await authFetch(`${API_BASE_URL}/api/workers/${workerInfo.id}/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to update task status.");
      setTasks((prev) =>
        prev.map((item) =>
          item.id === taskId
            ? { ...item, completed: data.status === "FINISHED" || data.status === "COMPLETED", status: data.status }
            : item
        )
      );
      showToast("Task status updated.");
    } catch (error) {
      showToast(error.message || "Unable to update task status.");
    }
  };

  const addLocalNote = (title) => {
    setTasks((prev) => [...prev, { id: Date.now(), title, time: "Current Shift", completed: false }]);
    showToast("Field task added to checklist.");
  };

  return { workerInfo, tasks, toggleTask, addLocalNote };
}
