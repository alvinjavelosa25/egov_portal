import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, getClientIp, generateId } from "@/app/lib/auth";
import { getEmployee, batchJobs, addAuditEntry } from "@/app/lib/mock-data";
import type { BatchJobItem } from "@/app/lib/types";

export async function POST(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  try {
    const body = await request.json() as { items?: BatchJobItem[] };
    const { items } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "items array is required and must not be empty." }, { status: 400 });
    }

    if (items.length > 50) {
      return NextResponse.json({ error: "Batch size limit is 50 items per request." }, { status: 400 });
    }

    // Validate all employee IDs belong to this org
    for (const item of items) {
      if (!item.employeeId || !item.documentType) {
        return NextResponse.json(
          { error: "Each item must have employeeId and documentType." },
          { status: 400 }
        );
      }
      const emp = getEmployee(auth.org.id, item.employeeId);
      if (!emp) {
        return NextResponse.json(
          { error: `Employee ${item.employeeId} not found in your organization.` },
          { status: 404 }
        );
      }
    }

    const jobId = generateId("batch");
    const job = {
      id: jobId,
      orgId: auth.org.id,
      submittedAt: new Date().toISOString(),
      status: "queued" as const,
      total: items.length,
      completed: 0,
      failed: 0,
      items,
      results: [],
    };

    batchJobs.push(job);

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: auth.org.id,
      action: "BATCH_SUBMIT",
      resource: "batch_job",
      resourceId: jobId,
      performedBy: auth.key.id,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { total: items.length },
    });

    return NextResponse.json(
      {
        jobId,
        status: "queued",
        total: items.length,
        message: "Batch job submitted. Results will be delivered via webhook when processing completes.",
        submittedAt: job.submittedAt,
      },
      { status: 202 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
