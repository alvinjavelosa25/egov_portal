"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Users, CheckCircle, Clock, XCircle, ArrowRight, Plus } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import StatsCard from "../../components/StatsCard";
import StatusBadge from "../../components/StatusBadge";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { Employee, EmployeeValidation } from "@/app/lib/types";

export default function DashboardPage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [validations, setValidations] = useState<EmployeeValidation[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  useEffect(() => {
    if (!session) return;
    const key = getKeyFromSession();
    Promise.all([
      fetch("/api/v1/employees?limit=100", { headers: { "X-API-Key": key } }).then((r) => r.json()),
      fetch("/api/v1/validations?limit=5", { headers: { "X-API-Key": key } }).then((r) => r.json()),
    ])
      .then(([empData, valData]) => {
        setEmployees(empData.data ?? []);
        setValidations(valData.data ?? []);
      })
      .finally(() => setFetching(false));
  }, [session]);

  function getKeyFromSession(): string {
    // In a real app this would use the session token to get a user API key.
    // For mock, we derive the key from the org.
    if (session?.orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
    if (session?.orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
    return "";
  }

  const total = employees.length;
  const complete = employees.filter((e) => e.validationStatus === "complete").length;
  const pending = employees.filter((e) => e.validationStatus === "pending").length;
  const failed = employees.filter((e) => e.validationStatus === "failed").length;

  function employeeName(empId: string) {
    const e = employees.find((x) => x.id === empId);
    return e ? `${e.firstName} ${e.lastName}` : empId;
  }

  if (isLoading || fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PortalHeader
        title="Dashboard"
        subtitle={`Welcome back, ${session?.orgName}`}
      />
      <div className="p-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Employees" value={total} icon={Users} iconColor="text-blue-600" iconBg="bg-blue-50" />
          <StatsCard label="Fully Verified" value={complete} icon={CheckCircle} iconColor="text-green-600" iconBg="bg-green-50" />
          <StatsCard label="Pending Review" value={pending} icon={Clock} iconColor="text-yellow-600" iconBg="bg-yellow-50" />
          <StatsCard label="Verification Failed" value={failed} icon={XCircle} iconColor="text-red-600" iconBg="bg-red-50" />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/portal/employees"
            className="bg-blue-700 hover:bg-blue-800 text-white rounded-2xl p-5 flex items-center justify-between transition-colors"
          >
            <div>
              <p className="font-semibold">Manage Employees</p>
              <p className="text-blue-200 text-sm mt-0.5">View and validate employee documents</p>
            </div>
            <ArrowRight size={20} className="flex-shrink-0" />
          </Link>
          <Link
            href="/portal/api-keys"
            className="bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl p-5 flex items-center justify-between transition-colors shadow-sm"
          >
            <div>
              <p className="font-semibold text-slate-800">API Keys</p>
              <p className="text-slate-500 text-sm mt-0.5">Manage integration credentials</p>
            </div>
            <Plus size={20} className="text-slate-400 flex-shrink-0" />
          </Link>
        </div>

        {/* Recent Validations */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Recent Validations</h2>
            <Link href="/portal/validations" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {validations.length === 0 ? (
            <p className="text-slate-500 text-sm px-6 py-8 text-center">No validations yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {validations.map((v) => (
                <div key={v.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{employeeName(v.employeeId)}</p>
                    <p className="text-xs text-slate-500 capitalize mt-0.5">
                      {v.documentType.replace(/_/g, " ")}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-medium text-slate-700">{Math.round(v.confidence * 100)}%</p>
                    <p className="text-xs text-slate-400">confidence</p>
                  </div>
                  <p className="text-xs text-slate-400 hidden md:block">
                    {new Date(v.processedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Employee status overview */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Employee Status Overview</h2>
            <Link href="/portal/employees" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {employees.slice(0, 5).map((emp) => (
              <div key={emp.id} className="px-6 py-4 flex items-center gap-4">
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-700 text-sm font-bold">
                    {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{emp.firstName} {emp.lastName}</p>
                  <p className="text-xs text-slate-500">{emp.department} · {emp.position}</p>
                </div>
                <StatusBadge status={emp.validationStatus} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
