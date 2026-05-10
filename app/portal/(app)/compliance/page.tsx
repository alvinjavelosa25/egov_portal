"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, XCircle, Clock, AlertTriangle, ChevronRight } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import StatsCard from "../../components/StatsCard";
import EmptyState from "../../components/EmptyState";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { Employee, EmployeeValidation } from "@/app/lib/types";
import type { DocumentType } from "@/app/types/validation";
import { ShieldCheck } from "lucide-react";

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

type DocStatus = "valid" | "invalid" | "unverifiable" | "missing";

interface EmployeeCompliance {
  employee: Employee;
  documents: { docType: DocumentType; status: DocStatus; confidence?: number }[];
  overallStatus: "compliant" | "partial" | "non_compliant" | "not_started";
}

function getDocStatus(
  docType: DocumentType,
  validations: EmployeeValidation[]
): { status: DocStatus; confidence?: number } {
  const relevant = validations
    .filter((v) => v.documentType === docType)
    .sort((a, b) => new Date(b.processedAt).getTime() - new Date(a.processedAt).getTime());

  if (relevant.length === 0) return { status: "missing" };
  const latest = relevant[0];
  return { status: latest.status as DocStatus, confidence: latest.confidence };
}

function getOverallStatus(docs: { status: DocStatus }[]): EmployeeCompliance["overallStatus"] {
  if (docs.every((d) => d.status === "missing")) return "not_started";
  if (docs.every((d) => d.status === "valid")) return "compliant";
  if (docs.some((d) => d.status === "invalid")) return "non_compliant";
  return "partial";
}

const OVERALL_STYLES: Record<string, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  compliant: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-50", label: "Compliant" },
  partial: { icon: AlertTriangle, color: "text-yellow-600", bg: "bg-yellow-50", label: "Partial" },
  non_compliant: { icon: XCircle, color: "text-red-600", bg: "bg-red-50", label: "Non-Compliant" },
  not_started: { icon: Clock, color: "text-slate-400", bg: "bg-slate-100", label: "Not Started" },
};

const DOC_STATUS_STYLES: Record<DocStatus, string> = {
  valid: "bg-green-100 text-green-700",
  invalid: "bg-red-100 text-red-700",
  unverifiable: "bg-yellow-100 text-yellow-700",
  missing: "bg-slate-100 text-slate-500",
};

const DOC_STATUS_LABELS: Record<DocStatus, string> = {
  valid: "Valid",
  invalid: "Invalid",
  unverifiable: "Unverifiable",
  missing: "Missing",
};

const FILTER_OPTIONS = [
  { value: "", label: "All Employees" },
  { value: "compliant", label: "Compliant" },
  { value: "partial", label: "Partial" },
  { value: "non_compliant", label: "Non-Compliant" },
  { value: "not_started", label: "Not Started" },
];

