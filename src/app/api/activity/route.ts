import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { listAuditLogsForStore } from "@/lib/audit-log";
import { serializeAuditLog } from "@/lib/senim-serializers";

export async function GET() {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const logs = await listAuditLogsForStore(user.id);

  return NextResponse.json({
    auditLogs: logs.map(serializeAuditLog),
  });
}
