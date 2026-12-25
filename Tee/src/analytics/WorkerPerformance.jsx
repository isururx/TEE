import { useEffect, useMemo, useState } from "react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { getWorkerPerformanceAnalytics } from "../services/workerPerformanceApi.js";
import GlobalDateRange from "./GlobalDateRange.jsx";
import { getInitialGlobalDateRange, getPresetDateRange, saveGlobalDateRange } from "./globalDateRange.js";
import "./workerPerformance.css";

function formatNumber(value) {
  return new Intl.NumberFormat().format(Number(value) || 0);
}

function getDefaultDates() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  const format = (value) => {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  return { start_date: format(start), end_date: format(end) };
}

function Metric({ label, value, hint }) {
  return (
    <article className="worker-performance-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </article>
  );
}

function TaskCompletionChart({ rows }) {
  const maximum = Math.max(1, ...rows.map((row) => row.total_assigned_tasks));
  return (
    <section className="worker-performance-panel">
      <h2>Task completion by worker</h2>
      {!rows.length ? <p className="worker-performance-muted">No worker task assignments were recorded for this period.</p> : (
        <div className="worker-performance-bars">
          {rows.map((row) => (
            <div className="worker-performance-bar-row" key={row.worker_id}>
              <div className="worker-performance-bar-heading">
                <strong>{row.worker_name}</strong>
                <span>{row.task_completion_rate == null ? "N/A" : `${row.task_completion_rate}%`} · {row.completed_tasks}/{row.total_assigned_tasks}</span>
              </div>
              <div className="worker-performance-track">
                <div className="worker-performance-fill" style={{ width: `${row.task_completion_rate ?? 0}%` }} />
              </div>
              <small>{formatNumber(row.total_assigned_tasks)} assigned task(s)</small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function AttendanceTrend({ points }) {
  const maximum = Math.max(1, ...points.map((point) =>
    point.on_time_attendance + point.late_attendance + point.absent_attendance
  ));
  return (
    <section className="worker-performance-panel">
      <h2>Recorded attendance trend</h2>
      {!points.length ? <p className="worker-performance-muted">No attendance records were found for this period.</p> : (
        <div className="worker-performance-trend">
          {points.map((point) => {
            const total = point.on_time_attendance + point.late_attendance + point.absent_attendance;
            return (
              <div className="worker-performance-trend-column" key={point.date} title={`${point.date}: ${total} recorded attendance row(s)`}>
                <div className="worker-performance-trend-stack">
                  <span className="on-time" style={{ height: `${(point.on_time_attendance / maximum) * 100}%` }} />
                  <span className="late" style={{ height: `${(point.late_attendance / maximum) * 100}%` }} />
                  <span className="absent" style={{ height: `${(point.absent_attendance / maximum) * 100}%` }} />
                </div>
                <small>{point.date.slice(5)}</small>
              </div>
            );
          })}
        </div>
      )}
      <div className="worker-performance-legend">
        <span><i className="on-time" /> On-time / Active</span>
        <span><i className="late" /> Late</span>
        <span><i className="absent" /> Absent</span>
      </div>
      <p className="worker-performance-muted">Only recorded attendance rows are included. Dates without records are not assumed to be absences.</p>
    </section>
  );
}

export default function WorkerPerformance({ onNavigate = () => {} }) {
  const defaults = useMemo(getInitialGlobalDateRange, []);
  const [dates, setDates] = useState(defaults);
  const [applied, setApplied] = useState(defaults);
  const [workerId, setWorkerId] = useState("");
  const [blockId, setBlockId] = useState("");
  const [supervisorId, setSupervisorId] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    saveGlobalDateRange(applied);
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        if (!applied.start_date || !applied.end_date || applied.start_date > applied.end_date) {
          throw new Error("Start date must be on or before end date.");
        }
        const result = await getWorkerPerformanceAnalytics(applied);
        if (active) setData(result);
      } catch (requestError) {
        if (active) {
          setData(null);
          setError(requestError.message || "Unable to load worker performance reports.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [applied]);

  const applyFilters = (event) => {
    event.preventDefault();
    if (!dates.start_date || !dates.end_date || dates.start_date > dates.end_date) {
      setError("Start date must be on or before end date.");
      return;
    }
    setApplied({
      ...dates,
      ...(workerId ? { worker_id: workerId } : {}),
      ...(blockId ? { block_id: blockId } : {}),
      ...(supervisorId ? { supervisor_id: supervisorId } : {}),
    });
  };

  const clearFilters = () => {
    const resetRange = getPresetDateRange("last30");
    setDates(resetRange);
    setWorkerId("");
    setBlockId("");
    setSupervisorId("");
    setApplied(resetRange);
  };

  const rows = data?.worker_performance ?? [];
  const blockHarvest = data?.block_productivity ?? [];

  return (
    <div className="worker-performance-shell">
      <Header title="Worker Performance Reports" />
      <div className="worker-performance-layout">
        <RoleSidebar activeItem="workerPerformance" onNavigate={onNavigate} />
        <main className="worker-performance-page">
          <header className="worker-performance-heading">
            <h1>Worker Performance Reports</h1>
            <p>Review task completion and recorded attendance for workers in your authorized scope.</p>
          </header>

          <GlobalDateRange
            value={dates}
            onChange={setDates}
            onApply={() => setApplied({
              ...dates,
              ...(workerId ? { worker_id: workerId } : {}),
              ...(blockId ? { block_id: blockId } : {}),
              ...(supervisorId ? { supervisor_id: supervisorId } : {}),
            })}
            onClear={clearFilters}
            loading={loading}
          />
          <form className="worker-performance-filters" onSubmit={applyFilters}>
            <label>Worker
              <select value={workerId} onChange={(event) => setWorkerId(event.target.value)}>
                <option value="">All workers</option>
                {(data?.available_workers ?? []).map((worker) =>
                  <option key={worker.worker_id} value={worker.worker_id}>{worker.worker_name}</option>
                )}
              </select>
            </label>
            <label>Plantation block
              <select value={blockId} onChange={(event) => setBlockId(event.target.value)}>
                <option value="">All authorized blocks</option>
                {(data?.available_blocks ?? []).map((block) =>
                  <option key={block.block_id} value={block.block_id}>Block {block.block_id}</option>
                )}
              </select>
            </label>
            <label>Supervisor
              <select value={supervisorId} onChange={(event) => setSupervisorId(event.target.value)}>
                <option value="">All authorized supervisors</option>
                {(data?.available_supervisors ?? []).map((supervisor) =>
                  <option key={supervisor.supervisor_id} value={supervisor.supervisor_id}>{supervisor.supervisor_name}</option>
                )}
              </select>
            </label>
            <button type="submit">Apply filters</button>
            <button type="button" className="secondary" onClick={clearFilters}>Clear</button>
          </form>

          {error && <div className="worker-performance-error" role="alert">{error}</div>}
          {loading ? (
            <section className="worker-performance-panel" aria-busy="true">Loading worker performance reports…</section>
          ) : data ? (
            <>
              <section className="worker-performance-metrics">
                <Metric label="Assigned tasks" value={formatNumber(data.summary.total_assigned_tasks)} hint="Worker-task assignments in selected period" />
                <Metric label="Completed tasks" value={formatNumber(data.summary.completed_tasks)} hint="FINISHED or COMPLETED" />
                <Metric label="Pending tasks" value={formatNumber(data.summary.pending_tasks)} hint="QUEUED or PENDING" />
                <Metric label="In progress" value={formatNumber(data.summary.in_progress_tasks)} hint="Currently in progress" />
                <Metric label="Remaining tasks" value={formatNumber(data.summary.remaining_tasks)} hint="All assignments not marked completed" />
                <Metric label="Task completion rate" value={data.summary.task_completion_rate == null ? "N/A" : `${data.summary.task_completion_rate}%`} hint="Completed ÷ assigned × 100" />
              </section>

              <section className="worker-performance-panel">
                <h2>Attendance summary</h2>
                <div className="worker-performance-attendance-grid">
                  <Metric label="Present days" value={formatNumber(data.attendance.present_days)} hint={`${data.attendance.on_time_days} on-time / active · ${data.attendance.late_days} late`} />
                  <Metric label="Absent records" value={formatNumber(data.attendance.absent_days)} hint="Explicitly recorded as absent" />
                  <Metric label="Leave records" value={formatNumber(data.attendance.leave_days)} hint="Leave / On Leave statuses only" />
                  <Metric label="Recorded days" value={formatNumber(data.attendance.recorded_days)} hint="Attendance rows in this period" />
                  <Metric label="Attendance percentage" value="N/A" hint="Working-day calendar unavailable" />
                </div>
                <p className="worker-performance-muted">{data.attendance.attendance_percentage_note}</p>
              </section>

              <div className="worker-performance-chart-grid">
                <TaskCompletionChart rows={rows} />
                <AttendanceTrend points={data.attendance_trend} />
              </div>

              <section className="worker-performance-panel">
                <h2>Worker productivity ranking</h2>
                {!rows.length ? <p className="worker-performance-muted">No workers are available for the selected filters.</p> : (
                  <div className="worker-performance-table-wrap">
                    <table className="worker-performance-table">
                      <thead><tr><th>Rank</th><th>Worker</th><th>Block</th><th>Assigned</th><th>Completed</th><th>Pending</th><th>In progress</th><th>Remaining</th><th>Completion rate</th><th>Present</th><th>Absent</th><th>Leave</th></tr></thead>
                      <tbody>{rows.map((row, index) => (
                        <tr key={row.worker_id}>
                          <td>{index + 1}</td>
                          <td>{row.worker_name}</td>
                          <td>{row.block_id == null ? "Not assigned" : `Block ${row.block_id}`}</td>
                          <td>{row.total_assigned_tasks}</td>
                          <td>{row.completed_tasks}</td>
                          <td>{row.pending_tasks}</td>
                          <td>{row.in_progress_tasks}</td>
                          <td>{row.remaining_tasks}</td>
                          <td>{row.task_completion_rate == null ? "N/A" : `${row.task_completion_rate}%`}</td>
                          <td>{row.present_days}</td>
                          <td>{row.absent_days}</td>
                          <td>{row.leave_days}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
                <p className="worker-performance-muted">Ranking is based on task completion rate; workers without assigned tasks appear after workers with a calculable rate.</p>
              </section>

              <section className="worker-performance-panel">
                <h2>Harvest productivity by block</h2>
                {!blockHarvest.length ? <p className="worker-performance-muted">No block-level harvest records were found for this period.</p> : (
                  <div className="worker-performance-block-list">
                    {blockHarvest.map((item) => (
                      <div key={item.block_id}><strong>Block {item.block_id}</strong><span>{formatNumber(item.harvest_quantity_kg)} kg</span></div>
                    ))}
                  </div>
                )}
                <p className="worker-performance-muted">{data.worker_harvest_note}</p>
              </section>

              <section className="worker-performance-panel">
                <h2>Reporting limitations and data quality</h2>
                <ul className="worker-performance-notes">
                  {data.data_quality_notes.map((note, index) => <li key={index}>{note}</li>)}
                </ul>
                <p className="worker-performance-muted">{data.team_comparison_note}</p>
              </section>
            </>
          ) : (
            <section className="worker-performance-panel worker-performance-muted">No worker performance data is available.</section>
          )}
          <p className="worker-performance-muted worker-performance-period">Reporting period: {applied.start_date} to {applied.end_date}.</p>
        </main>
      </div>
      <Footer />
    </div>
  );
}
