import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { canManageIntegrations } from "@/lib/senim-access";
import { intakeInboxMessage, resolveWebhookStore } from "@/lib/inbox-intake";

type IntakeBody = {
  storeEmail?: string;
  channel?: string;
  customerName?: string;
  customerPhone?: string;
  orderId?: string;
  message?: string;
  source?: string;
  assignedRole?: "ADMIN" | "MANAGER" | "SELLER";
  subject?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as IntakeBody | null;
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const sessionUser = await getSessionUserFromToken(token);

  let storeId = sessionUser?.id ?? "";

  if (sessionUser) {
    if (!canManageIntegrations(sessionUser.role)) {
      return NextResponse.json(
        { error: "Нет прав на intake-сообщения." },
        { status: 403 },
      );
    }
  } else {
    const headerStore = await headers();
    const webhookStore = await resolveWebhookStore({
      secret: headerStore.get("x-senim-webhook-secret"),
      storeEmail: body?.storeEmail,
    });

    if (!webhookStore) {
      return NextResponse.json({ error: "Webhook store не подтвержден." }, { status: 401 });
    }

    storeId = webhookStore.id;
  }

  try {
    const result = await intakeInboxMessage({
      userId: storeId,
      actorName: sessionUser?.actorName ?? "Manual intake",
      payload: {
        channel: body?.channel ?? "WhatsApp",
        customerName: body?.customerName,
        customerPhone: body?.customerPhone,
        orderId: body?.orderId,
        message: body?.message ?? "",
        source: body?.source,
        assignedRole: body?.assignedRole,
        subject: body?.subject,
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Не удалось принять сообщение." },
      { status: 400 },
    );
  }
}
