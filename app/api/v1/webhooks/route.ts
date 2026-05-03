import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, generateId, getClientIp } from "@/app/lib/auth";
import { getWebhooks, addWebhook, toggleWebhook, addAuditEntry } from "@/app/lib/mock-data";
import type { WebhookEvent } from "@/app/lib/types";

export async function GET(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const hooks = getWebhooks(auth.org.id);
  return NextResponse.json({ data: hooks, total: hooks.length });
}

export async function POST(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      url?: string;
      events?: WebhookEvent[];
      action?: "toggle";
      id?: string;
    };

    // Toggle action
    if (body.action === "toggle" && body.id) {
      const success = toggleWebhook(auth.org.id, body.id);
      if (!success) {
        return NextResponse.json({ error: "Webhook not found." }, { status: 404 });
      }
      const updated = getWebhooks(auth.org.id).find((w) => w.id === body.id);
      return NextResponse.json(updated);
    }

    // Create new webhook
    if (!body.url) {
      return NextResponse.json({ error: "url is required." }, { status: 400 });
    }

    try {
      new URL(body.url);
    } catch {
      return NextResponse.json({ error: "url must be a valid HTTPS URL." }, { status: 400 });
    }

    const allowedEvents: WebhookEvent[] = [
      "validation.complete",
      "validation.failed",
      "key.revoked",
      "employee.updated",
    ];
    const events: WebhookEvent[] = body.events
      ? (body.events.filter((e) => allowedEvents.includes(e)) as WebhookEvent[])
      : ["validation.complete"];

    const hook = addWebhook({
      id: generateId("wh"),
      orgId: auth.org.id,
      url: body.url,
      events,
      isActive: true,
      secret: `whs_${generateId("sec")}`,
      createdAt: new Date().toISOString(),
      lastTriggeredAt: null,
    });

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: auth.org.id,
      action: "WEBHOOK_CREATED",
      resource: "webhook",
      resourceId: hook.id,
      performedBy: auth.key.id,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { url: body.url, events },
    });

    return NextResponse.json(hook, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
