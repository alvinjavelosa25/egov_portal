"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Filter, ChevronRight, Plus, ShieldCheck } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import EmployeeFormModal from "../../components/EmployeeFormModal";
import ValidateDocumentModal from "../../components/ValidateDocumentModal";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { Employee, EmployeeValidation } from "@/app/lib/types";
import { Users } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "complete", label: "Complete" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "not_started", label: "Not Started" },
];

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

export default function EmployeesPage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [validateTarget, setValidateTarget] = useState<Employee | null>(null);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  function fetchEmployees() {
    if (!session) return;
    setFetching(true);
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    fetch(`/api/v1/employees?${params}`, {
      headers: { "X-API-Key": getApiKey(session.orgId) },
    })
      .then((r) => r.json())
      .then((d) => {
        setEmployees(d.data ?? []);
        setTotal(d.total ?? 0);
      })
      .finally(() => setFetching(false));
  }

  useEffect(() => { fetchEmployees(); }, [session, search, status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = Math.ceil(total / 10);

  return (
    <div>
      <PortalHeader title="Employees" subtitle={`${total} total employees`} />
      <div className="p-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          {/* Filters + Add Button */}
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by name, email, department..."
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={15} className="text-slate-400" />
              <select
                value={status}
                onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium transition-colors flex-shrink-0"
            >
              <Plus size={15} /> Add Employee
            </button>
          </div>

          {/* Table */}
          {fetching ? (
            <div className="flex justify-center py-12">
              <div className="w-7 h-7 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : employees.length === 0 ? (
            <EmptyState icon={Users} title="No employees found" description="Try adjusting your search or add your first employee." action={
              <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium transition-colors">
                <Plus size={14} /> Add Employee
              </button>
            } />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                      <th className="px-6 py-3 font-medium">Employee</th>
                      <th className="px-6 py-3 font-medium">Department</th>
                      <th className="px-6 py-3 font-medium hidden md:table-cell">Employee No.</th>
                      <th className="px-6 py-3 font-medium">Validation Status</th>
                      <th className="px-6 py-3 font-medium hidden lg:table-cell">Hire Date</th>
                      <th className="px-6 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => (
                      <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                              <span className="text-blue-700 text-xs font-bold">
                                {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-slate-800">{emp.firstName} {emp.lastName}</p>
                              <p className="text-xs text-slate-500">{emp.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{emp.department}</td>
                        <td className="px-6 py-4 text-slate-500 hidden md:table-cell font-mono text-xs">{emp.employeeNumber}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={emp.validationStatus} />
                        </td>
                        <td className="px-6 py-4 text-slate-500 hidden lg:table-cell">
                          {new Date(emp.hireDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setValidateTarget(emp)}
                              className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Validate Document"
                            >
                              <ShieldCheck size={15} />
                            </button>
                            <Link
                              href={`/portal/employees/${emp.id}`}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View Profile"
                            >
                              <ChevronRight size={15} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-sm">
                  <p className="text-slate-500">Page {page} of {pages}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(pages, p + 1))}
                      disabled={page === pages}
                      className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      {showAddModal && session && (
        <EmployeeFormModal
          mode="add"
          apiKey={getApiKey(session.orgId)}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => { setShowAddModal(false); fetchEmployees(); }}
        />
      )}

      {/* Validate Document Modal */}
      {validateTarget && session && (
        <ValidateDocumentModal
          employeeId={validateTarget.id}
          employeeName={`${validateTarget.firstName} ${validateTarget.lastName}`}
          apiKey={getApiKey(session.orgId)}
          onClose={() => setValidateTarget(null)}
          onSuccess={(_v: EmployeeValidation) => { setValidateTarget(null); fetchEmployees(); }}
        />
      )}
    </div>
  );
}
