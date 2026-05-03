"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Copy, Check } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { MaskedApiKey } from "@/app/lib/types";
import { Key } from "lucide-react";

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

export default function ApiKeysPage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [keys, setKeys] = useState<MaskedApiKey[]>([]);
  const [fetching, setFetching] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyData, setNewKeyData] = useState<(MaskedApiKey & { key?: string }) | null>(null);
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  function fetchKeys() {
    if (!session) return;
    setFetching(true);
    fetch("/api/v1/api-keys", { headers: { "X-API-Key": getApiKey(session.orgId) } })
      .then((r) => r.json())
      .then((d) => setKeys(d.data ?? []))
      .finally(() => setFetching(false));
  }

  useEffect(() => { fetchKeys(); }, [session]); // eslint-disable-line react-hooks/exhaustive-deps

  async function createKey() {
    if (!newKeyName.trim() || !session) return;
    setCreating(true);
    const res = await fetch("/api/v1/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": getApiKey(session.orgId) },
      body: JSON.stringify({ name: newKeyName, permissions: ["validate", "read"] }),
    });
    const data = await res.json();
    setCreating(false);
    if (res.ok) {
      setNewKeyData(data);
      setNewKeyName("");
      setShowForm(false);
      fetchKeys();
    }
  }

  async function revokeKey(id: string) {
    if (!session) return;
    setRevoking(id);
    await fetch(`/api/v1/api-keys/${id}`, {
      method: "DELETE",
      headers: { "X-API-Key": getApiKey(session.orgId) },
    });
    setRevoking(null);
    fetchKeys();
  }

  function copyKey(val: string) {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <PortalHeader title="API Keys" subtitle="Manage your integration credentials" />
      <div className="p-8 space-y-6">
        {/* New key shown once after creation */}
        {newKeyData && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
            <p className="text-green-800 font-semibold text-sm mb-1">API Key Created</p>
            <p className="text-green-700 text-xs mb-3">
              Copy this key now — it will not be shown again.
            </p>
            <div className="flex items-center gap-2 bg-white border border-green-200 rounded-xl px-4 py-2.5">
              <code className="flex-1 text-xs text-slate-800 break-all font-mono">
                {(newKeyData as { key?: string }).key ?? newKeyData.maskedKey}
              </code>
              <button
                onClick={() => copyKey((newKeyData as { key?: string }).key ?? "")}
                className="text-green-600 hover:text-green-800 flex-shrink-0"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
            <button onClick={() => setNewKeyData(null)} className="text-xs text-green-700 mt-2 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">API Keys</h2>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium transition-colors"
            >
              <Plus size={15} /> New Key
            </button>
          </div>

          {/* Create Form */}
          {showForm && (
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <p className="text-sm font-medium text-slate-700 mb-3">Create New API Key</p>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g. Production Key"
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => e.key === "Enter" && createKey()}
                />
                <button
                  onClick={createKey}
                  disabled={creating || !newKeyName.trim()}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white rounded-xl text-sm font-medium transition-colors"
                >
                  {creating ? "Creating..." : "Create"}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {fetching ? (
            <div className="flex justify-center py-12">
              <div className="w-7 h-7 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : keys.length === 0 ? (
            <EmptyState icon={Key} title="No API keys" description="Create your first API key to get started." />
          ) : (
            <div className="divide-y divide-slate-100">
              {keys.map((k) => (
                <div key={k.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Key size={16} className="text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-slate-800">{k.name}</p>
                      <StatusBadge status={k.isActive ? "active" : "revoked"} />
                    </div>
                    <p className="font-mono text-xs text-slate-500 mt-0.5">{k.maskedKey}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Created {new Date(k.createdAt).toLocaleDateString()}
                      {k.lastUsedAt && ` · Last used ${new Date(k.lastUsedAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="hidden sm:flex gap-1 flex-wrap justify-end">
                    {k.permissions.map((p) => (
                      <span key={p} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs capitalize">{p}</span>
                    ))}
                  </div>
                  {k.isActive && (
                    <button
                      onClick={() => revokeKey(k.id)}
                      disabled={revoking === k.id}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors flex-shrink-0"
                      title="Revoke key"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
