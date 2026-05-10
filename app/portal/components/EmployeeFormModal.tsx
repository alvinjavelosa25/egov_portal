"use client";

import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";
import type { Employee } from "@/app/lib/types";
import type { DocumentType } from "@/app/types/validation";

const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: "national_id", label: "National ID (PhilSys)" },
  { value: "passport", label: "Passport" },
  { value: "drivers_license", label: "Driver's License" },
  { value: "sss_id", label: "SSS ID" },
  { value: "gsis_id", label: "GSIS ID" },
  { value: "philhealth_id", label: "PhilHealth ID" },
  { value: "pag_ibig_id", label: "Pag-IBIG ID" },
  { value: "birth_certificate", label: "Birth Certificate" },
  { value: "marriage_certificate", label: "Marriage Certificate" },
  { value: "business_permit", label: "Business Permit" },
];

const DEPARTMENTS = [
  "Engineering", "Finance", "HR", "IT", "Legal", "Marketing",
  "Operations", "Sales", "Security", "Customer Service", "Compliance",
  "Design", "Other",
];

interface Props {
  mode: "add" | "edit";
  employee?: Employee;
  apiKey: string;
  onClose: () => void;
  onSuccess: (employee: Employee) => void;
}

export default function EmployeeFormModal({ mode, employee, apiKey, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    department: "",
    position: "",
    hireDate: "",
    requiredDocuments: ["national_id"] as DocumentType[],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (employee) {
      setForm({
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        department: employee.department,
        position: employee.position,
        hireDate: employee.hireDate,
        requiredDocuments: employee.requiredDocuments,
      });
    }
  }, [employee]);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleDoc(dt: DocumentType) {
    setForm((f) => ({
      ...f,
      requiredDocuments: f.requiredDocuments.includes(dt)
        ? f.requiredDocuments.filter((d) => d !== dt)
        : [...f.requiredDocuments, dt],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.firstName || !form.lastName || !form.email || !form.department || !form.position || !form.hireDate) {
      setError("All fields are required.");
      return;
    }
    if (form.requiredDocuments.length === 0) {
      setError("Select at least one required document.");
      return;
    }

    setSubmitting(true);
    try {
      const url = mode === "add" ? "/api/v1/employees" : `/api/v1/employees/${employee!.id}`;
      const method = mode === "add" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Request failed.");
        return;
      }
      onSuccess(mode === "add" ? data : { ...employee, ...form });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">
            {mode === "add" ? "Add New Employee" : "Edit Employee"}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">First Name</label>
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Last Name</label>
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) => update("lastName", e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Department</label>
              <select
                value={form.department}
                onChange={(e) => update("department", e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Position / Title</label>
              <input
                type="text"
                required
                value={form.position}
                onChange={(e) => update("position", e.target.value)}
                placeholder="e.g. Senior Developer"
                className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Hire Date</label>
              <input
                type="date"
                required
                value={form.hireDate}
                onChange={(e) => update("hireDate", e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Required Documents */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Required Documents
              <span className="text-slate-400 font-normal ml-1">(select all that apply)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DOCUMENT_TYPES.map((dt) => {
                const checked = form.requiredDocuments.includes(dt.value);
                return (
                  <button
                    key={dt.value}
                    type="button"
                    onClick={() => toggleDoc(dt.value)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      checked
                        ? "bg-blue-700 text-white border-blue-700"
                        : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    {dt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-xl text-sm transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
            >
              {submitting ? "Saving..." : mode === "add" ? "Add Employee" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
