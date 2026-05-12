import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { canAccessAssignedRole } from "@/lib/senim-access";
import { ensureInboxThreadsForStore, getInboxRoleFilter } from "@/lib/senim-inbox-db";
import { prisma } from "@/lib/prisma";
import { serializeInboxThread } from "@/lib/senim-serializers";

type InboxPatchBody = {
  threadId?: string;
  status?: "OPEN" | "WAITING_CLIENT" | "CLOSED";
  assignedRole?: UserRole;
  markRead?: boolean;
};

type InboxReplyBody = {
  threadId?: string;
  body?: string;
};

async function getAuthUser() {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  return getSessionUserFromToken(token);
}

async function findThreadForUser(threadId: string, userId: string, role: UserRole) {
  return prisma.inboxThread.findFirst({
    where: {
      id: threadId,
      userId,
      ...getInboxRoleFilter(role),
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  await ensureInboxThreadsForStore(user.id);

  const threads = await prisma.inboxThread.findMany({
    where: {
      userId: user.id,
      ...getInboxRoleFilter(user.role),
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ unreadCount: "desc" }, { lastMessageAt: "desc" }],
  });

  return NextResponse.json({
    threads: threads.map(serializeInboxThread),
  });
}

export async function POST(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as InboxReplyBody | null;
  const threadId = body?.threadId?.trim() ?? "";
  const messageBody = body?.body?.trim() ?? "";

  if (!threadId || !messageBody) {
    return NextResponse.json({ error: "Нужны threadId и текст сообщения." }, { status: 400 });
  }

  const thread = await findThreadForUser(threadId, user.id, user.role);
  if (!thread) {
    return NextResponse.json({ error: "Диалог не найден." }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.inboxMessage.create({
      data: {
        threadId,
        authorType: "TEAM",
        authorName: user.actorName,
        body: messageBody,
      },
    });

    return tx.inboxThread.update({
      where: { id: threadId },
      data: {
        preview: messageBody,
        status: "WAITING_CLIENT",
        unreadCount: 0,
        lastMessageAt: new Date(),
      },
      include: {
        customer: { select: { id: true, name: true } },
        order: { select: { publicId: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "inbox",
    action: "replied",
    entityType: "inbox_thread",
    entityId: updated.id,
    entityLabel: updated.subject,
    summary: `Отправлен ответ в inbox по диалогу "${updated.subject}".`,
  });

  return NextResponse.json({ thread: serializeInboxThread(updated) });
}

export async function PATCH(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as InboxPatchBody | null;
  const threadId = body?.threadId?.trim() ?? "";

  if (!threadId) {
    return NextResponse.json({ error: "Нужен threadId." }, { status: 400 });
  }

  const thread = await findThreadForUser(threadId, user.id, user.role);
  if (!thread) {
    return NextResponse.json({ error: "Диалог не найден." }, { status: 404 });
  }

  if (
    body?.assignedRole &&
    (!canAccessAssignedRole(user.role, body.assignedRole) ||
      !canAccessAssignedRole(user.role, thread.assignedRole))
  ) {
    return NextResponse.json({ error: "Недостаточно прав для переназначения диалога." }, { status: 403 });
  }

  const updated = await prisma.inboxThread.update({
    where: { id: threadId },
    data: {
      status: body?.status,
      assignedRole: body?.assignedRole,
      unreadCount: body?.markRead ? 0 : undefined,
    },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { publicId: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "inbox",
    action: "updated",
    entityType: "inbox_thread",
    entityId: updated.id,
    entityLabel: updated.subject,
    summary: `Обновлен inbox-диалог "${updated.subject}".`,
  });

  return NextResponse.json({ thread: serializeInboxThread(updated) });
}
