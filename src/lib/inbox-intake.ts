import { Channel, Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { channelFromUi } from "@/lib/senim-db";
import { serializeInboxThread } from "@/lib/senim-serializers";

export type InboxIntakePayload = {
  channel: string;
  customerName?: string;
  customerPhone?: string;
  orderId?: string;
  message: string;
  source?: string;
  assignedRole?: UserRole;
  subject?: string;
};

const webhookSecret =
  process.env.SENIM_WEBHOOK_SECRET ?? "senim-flow-webhook-dev-secret";

function trimValue(value?: string | null) {
  return value?.trim() ?? "";
}

function pickAssignedRole(text: string, explicitRole?: UserRole) {
  if (explicitRole) return explicitRole;

  const normalized = text.toLowerCase();
  if (normalized.includes("возврат") || normalized.includes("refund")) {
    return "MANAGER" satisfies UserRole;
  }

  if (
    normalized.includes("оплат") ||
    normalized.includes("payment") ||
    normalized.includes("каспи")
  ) {
    return "MANAGER" satisfies UserRole;
  }

  return "SELLER" satisfies UserRole;
}

function buildSubject(channel: string, customerName: string, orderPublicId?: string) {
  const prefix = orderPublicId ? `Заказ ${orderPublicId}` : customerName || "Новый диалог";
  return `${channel} • ${prefix}`;
}

async function findOrCreateCustomer(params: {
  userId: string;
  customerName: string;
  customerPhone: string;
  kanal: Channel;
}) {
  const { userId, customerName, customerPhone, kanal } = params;

  if (customerPhone) {
    const byPhone = await prisma.customer.findFirst({
      where: {
        userId,
        isArchived: false,
        phone: customerPhone,
      },
    });

    if (byPhone) return byPhone;
  }

  if (customerName) {
    const byName = await prisma.customer.findFirst({
      where: {
        userId,
        isArchived: false,
        name: customerName,
      },
    });

    if (byName) return byName;
  }

  if (!customerName && !customerPhone) {
    return null;
  }

  return prisma.customer.create({
    data: {
      userId,
      name: customerName || customerPhone,
      phone: customerPhone || null,
      source: kanal,
      preferredContact: kanal,
      segment: "Новый",
      tags: ["auto-intake"],
      note: "Создан автоматически из intake-сообщения.",
    },
  });
}

async function findStoreByEmail(storeEmail?: string) {
  const email = trimValue(storeEmail).toLowerCase();
  if (!email) return null;

  return prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
}

export async function resolveWebhookStore(params: {
  secret?: string | null;
  storeEmail?: string;
}) {
  if (params.secret !== webhookSecret) return null;
  return findStoreByEmail(params.storeEmail);
}

export async function intakeInboxMessage(params: {
  userId: string;
  payload: InboxIntakePayload;
}) {
  const kanal = channelFromUi(trimValue(params.payload.channel));
  const message = trimValue(params.payload.message);
  const customerName = trimValue(params.payload.customerName);
  const customerPhone = trimValue(params.payload.customerPhone);
  const orderPublicId = trimValue(params.payload.orderId);
  const source = trimValue(params.payload.source) || "manual_intake";

  if (!message) {
    throw new Error("Нужен текст входящего сообщения.");
  }

  const order = orderPublicId
    ? await prisma.order.findFirst({
        where: {
          userId: params.userId,
          publicId: orderPublicId,
        },
        include: {
          customer: true,
        },
      })
    : null;

  const customer =
    order?.customer ??
    (await findOrCreateCustomer({
      userId: params.userId,
      customerName,
      customerPhone,
      kanal,
    }));

  const assignedRole = pickAssignedRole(message, params.payload.assignedRole);
  const subject =
    trimValue(params.payload.subject) ||
    buildSubject(kanal, customer?.name ?? customerName, order?.publicId);

  const existingThread = await prisma.inboxThread.findFirst({
    where: {
      userId: params.userId,
      channel: kanal,
      customerId: customer?.id ?? undefined,
      orderId: order?.id ?? undefined,
      status: {
        not: "CLOSED",
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const result = await prisma.$transaction(async (tx) => {
    const thread =
      existingThread ??
      (await tx.inboxThread.create({
        data: {
          userId: params.userId,
          customerId: customer?.id ?? null,
          orderId: order?.id ?? null,
          subject,
          preview: message,
          status: "OPEN",
          assignedRole,
          source,
          priority: assignedRole === "MANAGER" ? "Высокий" : "Средний",
          channel: kanal,
          unreadCount: 0,
          lastMessageAt: new Date(),
        },
      }));

    await tx.inboxMessage.create({
      data: {
        threadId: thread.id,
        authorType: "CLIENT",
        authorName: customer?.name ?? customerName ?? "Клиент",
        body: message,
      },
    });

    return tx.inboxThread.update({
      where: { id: thread.id },
      data: {
        customerId: customer?.id ?? null,
        orderId: order?.id ?? null,
        subject,
        preview: message,
        assignedRole,
        source,
        unreadCount: { increment: 1 } as Prisma.IntFieldUpdateOperationsInput,
        status: "OPEN",
        lastMessageAt: new Date(),
      },
      include: {
        customer: { select: { id: true, name: true } },
        order: { select: { publicId: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
  });

  return {
    thread: serializeInboxThread(result),
  };
}
