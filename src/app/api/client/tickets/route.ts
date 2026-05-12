import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRateLimitKey, takeRateLimit, withRateLimitHeaders } from "@/lib/rate-limit";
import { getRuntimeConfig } from "@/lib/runtime-config";
import { serializeObrashenie } from "@/lib/senim-serializers";

type TicketBody = {
  orderId?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  subject?: string;
  message?: string;
  priority?: string;
};

async function getPortalOwner(orderId?: string) {
  if (orderId) {
    const order = await prisma.order.findUnique({
      where: { publicId: orderId },
      select: {
        userId: true,
        customerId: true,
        id: true,
      },
    });

    if (order) {
      return {
        userId: order.userId,
        customerId: order.customerId ?? undefined,
        orderDbId: order.id,
      };
    }
  }

  const user = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  return user ? { userId: user.id } : null;
}

export async function POST(request: Request) {
  const runtime = getRuntimeConfig();
  if (runtime.rateLimitEnabled) {
    const ticketLimit = takeRateLimit({
      key: createRateLimitKey(request, "client-ticket"),
      limit: 12,
      windowMs: 10 * 60 * 1000,
    });

    if (!ticketLimit.ok) {
      return withRateLimitHeaders(
        NextResponse.json(
          { error: "Слишком много обращений за короткое время. Подождите и попробуйте снова." },
          { status: 429 },
        ),
        ticketLimit,
      );
    }
  }

  const body = (await request.json().catch(() => null)) as TicketBody | null;
  const contactName = body?.contactName?.trim() ?? "";
  const contactPhone = body?.contactPhone?.trim() ?? "";
  const contactEmail = body?.contactEmail?.trim() ?? "";
  const subject = body?.subject?.trim() ?? "";
  const message = body?.message?.trim() ?? "";
  const orderId = body?.orderId?.trim() ?? "";
  const priority = body?.priority?.trim() || "Средний";

  if (!contactName || !subject || !message) {
    return NextResponse.json(
      { error: "Нужны имя, тема обращения и описание проблемы." },
      { status: 400 },
    );
  }

  const owner = await getPortalOwner(orderId);
  if (!owner) {
    return NextResponse.json({ error: "Не удалось определить магазин." }, { status: 404 });
  }

  const currentCount = await prisma.supportTicket.count({
    where: { userId: owner.userId },
  });

  const ticket = await prisma.supportTicket.create({
    data: {
      publicId: `REQ-${1001 + currentCount}`,
      userId: owner.userId,
      customerId: owner.customerId ?? null,
      orderId: owner.orderDbId ?? null,
      subject,
      message,
      status: "Новое",
      priority,
      contactName,
      contactPhone: contactPhone || null,
      contactEmail: contactEmail || null,
      source: "client_portal",
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
    },
  });

  return NextResponse.json({
    obrashenie: serializeObrashenie(ticket),
  });
}
