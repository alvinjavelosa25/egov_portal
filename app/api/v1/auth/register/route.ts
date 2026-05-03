import { NextRequest, NextResponse } from "next/server";
import { findOrgByEmail, registerOrg, addApiKey, addAuditEntry } from "@/app/lib/mock-data";
import { generateSessionToken, generateId, getClientIp } from "@/app/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      name?: string;
      email?: string;
      password?: string;
      industry?: string;
      contactName?: string;
      contactPhone?: string;
      plan?: string;
    };

    const { name, email, password, industry, contactName, contactPhone, plan } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "name, email, and password are required." },
        { status: 400 }
      );
    }

    if (findOrgByEmail(email)) {
      return NextResponse.json(
        { error: "An organization with this email already exists." },
        { status: 409 }
      );
    }

    const org = registerOrg({
      name,
      email,
      passwordHash: password,
      industry: industry ?? "Other",
      plan: (plan as "starter" | "professional" | "enterprise") ?? "starter",
      isActive: true,
      contactName: contactName ?? name,
      contactPhone: contactPhone ?? "",
    });

    // Auto-create a default production API key
    const defaultKey = addApiKey({
      id: generateId("key"),
      orgId: org.id,
      name: "Default Key",
      key: `egov_b2b_${org.id}_default_${Date.now().toString(36)}`,
      prefix: `egov_b2b_${org.id.slice(0, 8)}`,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      expiresAt: null,
      permissions: ["validate", "read", "write"],
    });

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: org.id,
      action: "REGISTER",
      resource: "auth",
      resourceId: org.id,
      performedBy: `portal:${org.email}`,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { plan: org.plan },
    });

    const token = generateSessionToken(org.id);
    const { passwordHash: _, ...publicOrg } = org;
    void _;

    return NextResponse.json(
      {
        token,
        org: publicOrg,
        defaultApiKey: {
          ...defaultKey,
          maskedKey: `${defaultKey.prefix}...`,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
