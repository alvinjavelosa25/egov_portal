import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/app/lib/auth";
import { getEmployee, getValidations } from "@/app/lib/mock-data";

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
