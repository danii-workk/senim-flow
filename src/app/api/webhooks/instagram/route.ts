import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { intakeInboxMessage, resolveWebhookStore } from "@/lib/inbox-intake";
import { verifyMetaWebhookRequest } from "@/lib/meta-webhook";
import { createRateLimitKey, takeRateLimit, withRateLimitHeaders } from "@/lib/rate-limit";
import { getRuntimeConfig } from "@/lib/runtime-config";

type InstagramWebhookBody = {
  storeEmail?: string;
  customerName?: string;
  customerPhone?: string;
  message?: string;
  orderId?: string;
};

export async function GET(request: Request) {
  const verification = verifyMetaWebhookRequest(request.url);
  if (!verification.isValid || !verification.challenge) {
    return new NextResponse("Webhook verification failed", { status: 403 });
  }

  return new NextResponse(verification.challenge, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  const runtime = getRuntimeConfig();
  if (runtime.rateLimitEnabled) {
    const webhookLimit = takeRateLimit({
      key: createRateLimitKey(request, "webhook-instagram"),
      limit: 180,
      windowMs: 60 * 1000,
    });

    if (!webhookLimit.ok) {
      return withRateLimitHeaders(
        NextResponse.json(
          { error: "Too many webhook events. Slow down and retry." },
          { status: 429 },
        ),
        webhookLimit,
      );
    }
  }

  const body = (await request.json().catch(() => null)) as InstagramWebhookBody | null;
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
      actorName: "Instagram webhook",
      payload: {
        channel: "Instagram",
        customerName: body?.customerName,
        customerPhone: body?.customerPhone,
        orderId: body?.orderId,
        message: body?.message ?? "",
        source: "instagram_webhook",
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Не удалось принять Instagram webhook." },
      { status: 400 },
    );
  }
}
