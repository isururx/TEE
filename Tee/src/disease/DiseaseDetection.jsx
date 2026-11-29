import React, { useRef, useState, useCallback, useEffect } from "react";
import ImageUploadPage from "./ImageUploadPage.jsx";
import DetectionResultPage from "./DetectionResultPage.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

const MAX_FILE_SIZE_MB = 10;
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Point this at the FastAPI backend's prediction endpoint.
const DETECTION_API_URL = `${API_BASE_URL}/api/detection/detect`;

function formatBytes(bytes) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(2)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
}

/**
 * DiseaseDetection
 * Controller component: owns all state and switches between the two
 * screens — ImageUploadPage (select from local storage / drag & drop)
 * and DetectionResultPage (model output).
 */
export default function DiseaseDetection({ onNavigate = () => {} }) {
  const fileInputRef = useRef(null);

  const [stage, setStage] = useState("upload"); // "upload" | "result"
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState("");

  useEffect(() => {
    let active = true;
    async function loadBlocks() {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/blocks`);
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.blocks ?? data.items ?? [];
        if (active) {
          setBlocks(list);
          if (list.length > 0) {
            setSelectedBlockId((prev) => prev || String(list[0].id));
          }
        }
      } catch {
        // Ignore non-blocking block dropdown load failure
      }
    }
    loadBlocks();
    return () => {
      active = false;
    };
  }, []);

  const validateAndSetFile = useCallback((candidate) => {
    if (!candidate) return;

    if (!ACCEPTED_TYPES.includes(candidate.type)) {
      setError("Unsupported file type. Please upload a JPG, PNG, or WEBP image.");
      return;
    }
    if (candidate.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Image is too large. Max size is ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    setError("");
    setFile(candidate);
    setPreview(URL.createObjectURL(candidate));
  }, []);

  // ---- Upload page handlers ----
  const handleBrowseClick = () => fileInputRef.current?.click();

  const handleFileInputChange = (e) => {
    const candidate = e.target.files?.[0];
    validateAndSetFile(candidate);
    e.target.value = ""; // allow re-selecting the same file
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const candidate = e.dataTransfer.files?.[0];
    validateAndSetFile(candidate);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setError("");
  };

  // ---- Submit for analysis ----
  const handleAnalyze = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setError("");

    try {
      const detection = await runDetection(file, selectedBlockId);
      setResult(detection);
      setStage("result");
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ---- Result page handlers ----
  const handleScanAnother = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    setStage("upload");
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const report = [
      "TEE — Disease Detection Report",
      `File: ${file?.name ?? "n/a"}`,
      `Status: ${result.isHealthy ? "Healthy" : "Infected"}`,
      `Diagnosis: ${result.diseaseName}`,
      `Confidence: ${result.confidence}%`,
      `Severity: ${result.severity}`,
      "",
      "Recommended actions:",
      ...result.recommendations.map((r) => `- ${r}`),
    ].join("\n");

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "detection-report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (stage === "result") {
    return (
      <DetectionResultPage
        preview={preview}
        fileName={file?.name}
        result={result}
        onScanAnother={handleScanAnother}
        onDownloadReport={handleDownloadReport}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <ImageUploadPage
      preview={preview}
      fileName={file?.name}
      fileSize={file ? formatBytes(file.size) : ""}
      isDragOver={isDragOver}
      error={error}
      fileInputRef={fileInputRef}
      isAnalyzing={isAnalyzing}
      blocks={blocks}
      selectedBlockId={selectedBlockId}
      onBlockChange={setSelectedBlockId}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onBrowseClick={handleBrowseClick}
      onFileInputChange={handleFileInputChange}
      onRemove={handleRemove}
      onAnalyze={handleAnalyze}
      onNavigate={onNavigate}
    />
  );
}

/**
 * runDetection
 * Sends the image and optional plantation block_id to the authenticated FastAPI
 * detection endpoint and returns the parsed prediction result.
 */
async function runDetection(file, blockId) {
  const formData = new FormData();
  formData.append("image", file);
  if (blockId) {
    formData.append("block_id", String(blockId));
  }

  const res = await authFetch(DETECTION_API_URL, {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Your login session expired or is missing. Please log in again.");
    }
    throw new Error(data.detail || "Disease analysis request failed.");
  }

  return {
    detectionId: data.detection_id,
    isHealthy: data.is_healthy,
    diseaseName: data.disease_name,
    confidence: Math.round((Number(data.confidence) || 0) * 100),
    severity: data.severity,
    description: data.description,
    recommendations: data.recommendations ?? [],
  };
}
