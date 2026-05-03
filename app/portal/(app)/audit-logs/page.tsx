"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import EmptyState from "../../components/EmptyState";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { AuditLog } from "@/app/lib/types";
import { ScrollText } from "lucide-react";

const ACTION_OPTIONS = [
  { value: "", label: "All Actions" },
  { value: "LOGIN", label: "Login" },
  { value: "VALIDATE", label: "Validate" },
  { value: "API_KEY_CREATED", label: "Key Created" },
  { value: "API_KEY_REVOKED", label: "Key Revoked" },
  { value: "BATCH_SUBMIT", label: "Batch Submit" },
  { value: "WEBHOOK_CREATED", label: "Webhook Created" },
];

const ACTION_COLORS: Record<string, string> = {
  LOGIN: "bg-blue-50 text-blue-700",
  VALIDATE: "bg-green-50 text-green-700",
  API_KEY_CREATED: "bg-purple-50 text-purple-700",
  API_KEY_REVOKED: "bg-red-50 text-red-700",
  BATCH_SUBMIT: "bg-yellow-50 text-yellow-700",
  WEBHOOK_CREATED: "bg-indigo-50 text-indigo-700",
  LIST_EMPLOYEES: "bg-slate-100 text-slate-600",
  LIST_VALIDATIONS: "bg-slate-100 text-slate-600",
};

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

export default function AuditLogsPage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(true);
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  useEffect(() => {
    if (!session) return;
    setFetching(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (action) params.set("action", action);
    fetch(`/api/v1/audit-logs?${params}`, { headers: { "X-API-Key": getApiKey(session.orgId) } })
      .then((r) => r.json())
      .then((d) => { setLogs(d.data ?? []); setTotal(d.total ?? 0); })
      .finally(() => setFetching(false));
  }, [session, action, page]);

  const pages = Math.ceil(total / 20);

  return (
    <div>
      <PortalHeader title="Audit Logs" subtitle={`${total} log entries`} />
      <div className="p-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <Filter size={15} className="text-slate-400" />
            <select
              value={action}
              onChange={(e) => { setAction(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {ACTION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {fetching ? (
            <div className="flex justify-center py-12">
              <div className="w-7 h-7 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : logs.length === 0 ? (
            <EmptyState icon={ScrollText} title="No audit logs" description="No activity recorded yet." />
          ) : (
            <>
              <div className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <div key={log.id} className="px-6 py-4 flex items-start gap-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 mt-0.5 ${ACTION_COLORS[log.action] ?? "bg-slate-100 text-slate-600"}`}>
                      {log.action.replace(/_/g, " ")}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700">
                        <span className="font-medium">{log.resource}</span>
                        {log.resourceId && <span className="font-mono text-xs text-slate-500 ml-1">({log.resourceId})</span>}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        By {log.performedBy} · {log.ipAddress}
                      </p>
                      {Object.keys(log.metadata).length > 0 && (
                        <p className="text-xs text-slate-400 mt-0.5 font-mono">
                          {JSON.stringify(log.metadata)}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 flex-shrink-0">
                      {new Date(log.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              {pages > 1 && (
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-sm">
                  <p className="text-slate-500">Page {page} of {pages}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">Previous</button>
                    <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">Next</button>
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