export default function CompliancePage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [compliance, setCompliance] = useState<EmployeeCompliance[]>([]);
  const [fetching, setFetching] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  useEffect(() => {
    if (!session) return;
    const key = getApiKey(session.orgId);
    Promise.all([
      fetch("/api/v1/employees?limit=100", { headers: { "X-API-Key": key } }).then((r) => r.json()),
      fetch("/api/v1/validations?limit=100", { headers: { "X-API-Key": key } }).then((r) => r.json()),
    ])
      .then(([empData, valData]) => {
        const employees: Employee[] = empData.data ?? [];
        const validations: EmployeeValidation[] = valData.data ?? [];

        const rows: EmployeeCompliance[] = employees.map((emp) => {
          const empValidations = validations.filter((v) => v.employeeId === emp.id);
          const documents = emp.requiredDocuments.map((dt) => ({
            docType: dt,
            ...getDocStatus(dt, empValidations),
          }));
          return {
            employee: emp,
            documents,
            overallStatus: getOverallStatus(documents),
          };
        });

        setCompliance(rows);
      })
      .finally(() => setFetching(false));
  }, [session]);

  const filtered = filter ? compliance.filter((r) => r.overallStatus === filter) : compliance;

  const compliantCount = compliance.filter((r) => r.overallStatus === "compliant").length;
  const partialCount = compliance.filter((r) => r.overallStatus === "partial").length;
  const nonCompliantCount = compliance.filter((r) => r.overallStatus === "non_compliant").length;
  const notStartedCount = compliance.filter((r) => r.overallStatus === "not_started").length;
  const complianceRate = compliance.length > 0 ? Math.round((compliantCount / compliance.length) * 100) : 0;

  return (
    <div>
      <PortalHeader
        title="Compliance Report"
        subtitle="Document validation status across all employees"
      />
      <div className="p-8 space-y-8">
        {fetching ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                label="Fully Compliant"
                value={`${compliantCount} (${complianceRate}%)`}
                icon={CheckCircle}
                iconColor="text-green-600"
                iconBg="bg-green-50"
              />
              <StatsCard
                label="Partial Compliance"
                value={partialCount}
                icon={AlertTriangle}
                iconColor="text-yellow-600"
                iconBg="bg-yellow-50"
              />
              <StatsCard
                label="Non-Compliant"
                value={nonCompliantCount}
                icon={XCircle}
                iconColor="text-red-600"
                iconBg="bg-red-50"
              />
              <StatsCard
                label="Not Started"
                value={notStartedCount}
                icon={Clock}
                iconColor="text-slate-500"
                iconBg="bg-slate-100"
              />
            </div>

            {/* Compliance Rate Banner */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-slate-800">Overall Compliance Rate</p>
                  <p className="text-slate-500 text-sm">{compliantCount} of {compliance.length} employees fully compliant</p>
                </div>
                <p className={`text-3xl font-bold ${complianceRate >= 80 ? "text-green-600" : complianceRate >= 50 ? "text-yellow-600" : "text-red-600"}`}>
                  {complianceRate}%
                </p>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${complianceRate >= 80 ? "bg-green-500" : complianceRate >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                  style={{ width: `${complianceRate}%` }}
                />
              </div>
            </div>

            {/* Employee Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
                <h2 className="font-semibold text-slate-800">Employee Compliance</h2>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {FILTER_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              {filtered.length === 0 ? (
                <EmptyState icon={ShieldCheck} title="No employees to show" description="Try changing the filter." />
              ) : (
                <div className="divide-y divide-slate-100">
                  {filtered.map(({ employee: emp, documents, overallStatus }) => {
                    const { icon: StatusIcon, color, bg, label } = OVERALL_STYLES[overallStatus];
                    return (
                      <div key={emp.id} className="px-6 py-4">
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-700 text-xs font-bold">
                              {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                            </span>
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 flex-wrap">
                              <p className="text-sm font-semibold text-slate-800">
                                {emp.firstName} {emp.lastName}
                              </p>
                              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${color}`}>
                                <StatusIcon size={11} />
                                {label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{emp.department} · {emp.position}</p>

                            {/* Document pills */}
                            <div className="flex flex-wrap gap-2 mt-2.5">
                              {documents.map((doc) => (
                                <span
                                  key={doc.docType}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${DOC_STATUS_STYLES[doc.status]}`}
                                >
                                  {doc.status === "valid"
                                    ? <CheckCircle size={11} />
                                    : doc.status === "invalid"
                                    ? <XCircle size={11} />
                                    : doc.status === "unverifiable"
                                    ? <AlertTriangle size={11} />
                                    : <Clock size={11} />}
                                  <span className="capitalize">{doc.docType.replace(/_/g, " ")}</span>
                                  {doc.status !== "missing" && doc.confidence !== undefined && (
                                    <span className="opacity-70">· {Math.round(doc.confidence * 100)}%</span>
                                  )}
                                  <span className="opacity-60">({DOC_STATUS_LABELS[doc.status]})</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Link */}
                          <Link
                            href={`/portal/employees/${emp.id}`}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
                          >
                            <ChevronRight size={16} />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
