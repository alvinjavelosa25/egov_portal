"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Building, Briefcase, Calendar, ShieldCheck, Pencil, UserX } from "lucide-react";
import PortalHeader from "../../../components/PortalHeader";
import StatusBadge from "../../../components/StatusBadge";
import EmptyState from "../../../components/EmptyState";
import ValidateDocumentModal from "../../../components/ValidateDocumentModal";
import ValidationDetailModal from "../../../components/ValidationDetailModal";
import EmployeeFormModal from "../../../components/EmployeeFormModal";
import { usePortalSession } from "../../../hooks/usePortalSession";
import type { Employee, EmployeeValidation } from "@/app/lib/types";
import { ClipboardList } from "lucide-react";

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

export default function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [validations, setValidations] = useState<EmployeeValidation[]>([]);
  const [fetching, setFetching] = useState(true);
  const [empId, setEmpId] = useState<string>("");
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedValidation, setSelectedValidation] = useState<EmployeeValidation | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    params.then((p) => setEmpId(p.id));
  }, [params]);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  function fetchData() {
    if (!session || !empId) return;
    const key = getApiKey(session.orgId);
    setFetching(true);
    fetch(`/api/v1/employees/${empId}`, { headers: { "X-API-Key": key } })
      .then((r) => r.json())
      .then((d) => {
        setEmployee(d.employee ?? null);
        setValidations(d.validations ?? []);
      })
      .catch(() => router.push("/portal/employees"))
      .finally(() => setFetching(false));
  }

  useEffect(() => { fetchData(); }, [session, empId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDeactivate() {
    if (!session || !employee || !confirm(`Deactivate ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) return;
    setDeactivating(true);
    const res = await fetch(`/api/v1/employees/${employee.id}`, {
      method: "DELETE",
      headers: { "X-API-Key": getApiKey(session.orgId) },
    });
    setDeactivating(false);
    if (res.ok) router.push("/portal/employees");
  }

  if (isLoading || fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div>
      <PortalHeader title="Employee Profile" subtitle={`${employee.firstName} ${employee.lastName}`} />
      <div className="p-8 space-y-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft size={15} /> Back to Employees
        </button>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center flex-shrink-0">
              <span className="text-blue-700 text-xl font-bold">
                {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">{employee.firstName} {employee.lastName}</h2>
                  <p className="text-slate-500 text-sm">{employee.position}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={employee.validationStatus} />
                  {!employee.isActive && (
                    <span className="px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full text-xs font-medium">
                      Deactivated
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail size={14} className="text-slate-400" />
                  <span className="truncate">{employee.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Building size={14} className="text-slate-400" />
                  {employee.department}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Briefcase size={14} className="text-slate-400" />
                  <span className="font-mono text-xs">{employee.employeeNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar size={14} className="text-slate-400" />
                  {new Date(employee.hireDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {employee.isActive && (
            <div className="flex gap-3 mt-5 pt-5 border-t border-slate-100 flex-wrap">
              <button
                onClick={() => setShowValidateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium transition-colors"
              >
                <ShieldCheck size={15} /> Validate Document
              </button>
              <button
                onClick={() => setShowEditModal(true)}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium transition-colors"
              >
                <Pencil size={14} /> Edit
              </button>
              <button
                onClick={handleDeactivate}
                disabled={deactivating}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-sm font-medium transition-colors ml-auto"
              >
                <UserX size={14} /> {deactivating ? "Deactivating..." : "Deactivate"}
              </button>
            </div>
          )}
        </div>

        {/* Required Documents */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-semibold text-slate-800 mb-3">Required Documents</h3>
          <div className="flex flex-wrap gap-2">
            {employee.requiredDocuments.map((doc) => (
              <span
                key={doc}
                className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium capitalize"
              >
                {doc.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>

        {/* Validation History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Validation History</h3>
            <span className="text-xs text-slate-500">{validations.length} records · click a row for details</span>
          </div>
          {validations.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No validations yet"
              description="Use the Validate Document button to start a validation."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {validations.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedValidation(v)}
                  className="w-full px-6 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="text-sm font-medium text-slate-800 capitalize">
                      {v.documentType.replace(/_/g, " ")}
                    </p>
                    <StatusBadge status={v.status} />
                    <span className="text-xs text-slate-500">
                      {Math.round(v.confidence * 100)}% confidence
                    </span>
                    <span className="text-xs text-slate-400 ml-auto">
                      {new Date(v.processedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{v.message}</p>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">Ref: {v.referenceId}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showValidateModal && session && (
        <ValidateDocumentModal
          employeeId={employee.id}
          employeeName={`${employee.firstName} ${employee.lastName}`}
          apiKey={getApiKey(session.orgId)}
          onClose={() => setShowValidateModal(false)}
          onSuccess={() => { setShowValidateModal(false); fetchData(); }}
        />
      )}

      {showEditModal && session && (
        <EmployeeFormModal
          mode="edit"
          employee={employee}
          apiKey={getApiKey(session.orgId)}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updated) => {
            setEmployee(updated);
            setShowEditModal(false);
          }}
        />
      )}

      {selectedValidation && (
        <ValidationDetailModal
          validation={selectedValidation}
          employeeName={`${employee.firstName} ${employee.lastName}`}
          onClose={() => setSelectedValidation(null)}
        />
      )}
    </div>
  );
}
