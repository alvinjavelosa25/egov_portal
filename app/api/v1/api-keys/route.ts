import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, generateId, getClientIp } from "@/app/lib/auth";
import { getApiKeys, addApiKey, addAuditEntry } from "@/app/lib/mock-data";
import type { ApiKeyPermission, MaskedApiKey } from "@/app/lib/types";

function maskKey(key: import("@/app/lib/types").ApiKey): MaskedApiKey {
  const { key: rawKey, ...rest } = key;
  void rawKey;
  return { ...rest, maskedKey: `${key.prefix}_...` };
}

export async function GET(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const keys = getApiKeys(auth.org.id).map(maskKey);
  return NextResponse.json({ data: keys, total: keys.length });
}

export async function POST(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      name?: string;
      permissions?: ApiKeyPermission[];
      expiresAt?: string | null;
    };

    if (!body.name || body.name.trim() === "") {
      return NextResponse.json({ error: "name is required." }, { status: 400 });
    }

    const id = generateId("key");
    const orgSlug = auth.org.name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
    const prefix = `egov_b2b_${orgSlug}`;
    const rawKey = `${prefix}_${id}`;

    const newKey = addApiKey({
      id,
      orgId: auth.org.id,
      name: body.name.trim(),
      key: rawKey,
      prefix,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      expiresAt: body.expiresAt ?? null,
      permissions: body.permissions ?? ["validate", "read"],
    });

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: auth.org.id,
      action: "API_KEY_CREATED",
      resource: "api_key",
      resourceId: id,
      performedBy: auth.key.id,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { keyName: body.name },
    });

    // Return the full key ONCE on creation, then it's masked forever
    return NextResponse.json({ ...newKey, maskedKey: `${prefix}_...` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
