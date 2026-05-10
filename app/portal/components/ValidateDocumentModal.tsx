"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { X, Upload, FileText, CheckCircle, XCircle, AlertTriangle, Loader } from "lucide-react";
import type { DocumentType } from "@/app/types/validation";
import type { EmployeeValidation } from "@/app/lib/types";
import StatusBadge from "./StatusBadge";

const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: "national_id", label: "Philippine National ID (PhilSys)" },
  { value: "passport", label: "Philippine Passport" },
  { value: "drivers_license", label: "Driver's License (LTO)" },
  { value: "sss_id", label: "SSS ID" },
  { value: "gsis_id", label: "GSIS ID" },
  { value: "philhealth_id", label: "PhilHealth ID" },
  { value: "pag_ibig_id", label: "Pag-IBIG ID" },
  { value: "birth_certificate", label: "Birth Certificate (PSA)" },
  { value: "marriage_certificate", label: "Marriage Certificate (PSA)" },
  { value: "business_permit", label: "Business Permit" },
  { value: "other", label: "Other Government Document" },
];

interface Props {
  employeeId: string;
  employeeName: string;
  apiKey: string;
  onClose: () => void;
  onSuccess: (validation: EmployeeValidation) => void;
}

type State = "idle" | "uploading" | "success" | "error";

export default function ValidateDocumentModal({ employeeId, employeeName, apiKey, onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<DocumentType>("national_id");
  const [state, setState] = useState<State>("idle");
  const [result, setResult] = useState<EmployeeValidation | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [], "application/pdf": [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  async function handleSubmit() {
    if (!file) return;
    setState("uploading");
    setErrorMsg("");

    const formData = new FormData();
    formData.append("employeeId", employeeId);
    formData.append("documentType", docType);
    formData.append("file", file);

    try {
      const res = await fetch("/api/v1/validate", {
        method: "POST",
        headers: { "X-API-Key": apiKey },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Validation failed.");
        setState("error");
        return;
      }
      setResult(data as EmployeeValidation);
      setState("success");
      onSuccess(data as EmployeeValidation);
    } catch {
      setErrorMsg("Network error. Please try again.");
      setState("error");
    }
  }

  const StatusIcon = result?.status === "valid" ? CheckCircle : result?.status === "invalid" ? XCircle : AlertTriangle;
  const statusColor = result?.status === "valid" ? "text-green-500" : result?.status === "invalid" ? "text-red-500" : "text-yellow-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-slate-800">Validate Document</h2>
            <p className="text-sm text-slate-500 mt-0.5">{employeeName}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {state === "success" && result ? (
            /* Result View */
            <div className="space-y-4">
              <div className={`flex flex-col items-center text-center py-6 ${result.status === "valid" ? "bg-green-50" : result.status === "invalid" ? "bg-red-50" : "bg-yellow-50"} rounded-2xl`}>
                <StatusIcon size={40} className={statusColor} />
                <p className={`text-lg font-bold mt-3 ${statusColor}`}>
                  {result.status === "valid" ? "Document Valid" : result.status === "invalid" ? "Document Invalid" : "Unverifiable"}
                </p>
                <p className="text-slate-600 text-sm mt-1">{result.message}</p>
                <div className="flex items-center gap-3 mt-3">
                  <StatusBadge status={result.status} />
                  <span className="text-sm font-semibold text-slate-700">{Math.round(result.confidence * 100)}% confidence</span>
                </div>
              </div>

              {result.extractedFields.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-2">Extracted Information</p>
                  <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-2 gap-3">
                    {result.extractedFields.map((f) => (
                      <div key={f.label}>
                        <p className="text-xs text-slate-500">{f.label}</p>
                        <p className="text-sm font-medium text-slate-800">{f.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-slate-400 font-mono text-center">
                Ref: {result.referenceId} · {new Date(result.processedAt).toLocaleString()}
              </div>

              <button
                onClick={onClose}
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            /* Upload Form */
            <>
              {/* Document Type */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {DOCUMENT_TYPES.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Document File</label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-6 cursor-pointer text-center transition-colors ${
                    isDragActive ? "border-blue-500 bg-blue-50" : file ? "border-green-400 bg-green-50" : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/30"
                  }`}
                >
                  <input {...getInputProps()} />
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText size={20} className="text-green-600" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-700">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                        className="ml-2 text-slate-400 hover:text-red-500"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload size={24} className="text-slate-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-600 font-medium">
                        {isDragActive ? "Drop the file here" : "Drag & drop or click to upload"}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">JPEG, PNG, WebP, PDF · Max 10 MB</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Error */}
              {state === "error" && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                  {errorMsg}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-xl text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!file || state === "uploading"}
                  className="flex-1 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                >
                  {state === "uploading" ? (
                    <><Loader size={15} className="animate-spin" /> Validating...</>
                  ) : (
                    "Validate Document"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
