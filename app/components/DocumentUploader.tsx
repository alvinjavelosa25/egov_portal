"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileImage,
  FileText,
  X,
  Eye,
  EyeOff,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { DocumentType } from "../types/validation";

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

interface DocumentUploaderProps {
  onSubmit: (file: File, documentType: DocumentType, apiKey: string) => void;
  isLoading: boolean;
}

export default function DocumentUploader({
  onSubmit,
  isLoading,
}: DocumentUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<DocumentType>("national_id");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [errors, setErrors] = useState<{ file?: string; apiKey?: string }>({});

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setSelectedFile(file);
    setErrors((prev) => ({ ...prev, file: undefined }));

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "application/pdf": [".pdf"],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    onDropRejected: (rejections) => {
      const err = rejections[0]?.errors[0];
      if (err?.code === "file-too-large") {
        setErrors((prev) => ({
          ...prev,
          file: "File exceeds 10 MB limit.",
        }));
      } else if (err?.code === "file-invalid-type") {
        setErrors((prev) => ({
          ...prev,
          file: "Invalid file type. Use JPEG, PNG, WebP, or PDF.",
        }));
      }
    },
  });

  const removeFile = () => {
    setSelectedFile(null);
    setPreview(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { file?: string; apiKey?: string } = {};

    if (!selectedFile) {
      newErrors.file = "Please upload a document to validate.";
    }
    if (!apiKey.trim()) {
      newErrors.apiKey = "API key is required.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit(selectedFile!, documentType, apiKey.trim());
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Document Type Selection */}
      <div>
        <label
          htmlFor="documentType"
          className="block text-sm font-semibold text-slate-700 mb-2"
        >
          Document Type
        </label>
        <div className="relative">
          <select
            id="documentType"
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value as DocumentType)}
            className="w-full appearance-none bg-white border border-slate-300 rounded-xl px-4 py-3 pr-10 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
          >
            {DOCUMENT_TYPES.map((doc) => (
              <option key={doc.value} value={doc.value}>
                {doc.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* File Upload Area */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Document File
        </label>

        {!selectedFile ? (
          <div
            {...getRootProps()}
            className={`
              relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
              ${
                isDragActive
                  ? "border-blue-500 bg-blue-50 animate-pulse-border"
                  : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50"
              }
              ${errors.file ? "border-red-400 bg-red-50" : ""}
            `}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-3">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center ${
                  isDragActive ? "bg-blue-100" : "bg-slate-200"
                }`}
              >
                <Upload
                  className={`w-7 h-7 ${
                    isDragActive ? "text-blue-600" : "text-slate-500"
                  }`}
                />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-700">
                  {isDragActive
                    ? "Drop your file here"
                    : "Drag & drop your document"}
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  or{" "}
                  <span className="text-blue-600 font-medium underline">
                    browse to upload
                  </span>
                </p>
              </div>
              <p className="text-xs text-slate-400">
                JPEG, PNG, WebP, PDF · Max 10 MB
              </p>
            </div>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
            {preview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Document preview"
                  className="w-full max-h-56 object-contain bg-slate-100"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-28 bg-slate-100">
                <FileText className="w-12 h-12 text-slate-400" />
              </div>
            )}
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                {selectedFile.type.startsWith("image/") ? (
                  <FileImage className="w-5 h-5 text-blue-500 shrink-0" />
                ) : (
                  <FileText className="w-5 h-5 text-red-500 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate max-w-[220px]">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {errors.file && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-red-600">
            <AlertCircle className="w-4 h-4" />
            {errors.file}
          </p>
        )}
      </div>

      {/* API Key Input */}
      <div>
        <label
          htmlFor="apiKey"
          className="block text-sm font-semibold text-slate-700 mb-2"
        >
          eGov AI API Key
        </label>
        <div className="relative">
          <input
            id="apiKey"
            type={showApiKey ? "text" : "password"}
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setErrors((prev) => ({ ...prev, apiKey: undefined }));
            }}
            placeholder="Enter your eGov AI API key"
            className={`w-full bg-white border rounded-xl px-4 py-3 pr-11 text-slate-800 placeholder-slate-400 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.apiKey ? "border-red-400" : "border-slate-300"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowApiKey(!showApiKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            aria-label={showApiKey ? "Hide API key" : "Show API key"}
          >
            {showApiKey ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.apiKey ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-red-600">
            <AlertCircle className="w-4 h-4" />
            {errors.apiKey}
          </p>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            Get your API key from{" "}
            <a
              href="https://egov-ai.e.gov.ph/developers/egov-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              eGov AI Developer Portal
            </a>
            . Your key is never stored.
          </p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-md hover:shadow-lg active:scale-[0.98]"
      >
        {isLoading ? (
          <>
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Validating document...
          </>
        ) : (
          <>
            <Upload className="w-5 h-5" />
            Validate Document
          </>
        )}
      </button>
    </form>
  );
}
