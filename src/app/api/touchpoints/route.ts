import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { channelFromUi } from "@/lib/senim-db";
import { prisma } from "@/lib/prisma";
import { serializeKasanie } from "@/lib/senim-serializers";

type KasanieBody = {
  title?: string;
  note?: string;
  kanal?: string;
  direction?: string;
  customerId?: string;
  orderId?: string;
};

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  return getSessionUserFromToken(token);
}

export async function GET(request: Request) {
  const user = await getAuthUser();

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId") ?? "";

  const kasaniya = await prisma.customerTouchpoint.findMany({
    where: {
      userId: user.id,
      ...(customerId ? { customerId } : {}),
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json({
    kasaniya: kasaniya.map(serializeKasanie),
  });
}

export async function POST(request: Request) {
  const user = await getAuthUser();

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json()) as KasanieBody;
  const title = body.title?.trim() ?? "";
  const customerId = body.customerId?.trim() ?? "";

  if (!title || !customerId) {
    return NextResponse.json(
      { error: "Нужны заголовок касания и выбранный клиент." },
      { status: 400 },
    );
  }

  const klient = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true, userId: true },
  });

  if (!klient || klient.userId !== user.id) {
    return NextResponse.json({ error: "Клиент не найден." }, { status: 404 });
  }

  const orderId = body.orderId?.trim() || null;

  if (orderId) {
    const zakaz = await prisma.order.findUnique({
      where: { publicId: orderId },
      select: { id: true, userId: true },
    });

    if (!zakaz || zakaz.userId !== user.id) {
      return NextResponse.json({ error: "Заказ не найден." }, { status: 404 });
    }
  }

  const kasanie = await prisma.customerTouchpoint.create({
    data: {
      userId: user.id,
      customerId,
      title,
      note: body.note?.trim() || null,
      kanal: channelFromUi(body.kanal ?? "WhatsApp"),
      direction: body.direction === "incoming" ? "incoming" : "outgoing",
      source: "manual",
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "touchpoints",
    action: "created",
    entityType: "touchpoint",
    entityId: kasanie.id,
    entityLabel: kasanie.title,
    summary: `Добавлено касание "${kasanie.title}" в историю клиента.`,
  });

  return NextResponse.json(serializeKasanie(kasanie));
}
