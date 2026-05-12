import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { canUseAdminDesk } from "@/lib/senim-access";
import { prisma } from "@/lib/prisma";
import { serializeObrashenie } from "@/lib/senim-serializers";

type TicketPatchBody = {
  id?: string;
  status?: string;
  internalNote?: string;
  priority?: string;
  replyMessage?: string;
};

async function getAuthUser() {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  return getSessionUserFromToken(token);
}

async function ensureSeedTicket(userId: string) {
  const count = await prisma.supportTicket.count({ where: { userId } });
  if (count > 0) return;

  const order = await prisma.order.findFirst({
    where: { userId },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  await prisma.supportTicket.create({
    data: {
      publicId: "REQ-1001",
      userId,
      customerId: order?.customerId ?? null,
      orderId: order?.id ?? null,
      subject: "Клиент не видит обновление статуса",
      message: "Нужно проверить статус заказа и связаться с клиентом вручную.",
      status: "Новое",
      priority: "Средний",
      contactName: order?.customer?.name ?? "Неизвестный клиент",
      contactPhone: order?.customer?.phone ?? null,
      source: "seed",
    },
  });
}

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canUseAdminDesk(user.role)) {
    return NextResponse.json(
      { error: "У этой роли нет доступа к admin desk." },
      { status: 403 },
    );
  }

  await ensureSeedTicket(user.id);

  const obrasheniya = await prisma.supportTicket.findMany({
    where: { userId: user.id },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
      replies: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({
    obrasheniya: obrasheniya.map(serializeObrashenie),
  });
}

export async function PATCH(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canUseAdminDesk(user.role)) {
    return NextResponse.json(
      { error: "У этой роли нет доступа к admin desk." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as TicketPatchBody | null;
  const id = body?.id?.trim() ?? "";
  const replyMessage = body?.replyMessage?.trim() ?? "";

  if (!id) {
    return NextResponse.json({ error: "Не найден id обращения." }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!ticket || ticket.userId !== user.id) {
    return NextResponse.json({ error: "Обращение не найдено." }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (replyMessage) {
      await tx.supportTicketReply.create({
        data: {
          ticketId: id,
          authorType: "admin",
          message: replyMessage,
        },
      });
    }

    return tx.supportTicket.update({
      where: { id },
      data: {
        status: body?.status?.trim() || undefined,
        priority: body?.priority?.trim() || undefined,
        internalNote:
          typeof body?.internalNote === "string" ? body.internalNote.trim() || null : undefined,
        resolvedAt:
          body?.status?.trim() === "Решено"
            ? new Date()
            : body?.status
              ? null
              : undefined,
      },
      include: {
        customer: { select: { id: true, name: true } },
        order: { select: { publicId: true } },
        replies: { orderBy: { createdAt: "asc" } },
      },
    });
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "support",
    action: replyMessage ? "replied" : "updated",
    entityType: "ticket",
    entityId: updated.id,
    entityLabel: updated.publicId,
    summary: replyMessage
      ? `Отработан тикет ${updated.publicId} и отправлен ответ клиенту.`
      : `Обновлен тикет ${updated.publicId}.`,
  });

  return NextResponse.json({
    obrashenie: serializeObrashenie(updated),
  });
}
