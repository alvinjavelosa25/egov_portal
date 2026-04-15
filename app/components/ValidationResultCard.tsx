"use client";

import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { useState } from "react";
import { ValidationResult } from "../types/validation";

interface ValidationResultProps {
  result: ValidationResult;
  onReset: () => void;
}

function ConfidenceBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 80
      ? "bg-green-100 text-green-700"
      : pct >= 60
      ? "bg-yellow-100 text-yellow-700"
      : "bg-red-100 text-red-700";
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}>
      {pct}%
    </span>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const barColor =
    pct >= 80 ? "bg-green-500" : pct >= 60 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
      <div
        className={`h-full ${barColor} rounded-full transition-all duration-700`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function ValidationResultCard({
  result,
  onReset,
}: ValidationResultProps) {
  const [showDetails, setShowDetails] = useState(false);

  const statusConfig = {
    valid: {
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      badgeBg: "bg-green-100 text-green-700",
      label: "Document Valid",
    },
    invalid: {
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      badgeBg: "bg-red-100 text-red-700",
      label: "Document Invalid",
    },
    unverifiable: {
      icon: AlertTriangle,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      badgeBg: "bg-yellow-100 text-yellow-700",
      label: "Cannot Verify",
    },
  };

  const config = statusConfig[result.status];
  const StatusIcon = config.icon;
  const overallPct = Math.round(result.confidence * 100);

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* Status Banner */}
      <div
        className={`rounded-2xl border-2 ${config.borderColor} ${config.bgColor} p-6`}
      >
        <div className="flex items-start gap-4">
          <StatusIcon className={`w-10 h-10 ${config.color} shrink-0`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className={`text-xl font-bold ${config.color}`}>
                {config.label}
              </h3>
              <span
                className={`text-sm font-semibold px-3 py-1 rounded-full ${config.badgeBg}`}
              >
                {overallPct}% confidence
              </span>
            </div>
            <p className="text-slate-600 mt-1 text-sm">{result.message}</p>
            <p className="text-slate-500 text-xs mt-1">
              Document:{" "}
              <span className="font-medium text-slate-700">
                {result.documentType}
              </span>
            </p>
          </div>
        </div>

        {/* Confidence bar */}
        <div className="mt-4">
          <ConfidenceBar value={result.confidence} />
        </div>
      </div>

      {/* Extracted Fields */}
      {result.extractedFields && result.extractedFields.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-500" />
            <h4 className="font-semibold text-slate-800 text-sm">
              Extracted Information
            </h4>
          </div>
          <div className="divide-y divide-slate-100">
            {result.extractedFields.map((field, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                    {field.label}
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {field.value || "—"}
                  </p>
                </div>
                <ConfidenceBadge value={field.confidence} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Validation Checks */}
      {result.validationChecks && result.validationChecks.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="w-full px-5 py-4 border-b border-slate-100 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-slate-500" />
              <span className="font-semibold text-slate-800 text-sm">
                Validation Checks
              </span>
              <span className="text-xs text-slate-400">
                (
                {result.validationChecks.filter((c) => c.passed).length}/
                {result.validationChecks.length} passed)
              </span>
            </div>
            {showDetails ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showDetails && (
            <div className="divide-y divide-slate-100">
              {result.validationChecks.map((check, idx) => (
                <div key={idx} className="flex items-start gap-3 px-5 py-3">
                  {check.passed ? (
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {check.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {check.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reference Info */}
      {(result.referenceId || result.processedAt) && (
        <div className="bg-slate-100 rounded-xl px-4 py-3 flex flex-wrap gap-x-6 gap-y-1">
          {result.referenceId && (
            <p className="text-xs text-slate-500">
              Reference ID:{" "}
              <span className="font-mono font-medium text-slate-700">
                {result.referenceId}
              </span>
            </p>
          )}
          {result.processedAt && (
            <p className="text-xs text-slate-500">
              Processed:{" "}
              <span className="font-medium text-slate-700">
                {new Date(result.processedAt).toLocaleString()}
              </span>
            </p>
          )}
        </div>
      )}

      {/* Reset Button */}
      <button
        onClick={onReset}
        className="w-full flex items-center justify-center gap-2 py-3 px-5 border-2 border-slate-200 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 hover:border-slate-300 transition-all text-sm"
      >
        <RotateCcw className="w-4 h-4" />
        Validate Another Document
      </button>
    </div>
  );
}
