import React, { useEffect, useState } from "react";
import { X, Clock, CheckCircle } from "lucide-react";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

export const availableWorkers = [];
export const blockOptions = [];

function formatCurrentTime() {
	const now = new Date();
	let hours = now.getHours();
	const minutes = String(now.getMinutes()).padStart(2, "0");
	const ampm = hours >= 12 ? "PM" : "AM";
	hours = hours % 12 || 12;
	return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
}

export default function AddAttendanceModal({ onClose, onSubmit, selectedDate }) {
	const [workers, setWorkers] = useState(availableWorkers);
	const [selectedWorkerId, setSelectedWorkerId] = useState("");
	const [blocks, setBlocks] = useState(blockOptions);
	const [timeOption, setTimeOption] = useState("now"); // "now" | "custom"
	const [customTime, setCustomTime] = useState("06:00");
	const [assignedBlock, setAssignedBlock] = useState("");
	const [status, setStatus] = useState("On-time");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		const controller = new AbortController();
		async function loadWorkers() {
			try {
				const [workersResponse, blocksResponse] = await Promise.all([
					authFetch(`${API_BASE_URL}/api/workers`, { signal: controller.signal }),
					authFetch(`${API_BASE_URL}/api/blocks`, { signal: controller.signal }),
				]);
				if (!workersResponse.ok || !blocksResponse.ok) throw new Error("Unable to load attendance options.");
				const workerPayload = await workersResponse.json();
				const blockPayload = await blocksResponse.json();
				const loadedWorkers = (Array.isArray(workerPayload) ? workerPayload : workerPayload.items ?? workerPayload.workers ?? []).map((worker) => ({
					...worker,
					id: worker.id ?? worker.worker_id,
					name: worker.name ?? worker.full_name,
					initials: worker.initials ?? (worker.name ?? "?").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
					role: worker.role_type ?? worker.role ?? "Worker",
					defaultBlock: worker.defaultBlock ?? worker.default_block_id ?? "",
				}));
				const loadedBlocks = (Array.isArray(blockPayload) ? blockPayload : blockPayload.items ?? blockPayload.blocks ?? []).map((block) => ({
					id: block.id ?? block.block_id,
					label: `Block ${block.id ?? block.block_id}`,
				}));
				if (loadedWorkers.length) {
					setWorkers(loadedWorkers);
					setSelectedWorkerId(String(loadedWorkers[0].id));
				}
				if (loadedBlocks.length) {
					setBlocks(loadedBlocks);
					setAssignedBlock(String(loadedWorkers[0]?.defaultBlock || loadedBlocks[0].id));
				}
			} catch (loadError) {
				if (loadError.name !== "AbortError") setError(loadError.message);
			}
		}
		loadWorkers();
		return () => controller.abort();
	}, []);

	const selectedWorker = workers.find((w) => String(w.id) === String(selectedWorkerId)) || workers[0];

	const handleWorkerChange = (e) => {
		const id = e.target.value;
		setSelectedWorkerId(id);
		const found = workers.find((w) => String(w.id) === String(id));
		if (found?.defaultBlock) {
			setAssignedBlock(String(found.defaultBlock));
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		const attendanceDate = selectedDate ?? new Date().toISOString().slice(0, 10);
		const checkInTime = status === "Absent"
			? null
			: timeOption === "now"
				? new Date().toISOString()
				: new Date(`${attendanceDate}T${customTime || "06:00"}:00`).toISOString();

		setIsSubmitting(true);
		setError("");
		try {
			const response = await authFetch(`${API_BASE_URL}/api/attendance`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					worker_id: Number(selectedWorker.id),
					date: attendanceDate,
					check_in_time: checkInTime,
					assigned_block_id: assignedBlock ? Number(assignedBlock) : null,
					status,
				}),
			});
			if (!response.ok) throw new Error("Unable to save attendance record.");
			onSubmit(await response.json());
			onClose();
		} catch (submitError) {
			setError(submitError.message);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="modal-backdrop" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", zIndex: "var(--z-modal-backdrop)", display: "grid", placeItems: "center", padding: "var(--space-4)" }}>
			<div className="modal-card" style={{ background: "var(--color-card)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-xl)", width: "100%", maxWidth: "440px", padding: "var(--space-6)", boxShadow: "var(--shadow-modal)" }}>
				{error && <div role="alert" style={{ marginBottom: "var(--space-4)", color: "var(--color-danger, #b42318)" }}>{error}</div>}
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-5)" }}>
					<h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)" }}>Add Attendance Record</h3>
					<button type="button" className="btn-icon" onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--color-text-secondary)" }}>
						<X size={20} />
					</button>
				</div>

				<form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
					{/* Worker ID & Name */}
					<div>
						<label style={{ display: "block", fontSize: "var(--fs-xs)", fontWeight: "var(--fw-bold)", color: "var(--color-text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
							SELECT WORKER ID
						</label>
						<select
							className="input-primary"
							value={selectedWorkerId}
							onChange={handleWorkerChange}
							style={{ width: "100%", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "var(--color-card)", color: "var(--color-text-primary)" }}
						>
							{workers.map((w) => (
								<option key={w.id} value={w.id}>
									{w.id} - {w.name} ({w.role})
								</option>
							))}
						</select>
					</div>

					{/* Check-in Time Option */}
					<div>
						<label style={{ display: "block", fontSize: "var(--fs-xs)", fontWeight: "var(--fw-bold)", color: "var(--color-text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
							CHECK-IN TIME
						</label>
						<div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
							<button
								type="button"
								onClick={() => setTimeOption("now")}
								style={{
									flex: 1,
									padding: "var(--space-2) var(--space-3)",
									borderRadius: "var(--radius-md)",
									border: "1px solid var(--color-border)",
									background: timeOption === "now" ? "var(--color-hover-green)" : "transparent",
									color: timeOption === "now" ? "var(--color-primary)" : "var(--color-text-secondary)",
									fontWeight: timeOption === "now" ? "var(--fw-bold)" : "var(--fw-medium)",
									fontSize: "var(--fs-xs)",
									cursor: "pointer",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									gap: "6px",
								}}
							>
								<Clock size={14} />
								Current Time (Now)
							</button>
							<button
								type="button"
								onClick={() => setTimeOption("custom")}
								style={{
									flex: 1,
									padding: "var(--space-2) var(--space-3)",
									borderRadius: "var(--radius-md)",
									border: "1px solid var(--color-border)",
									background: timeOption === "custom" ? "var(--color-hover-green)" : "transparent",
									color: timeOption === "custom" ? "var(--color-primary)" : "var(--color-text-secondary)",
									fontWeight: timeOption === "custom" ? "var(--fw-bold)" : "var(--fw-medium)",
									fontSize: "var(--fs-xs)",
									cursor: "pointer",
								}}
							>
								Customize Time
							</button>
						</div>

						{timeOption === "now" ? (
							<div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", padding: "var(--space-2) 0" }}>
								Will log check-in at: <strong style={{ color: "var(--color-text-primary)" }}>{formatCurrentTime()}</strong>
							</div>
						) : (
							<input
								type="time"
								className="input-primary"
								value={customTime}
								onChange={(e) => setCustomTime(e.target.value)}
								style={{ width: "100%", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "var(--color-card)", color: "var(--color-text-primary)" }}
							/>
						)}
					</div>

					{/* Assigned Block */}
					<div>
						<label style={{ display: "block", fontSize: "var(--fs-xs)", fontWeight: "var(--fw-bold)", color: "var(--color-text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
							ASSIGNED BLOCK
						</label>
						<select
							className="input-primary"
							value={assignedBlock}
							onChange={(e) => setAssignedBlock(e.target.value)}
							style={{ width: "100%", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "var(--color-card)", color: "var(--color-text-primary)" }}
						>
							{blocks.map((blk) => (
								<option key={blk.id} value={blk.id}>{blk.label}</option>
							))}
						</select>
					</div>

					{/* Status */}
					<div>
						<label style={{ display: "block", fontSize: "var(--fs-xs)", fontWeight: "var(--fw-bold)", color: "var(--color-text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
							STATUS
						</label>
						<select
							className="input-primary"
							value={status}
							onChange={(e) => setStatus(e.target.value)}
							style={{ width: "100%", padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "var(--color-card)", color: "var(--color-text-primary)" }}
						>
							<option value="On-time">On-time</option>
							<option value="Late">Late</option>
							<option value="Absent">Absent</option>
						</select>
					</div>

					{/* Submit Button */}
					<button
						type="submit"
						style={{
							marginTop: "var(--space-3)",
							width: "100%",
							padding: "var(--space-3)",
							borderRadius: "var(--radius-md)",
							background: "#000000",
							color: "#FFFFFF",
							border: "none",
							fontWeight: "var(--fw-bold)",
							fontSize: "var(--fs-sm)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: "var(--space-2)",
							cursor: "pointer",
						}}
					>
						<CheckCircle size={16} />
						{isSubmitting ? "SAVING..." : "Save Attendance"}
					</button>
				</form>
			</div>
		</div>
	);
}
