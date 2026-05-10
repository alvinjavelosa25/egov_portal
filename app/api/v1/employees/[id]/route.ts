import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, getClientIp } from "@/app/lib/auth";
import { getEmployee, getValidations, updateEmployee, deactivateEmployee, addAuditEntry } from "@/app/lib/mock-data";
import type { DocumentType } from "@/app/types/validation";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const { id } = await context.params;
  const employee = getEmployee(auth.org.id, id);

  if (!employee) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  const validations = getValidations(auth.org.id, id);

  return NextResponse.json({ employee, validations });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const { id } = await context.params;

  if (!getEmployee(auth.org.id, id)) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  try {
    const body = await request.json() as {
      firstName?: string;
      lastName?: string;
      email?: string;
      department?: string;
      position?: string;
      hireDate?: string;
      requiredDocuments?: DocumentType[];
    };

    const updated = updateEmployee(auth.org.id, id, body);

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: auth.org.id,
      action: "EMPLOYEE_UPDATED",
      resource: "employee",
      resourceId: id,
      performedBy: auth.key.id,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { fields: Object.keys(body) },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const { id } = await context.params;
  const emp = getEmployee(auth.org.id, id);

  if (!emp) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  deactivateEmployee(auth.org.id, id);

  addAuditEntry({
    id: `log_${Date.now()}`,
    orgId: auth.org.id,
    action: "EMPLOYEE_DEACTIVATED",
    resource: "employee",
    resourceId: id,
    performedBy: auth.key.id,
    ipAddress: getClientIp(request),
    timestamp: new Date().toISOString(),
    metadata: { name: `${emp.firstName} ${emp.lastName}` },
  });

  return NextResponse.json({ message: `Employee ${emp.firstName} ${emp.lastName} has been deactivated.` });
}
