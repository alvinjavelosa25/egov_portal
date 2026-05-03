import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, getClientIp } from "@/app/lib/auth";
import { revokeApiKey, addAuditEntry, getApiKeys } from "@/app/lib/mock-data";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const { id } = await context.params;

  // Prevent revoking the key being used to make this request
  if (id === auth.key.id) {
    return NextResponse.json(
      { error: "Cannot revoke the API key currently being used. Use a different key to revoke this one." },
      { status: 400 }
    );
  }

  // Check key exists and belongs to this org
  const existing = getApiKeys(auth.org.id).find((k) => k.id === id);
  if (!existing) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  const revoked = revokeApiKey(auth.org.id, id);

  if (!revoked) {
    return NextResponse.json({ error: "Could not revoke the API key." }, { status: 500 });
  }

  addAuditEntry({
    id: `log_${Date.now()}`,
    orgId: auth.org.id,
    action: "API_KEY_REVOKED",
    resource: "api_key",
    resourceId: id,
    performedBy: auth.key.id,
    ipAddress: getClientIp(request),
    timestamp: new Date().toISOString(),
    metadata: { keyName: existing.name },
  });

  return NextResponse.json({ message: `API key "${existing.name}" has been revoked.` });
}
