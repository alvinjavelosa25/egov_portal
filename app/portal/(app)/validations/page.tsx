"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { EmployeeValidation } from "@/app/lib/types";
import { ClipboardList } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "valid", label: "Valid" },
  { value: "invalid", label: "Invalid" },
  { value: "unverifiable", label: "Unverifiable" },
];

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

export default function ValidationsPage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [validations, setValidations] = useState<EmployeeValidation[]>([]);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  useEffect(() => {
    if (!session) return;
    setFetching(true);
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (status) params.set("status", status);
    fetch(`/api/v1/validations?${params}`, {
      headers: { "X-API-Key": getApiKey(session.orgId) },
    })
      .then((r) => r.json())
      .then((d) => {
        setValidations(d.data ?? []);
        setTotal(d.total ?? 0);
      })
      .finally(() => setFetching(false));
  }, [session, status, page]);

  const filtered = search
    ? validations.filter(
        (v) =>
          v.employeeId.toLowerCase().includes(search.toLowerCase()) ||
          v.documentType.toLowerCase().includes(search.toLowerCase()) ||
          v.referenceId.toLowerCase().includes(search.toLowerCase())
      )
    : validations;

  const pages = Math.ceil(total / 15);

  return (
    <div>
      <PortalHeader title="Validation History" subtitle={`${total} total records`} />
      <div className="p-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          {/* Filters */}
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by reference ID or document type..."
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
          </div>

          {fetching ? (
            <div className="flex justify-center py-12">
              <div className="w-7 h-7 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No validation records" description="No validations match your current filters." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                      <th className="px-6 py-3 font-medium">Reference ID</th>
                      <th className="px-6 py-3 font-medium">Employee ID</th>
                      <th className="px-6 py-3 font-medium">Document Type</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium">Confidence</th>
                      <th className="px-6 py-3 font-medium hidden md:table-cell">Processed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((v) => (
                      <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs text-slate-600">{v.referenceId}</td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-500">{v.employeeId}</td>
                        <td className="px-6 py-4 text-slate-700 capitalize">{v.documentType.replace(/_/g, " ")}</td>
                        <td className="px-6 py-4"><StatusBadge status={v.status} /></td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${v.confidence > 0.8 ? "bg-green-500" : v.confidence > 0.5 ? "bg-yellow-500" : "bg-red-500"}`}
                                style={{ width: `${Math.round(v.confidence * 100)}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-600">{Math.round(v.confidence * 100)}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-xs hidden md:table-cell">
                          {new Date(v.processedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {pages > 1 && (
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-sm">
                  <p className="text-slate-500">Page {page} of {pages}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors">Previous</button>
                    <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors">Next</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
