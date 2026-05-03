import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/app/lib/auth";
import { getValidation } from "@/app/lib/mock-data";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  const { id } = await context.params;
  const validation = getValidation(auth.org.id, id);

  if (!validation) {
    return NextResponse.json({ error: "Validation record not found." }, { status: 404 });
  }

  return NextResponse.json(validation);
}
