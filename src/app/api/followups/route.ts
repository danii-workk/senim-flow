import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { prisma } from "@/lib/prisma";
import { channelFromUi } from "@/lib/senim-db";
import { serializeNapominka } from "@/lib/senim-serializers";

type FollowUpBody = {
  id?: string;
  title?: string;
  note?: string;
  kanal?: string;
  dueAt?: string;
  customerId?: string;
  done?: boolean;
};

export async function GET() {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const napominki = await prisma.followUpTask.findMany({
    where: { userId: user.id },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
    },
    orderBy: [{ done: "asc" }, { dueAt: "asc" }],
  });

  return NextResponse.json({
    napominki: napominki.map(serializeNapominka),
  });
}

export async function POST(request: Request) {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json()) as FollowUpBody;
  const title = body.title?.trim() ?? "";
  const dueAt = body.dueAt ? new Date(body.dueAt) : null;

  if (!title || !dueAt || Number.isNaN(dueAt.getTime())) {
    return NextResponse.json({ error: "Нужны заголовок и дата напоминания." }, { status: 400 });
  }

  const customerId = body.customerId?.trim() || null;

  if (customerId) {
    const klient = await prisma.customer.findUnique({
      where: { id: customerId },
      select: { userId: true },
    });

    if (!klient || klient.userId !== user.id) {
      return NextResponse.json({ error: "Клиент не найден." }, { status: 404 });
    }
  }

  const napominka = await prisma.followUpTask.create({
    data: {
      userId: user.id,
      customerId,
      title,
      note: body.note?.trim() || null,
      kanal: channelFromUi(body.kanal ?? "WhatsApp"),
      dueAt,
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "followups",
    action: "created",
    entityType: "followup",
    entityId: napominka.id,
    entityLabel: napominka.title,
    summary: `Создан follow-up "${napominka.title}".`,
  });

  return NextResponse.json(serializeNapominka(napominka));
}

export async function PATCH(request: Request) {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json()) as FollowUpBody;
  const id = body.id?.trim() ?? "";

  if (!id) {
    return NextResponse.json({ error: "Не найден id напоминания." }, { status: 400 });
  }

  const current = await prisma.followUpTask.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!current || current.userId !== user.id) {
    return NextResponse.json({ error: "Напоминание не найдено." }, { status: 404 });
  }

  const napominka = await prisma.followUpTask.update({
    where: { id },
    data: {
      done: typeof body.done === "boolean" ? body.done : undefined,
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "followups",
    action: body.done ? "completed" : "updated",
    entityType: "followup",
    entityId: napominka.id,
    entityLabel: napominka.title,
    summary: body.done
      ? `Follow-up "${napominka.title}" отмечен выполненным.`
      : `Обновлен follow-up "${napominka.title}".`,
  });

  return NextResponse.json(serializeNapominka(napominka));
}
