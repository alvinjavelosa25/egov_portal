import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "eGov B2B Employee Validation API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    uptime: "99.9%",
    endpoints: {
      validate: "POST /api/v1/validate",
      batch: "POST /api/v1/validate/batch",
      employees: "GET /api/v1/employees",
      validations: "GET /api/v1/validations",
      apiKeys: "GET|POST /api/v1/api-keys",
      auditLogs: "GET /api/v1/audit-logs",
      webhooks: "GET|POST /api/v1/webhooks",
    },
  });
}
