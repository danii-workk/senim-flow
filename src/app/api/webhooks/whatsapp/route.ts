import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { intakeInboxMessage, resolveWebhookStore } from "@/lib/inbox-intake";

type WhatsAppWebhookBody = {
  storeEmail?: string;
  customerName?: string;
  customerPhone?: string;
  message?: string;
  orderId?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as WhatsAppWebhookBody | null;
  const headerStore = await headers();

  const store = await resolveWebhookStore({
    secret: headerStore.get("x-senim-webhook-secret"),
    storeEmail: body?.storeEmail,
  });

  if (!store) {
    return NextResponse.json({ error: "Webhook store не подтвержден." }, { status: 401 });
  }

  try {
    const result = await intakeInboxMessage({
      userId: store.id,
      payload: {
        channel: "WhatsApp",
        customerName: body?.customerName,
        customerPhone: body?.customerPhone,
        orderId: body?.orderId,
        message: body?.message ?? "",
        source: "whatsapp_webhook",
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Не удалось принять WhatsApp webhook." },
      { status: 400 },
    );
  }
}
