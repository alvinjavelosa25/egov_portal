import { NextRequest, NextResponse } from "next/server";
import { findOrgByEmail, addAuditEntry } from "@/app/lib/mock-data";
import { generateSessionToken, getClientIp } from "@/app/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const org = findOrgByEmail(email);

    if (!org || org.passwordHash !== password) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!org.isActive) {
      return NextResponse.json(
        { error: "Your account has been suspended. Contact support." },
        { status: 403 }
      );
    }

    const token = generateSessionToken(org.id);

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: org.id,
      action: "LOGIN",
      resource: "auth",
      resourceId: org.id,
      performedBy: `portal:${org.email}`,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: {},
    });

    const { passwordHash: _, ...publicOrg } = org;
    void _;

    return NextResponse.json({ token, org: publicOrg });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
