import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, generateId, getClientIp } from "@/app/lib/auth";
import { getEmployees, addEmployee, addAuditEntry, getNextEmployeeNumber } from "@/app/lib/mock-data";
import type { DocumentType } from "@/app/types/validation";

export async function GET(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10)));

  const all = getEmployees(auth.org.id, search, status);
  const total = all.length;
  const data = all.slice((page - 1) * limit, page * limit);

  return NextResponse.json({ data, total, page, limit, pages: Math.ceil(total / limit) });
}

export async function POST(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      firstName?: string;
      lastName?: string;
      email?: string;
      department?: string;
      position?: string;
      hireDate?: string;
      employeeNumber?: string;
      requiredDocuments?: DocumentType[];
    };

    const { firstName, lastName, email, department, position, hireDate } = body;

    if (!firstName || !lastName || !email || !department || !position || !hireDate) {
      return NextResponse.json(
        { error: "firstName, lastName, email, department, position, and hireDate are required." },
        { status: 400 }
      );
    }

    const id = generateId("emp");
    const employee = addEmployee({
      id,
      orgId: auth.org.id,
      employeeNumber: body.employeeNumber ?? getNextEmployeeNumber(auth.org.id),
      firstName,
      lastName,
      email,
      department,
      position,
      hireDate,
      isActive: true,
      requiredDocuments: body.requiredDocuments ?? ["national_id"],
      validationStatus: "not_started",
      createdAt: new Date().toISOString(),
    });

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: auth.org.id,
      action: "EMPLOYEE_CREATED",
      resource: "employee",
      resourceId: id,
      performedBy: auth.key.id,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { name: `${firstName} ${lastName}`, department },
    });

    return NextResponse.json(employee, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
