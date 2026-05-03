import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/app/lib/auth";
import { getEmployees } from "@/app/lib/mock-data";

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
