import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { listAuditLogsForStore } from "@/lib/audit-log";
import { prisma } from "@/lib/prisma";
import { buildAnalyticsSnapshot } from "@/lib/senim-data";
import { ensureInboxThreadsForStore, getInboxRoleFilter } from "@/lib/senim-inbox-db";
import {
  serializeAuditLog,
  serializeCustomer,
  serializeIntegraciya,
  serializeInboxThread,
  serializeKasanie,
  serializeNapominka,
  serializeObrashenie,
  serializeOrder,
  serializeTeamMember,
} from "@/lib/senim-serializers";

const bazaIntegracii = [
  {
    kod: "instagram-direct",
    title: "Instagram Direct",
    kanal: "Instagram" as const,
    status: "Подготовка",
    webhookPath: "/api/webhooks/instagram",
    note: "Подключим inbox и авторазбор заявок.",
  },
  {
    kod: "whatsapp-business",
    title: "WhatsApp Business",
    kanal: "WhatsApp" as const,
    status: "Готово к подключению",
    webhookPath: "/api/webhooks/whatsapp",
    note: "Основной канал для быстрых follow-up сценариев.",
  },
  {
    kod: "kaspi-import",
    title: "Импорт Kaspi",
    kanal: "Kaspi" as const,
    status: "Ручной импорт",
    webhookPath: "/api/imports/kaspi",
    note: "Первый этап через ручную загрузку данных.",
  },
];

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const [
    customersCount,
    ordersCount,
    integrCount,
    napominkiCount,
    kasaniyaCount,
    obrasheniyaCount,
  ] = await Promise.all([
    prisma.customer.count({ where: { userId: user.id, isArchived: false } }),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.integrationConnection.count({ where: { userId: user.id } }),
    prisma.followUpTask.count({ where: { userId: user.id } }),
    prisma.customerTouchpoint.count({ where: { userId: user.id } }),
    prisma.supportTicket.count({ where: { userId: user.id } }),
  ]);

  if (customersCount === 0 && ordersCount === 0) {
    const customerA = await prisma.customer.create({
      data: {
        userId: user.id,
        name: "Aruzhan S.",
        phone: "+7 777 120 88 41",
        source: "Instagram",
        preferredContact: "Instagram",
        city: "Алматы",
        segment: "Постоянный",
        vip: true,
        tags: ["repeat", "direct"],
        note: "Пишет быстро, любит подтверждение заказа в Direct.",
      },
    });

    const customerB = await prisma.customer.create({
      data: {
        userId: user.id,
        name: "Miras K.",
        phone: "+7 705 443 19 20",
        source: "WhatsApp",
        preferredContact: "WhatsApp",
        city: "Астана",
        segment: "Теплый",
        tags: ["delivery"],
        note: "Чаще всего оформляет доставку домой.",
      },
    });

    await prisma.order.createMany({
      data: [
        {
          userId: user.id,
          customerId: customerA.id,
          publicId: "SF-1042",
          channel: "Instagram",
          item: "Льняной комплект / Sand",
          amount: 48000,
          status: "PAID",
          shipping: "Готов к отправке",
          risk: "Низкий",
          note: "Клиент попросил предупредить перед передачей курьеру.",
        },
        {
          userId: user.id,
          customerId: customerB.id,
          publicId: "SF-1041",
          channel: "WhatsApp",
          item: "Детская куртка / Navy",
          amount: 31500,
          status: "PENDING_PAYMENT",
          shipping: "Ждет оплату",
          risk: "Средний",
          note: "Нужно мягко дожать оплату до вечера.",
        },
      ],
    });
  }

  if (integrCount === 0) {
    await prisma.integrationConnection.createMany({
      data: bazaIntegracii.map((item) => ({
        userId: user.id,
        ...item,
        isEnabled: false,
      })),
    });
  }

  if (napominkiCount === 0) {
    const pervyiKlient = await prisma.customer.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });

    if (pervyiKlient) {
      const dueAt = new Date();
      dueAt.setDate(dueAt.getDate() + 1);
      dueAt.setHours(12, 0, 0, 0);

      await prisma.followUpTask.create({
        data: {
          userId: user.id,
          customerId: pervyiKlient.id,
          title: "Подтвердить оплату и отправку",
          note: "Напомнить клиенту о следующем шаге и предложить удобное окно доставки.",
          kanal: "WhatsApp",
          dueAt,
        },
      });
    }
  }

  if (kasaniyaCount === 0) {
    const klient = await prisma.customer.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });

    if (klient) {
      await prisma.customerTouchpoint.create({
        data: {
          userId: user.id,
          customerId: klient.id,
          title: "Первое касание после заказа",
          note: "Подтвердили состав заказа и проверили удобный канал связи.",
          kanal: klient.preferredContact,
          direction: "outgoing",
          source: "manual",
        },
      });
    }
  }

  if (obrasheniyaCount === 0) {
    const order = await prisma.order.findFirst({
      where: { userId: user.id },
      include: {
        customer: {
          select: { id: true, name: true, phone: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const currentCount = await prisma.supportTicket.count({ where: { userId: user.id } });

    await prisma.supportTicket.create({
      data: {
        publicId: `REQ-${1001 + currentCount}`,
        userId: user.id,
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

  await ensureInboxThreadsForStore(user.id);

  const [customers, orders, integracii, napominki, kasaniya, obrasheniya, inboxThreads, teamMembers, auditLogs] =
    await Promise.all([
    prisma.customer.findMany({
      where: { userId: user.id, isArchived: false },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      include: { customer: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.integrationConnection.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.followUpTask.findMany({
      where: { userId: user.id },
      include: {
        customer: { select: { id: true, name: true } },
        order: { select: { publicId: true } },
      },
      orderBy: [{ done: "asc" }, { dueAt: "asc" }],
    }),
    prisma.customerTouchpoint.findMany({
      where: { userId: user.id },
      include: {
        customer: { select: { id: true, name: true } },
        order: { select: { publicId: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supportTicket.findMany({
      where: { userId: user.id },
      include: {
        customer: { select: { id: true, name: true } },
        order: { select: { publicId: true } },
        replies: { orderBy: { createdAt: "asc" } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.inboxThread.findMany({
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
    }),
    user.role === "ADMIN"
      ? prisma.teamMember.findMany({
          where: { ownerId: user.id },
          orderBy: [{ role: "asc" }, { createdAt: "asc" }],
        })
      : Promise.resolve([]),
    listAuditLogsForStore(user.id),
  ]);

  const serializedCustomers = customers.map(serializeCustomer);
  const serializedOrders = orders.map(serializeOrder);
  const analytics = buildAnalyticsSnapshot({
    orders: serializedOrders,
    customers: serializedCustomers,
    profitMarginPercent: user.profitMarginPercent,
    monthlyProfitGoal: user.monthlyProfitGoal,
  });

  return NextResponse.json({
    user,
    customers: serializedCustomers,
    orders: serializedOrders,
    analytics,
    integracii: integracii.map(serializeIntegraciya),
    napominki: napominki.map(serializeNapominka),
    kasaniya: kasaniya.map(serializeKasanie),
    obrasheniya: obrasheniya.map(serializeObrashenie),
    inboxThreads: inboxThreads.map(serializeInboxThread),
    teamMembers: teamMembers.map(serializeTeamMember),
    auditLogs: auditLogs.map(serializeAuditLog),
  });
}
