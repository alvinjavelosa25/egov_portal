"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Zap, ToggleLeft, ToggleRight } from "lucide-react";
import PortalHeader from "../../components/PortalHeader";
import EmptyState from "../../components/EmptyState";
import { usePortalSession } from "../../hooks/usePortalSession";
import type { WebhookConfig, WebhookEvent } from "@/app/lib/types";

const ALL_EVENTS: WebhookEvent[] = [
  "validation.complete",
  "validation.failed",
  "key.revoked",
  "employee.updated",
];

function getApiKey(orgId: string): string {
  if (orgId === "org_metro_001") return "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8";
  if (orgId === "org_tech_002") return "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2";
  return "";
}

export default function WebhooksPage() {
  const { session, isLoading } = usePortalSession();
  const router = useRouter();
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([]);
  const [fetching, setFetching] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [newEvents, setNewEvents] = useState<WebhookEvent[]>(["validation.complete"]);
  const [creating, setCreating] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !session) router.push("/portal/login");
  }, [isLoading, session, router]);

  function fetchWebhooks() {
    if (!session) return;
    setFetching(true);
    fetch("/api/v1/webhooks", { headers: { "X-API-Key": getApiKey(session.orgId) } })
      .then((r) => r.json())
      .then((d) => setWebhooks(d.data ?? []))
      .finally(() => setFetching(false));
  }

  useEffect(() => { fetchWebhooks(); }, [session]); // eslint-disable-line react-hooks/exhaustive-deps

  async function createWebhook() {
    if (!newUrl.trim() || !session) return;
    setCreating(true);
    await fetch("/api/v1/webhooks", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": getApiKey(session.orgId) },
      body: JSON.stringify({ url: newUrl, events: newEvents }),
    });
    setCreating(false);
    setNewUrl("");
    setNewEvents(["validation.complete"]);
    setShowForm(false);
    fetchWebhooks();
  }

  async function toggleWebhook(id: string) {
    if (!session) return;
    setToggling(id);
    await fetch("/api/v1/webhooks", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": getApiKey(session.orgId) },
      body: JSON.stringify({ action: "toggle", id }),
    });
    setToggling(null);
    fetchWebhooks();
  }

  function toggleEvent(event: WebhookEvent) {
    setNewEvents((ev) =>
      ev.includes(event) ? ev.filter((e) => e !== event) : [...ev, event]
    );
  }

  return (
    <div>
      <PortalHeader title="Webhooks" subtitle="Receive real-time validation events" />
      <div className="p-8 space-y-6">
        {/* Info banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 text-sm text-blue-700">
          <p className="font-semibold">How webhooks work</p>
          <p className="mt-1 text-blue-600">When a validation event occurs, we POST a JSON payload to your endpoint. Include the secret in your verification logic to ensure authenticity.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Configured Endpoints</h2>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium transition-colors"
            >
              <Plus size={15} /> Add Endpoint
            </button>
          </div>

          {/* Create Form */}
          {showForm && (
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Endpoint URL</label>
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://your-server.com/webhooks/egov"
                  className="w-full px-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Events to subscribe</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_EVENTS.map((ev) => (
                    <button
                      key={ev}
                      type="button"
                      onClick={() => toggleEvent(ev)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        newEvents.includes(ev)
                          ? "bg-blue-700 text-white border-blue-700"
                          : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                      }`}
                    >
                      {ev}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={createWebhook} disabled={creating || !newUrl.trim()} className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white rounded-xl text-sm font-medium transition-colors">
                  {creating ? "Adding..." : "Add Endpoint"}
                </button>
                <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-sm transition-colors">Cancel</button>
              </div>
            </div>
          )}

          {fetching ? (
            <div className="flex justify-center py-12">
              <div className="w-7 h-7 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : webhooks.length === 0 ? (
            <EmptyState icon={Zap} title="No webhooks configured" description="Add an endpoint to start receiving real-time events." />
          ) : (
            <div className="divide-y divide-slate-100">
              {webhooks.map((wh) => (
                <div key={wh.id} className="px-6 py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-slate-800 truncate">{wh.url}</p>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${wh.isActive ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                          {wh.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {wh.events.map((ev) => (
                          <span key={ev} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">{ev}</span>
                        ))}
                      </div>
                      <p className="text-xs text-slate-400 mt-2 font-mono">
                        Secret: {wh.secret.slice(0, 12)}...
                        {wh.lastTriggeredAt && ` · Last triggered: ${new Date(wh.lastTriggeredAt).toLocaleString()}`}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleWebhook(wh.id)}
                      disabled={toggling === wh.id}
                      className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700 transition-colors flex-shrink-0"
                    >
                      {wh.isActive
                        ? <ToggleRight size={24} className="text-blue-600" />
                        : <ToggleLeft size={24} className="text-slate-400" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
