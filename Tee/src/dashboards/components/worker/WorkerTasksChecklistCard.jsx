import { CheckCircle2, ChevronRight, ClipboardList, Clock, Leaf, Plus } from "lucide-react";

export default function WorkerTasksChecklistCard({ tasks, onToggleTask, onOpenTasks, onAddNote }) {
  const completedCount = (tasks || []).filter((t) => t.completed).length;

  return (
    <>
      <div className="card" id="shift-tasks-section">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <ClipboardList size={16} color="#D97706" />
            Shift Tasks Checklist
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span className="badge-warning">{completedCount}/{(tasks || []).length} Done</span>
            <button type="button" onClick={onOpenTasks} style={{ background: "none", border: "none", color: "var(--color-primary)", fontSize: "11px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 2, padding: 0 }}>
              <span>View All</span><ChevronRight size={14} />
            </button>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
          {(tasks || []).slice(0, 4).map((task) => (
            <div
              key={task.id}
              onClick={onOpenTasks}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: "var(--radius-md)",
                background: task.completed ? "rgba(46, 125, 50, 0.05)" : "var(--color-bg)",
                border: "1px solid",
                borderColor: task.completed ? "rgba(46, 125, 50, 0.2)" : "var(--color-border)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={task.completed}
                onChange={(e) => { e.stopPropagation(); onToggleTask(task.id); }}
                style={{ accentColor: "var(--color-primary)", width: 18, height: 18, cursor: "pointer" }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "12px", fontWeight: "var(--fw-semibold)", color: task.completed ? "var(--color-text-muted)" : "var(--color-text-primary)", textDecoration: task.completed ? "line-through" : "none" }}>
                  {task.title}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                  <span className="text-muted" style={{ fontSize: "10px" }}>{task.time}</span>
                  {task.status && (
                    <span style={{ fontSize: "9px", padding: "1px 5px", borderRadius: 4, fontWeight: 700, background: task.completed ? "#E8F5E9" : task.status === "IN PROGRESS" ? "#E3F2FD" : "#FFF3E0", color: task.completed ? "#2E7D32" : task.status === "IN PROGRESS" ? "#1565C0" : "#E65100" }}>
                      {task.status}
                    </span>
                  )}
                </div>
              </div>
              {task.completed ? <CheckCircle2 size={16} color="var(--color-primary)" /> : <Clock size={16} color="var(--color-text-muted)" />}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-primary" onClick={onOpenTasks} style={{ flex: 1, padding: "8px 12px", fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "#1B5E20", color: "#FFF", borderRadius: "var(--radius-md)", border: "none", fontWeight: 600, cursor: "pointer" }}>
            <ClipboardList size={14} /><span>Open My Tasks Portal</span>
          </button>
          <button type="button" className="btn-outline" onClick={onAddNote} style={{ padding: "8px 12px", fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <Plus size={14} /><span>Quick Note</span>
          </button>
        </div>
      </div>

      <div className="card" style={{ background: "#FAFDF7", border: "1px dashed var(--color-border)" }}>
        <div className="flex-between" style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Leaf size={16} color="var(--color-primary)" />
            <strong style={{ fontSize: "12px", color: "var(--color-primary)" }}>Field Plucking Best Practice</strong>
          </div>
          <span className="badge-info" style={{ fontSize: "9px" }}>Ceylon Estate</span>
        </div>
        <p className="text-muted" style={{ fontSize: "11px", margin: 0, lineHeight: 1.4 }}>
          Maintain standard <strong>&quot;Two leaves and a bud&quot;</strong> plucking. If blister leaf spots or powdery fungal growth is spotted, isolate the infected bushes and record an AI Leaf Scan immediately.
        </p>
      </div>
    </>
  );
}
