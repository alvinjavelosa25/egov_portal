"use client";

import { X, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import type { EmployeeValidation } from "@/app/lib/types";
import StatusBadge from "./StatusBadge";

interface Props {
  validation: EmployeeValidation;
  employeeName?: string;
  onClose: () => void;
}

export default function ValidationDetailModal({ validation: v, employeeName, onClose }: Props) {
  const passedCount = v.validationChecks.filter((c) => c.passed).length;
  const StatusIcon = v.status === "valid" ? CheckCircle : v.status === "invalid" ? XCircle : AlertTriangle;
  const statusBg = v.status === "valid" ? "bg-green-50 border-green-200" : v.status === "invalid" ? "bg-red-50 border-red-200" : "bg-yellow-50 border-yellow-200";
  const statusIconColor = v.status === "valid" ? "text-green-500" : v.status === "invalid" ? "text-red-500" : "text-yellow-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-slate-800">Validation Detail</h2>
            {employeeName && <p className="text-sm text-slate-500 mt-0.5">{employeeName}</p>}
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Status banner */}
          <div className={`border rounded-2xl p-5 flex items-start gap-4 ${statusBg}`}>
            <StatusIcon size={32} className={`${statusIconColor} flex-shrink-0 mt-0.5`} />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={v.status} />
                <span className="text-sm font-semibold text-slate-700 capitalize">
                  {v.documentType.replace(/_/g, " ")}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1.5">{v.message}</p>

              {/* Confidence bar */}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Confidence</span>
                  <span className="font-semibold text-slate-700">{Math.round(v.confidence * 100)}%</span>
                </div>
                <div className="h-2 bg-white/60 rounded-full overflow-hidden border border-white/40">
                  <div
                    className={`h-full rounded-full transition-all ${v.confidence > 0.8 ? "bg-green-500" : v.confidence > 0.5 ? "bg-yellow-500" : "bg-red-500"}`}
                    style={{ width: `${Math.round(v.confidence * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Extracted Fields */}
          {v.extractedFields.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Extracted Information</p>
              <div className="bg-slate-50 rounded-xl divide-y divide-slate-100">
                {v.extractedFields.map((f) => (
                  <div key={f.label} className="flex items-center justify-between px-4 py-2.5">
                    <div>
                      <p className="text-xs text-slate-500">{f.label}</p>
                      <p className="text-sm font-medium text-slate-800">{f.value}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${f.confidence > 0.9 ? "bg-green-100 text-green-700" : f.confidence > 0.7 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                      {Math.round(f.confidence * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Validation Checks */}
          {v.validationChecks.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-slate-700">Validation Checks</p>
                <span className="text-xs text-slate-500">{passedCount}/{v.validationChecks.length} passed</span>
              </div>
              <div className="space-y-2">
                {v.validationChecks.map((check) => (
                  <div key={check.name} className={`flex items-start gap-3 px-4 py-3 rounded-xl ${check.passed ? "bg-green-50 border border-green-100" : "bg-red-50 border border-red-100"}`}>
                    {check.passed
                      ? <CheckCircle size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
                      : <XCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />}
                    <div>
                      <p className={`text-xs font-semibold ${check.passed ? "text-green-800" : "text-red-800"}`}>{check.name}</p>
                      <p className={`text-xs mt-0.5 ${check.passed ? "text-green-700" : "text-red-700"}`}>{check.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reference Info */}
          <div className="bg-slate-50 rounded-xl px-4 py-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Reference ID</span>
              <span className="font-mono text-slate-700">{v.referenceId}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Processed At</span>
              <span className="text-slate-700">{new Date(v.processedAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">API Key</span>
              <span className="font-mono text-slate-700">{v.apiKeyId}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-xl text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
