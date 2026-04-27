import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getVisibleInboxRoles } from "@/lib/senim-access";

export async function ensureInboxThreadsForStore(userId: string) {
  const count = await prisma.inboxThread.count({ where: { userId } });
  if (count > 0) return;

  const customers = await prisma.customer.findMany({
    where: { userId, isArchived: false },
    orderBy: { createdAt: "asc" },
    take: 3,
  });

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    take: 3,
  });

  if (customers.length === 0) return;

  const firstCustomer = customers[0];
  const secondCustomer = customers[1] ?? customers[0];
  const firstOrder = orders[0];
  const secondOrder = orders[1] ?? orders[0];

  await prisma.inboxThread.create({
    data: {
      userId,
      customerId: firstCustomer.id,
      orderId: firstOrder?.id,
      subject: "Instagram Direct: клиент просит подтвердить отправку",
      preview: "Когда сможете отправить заказ и будет ли трек-номер?",
      status: "OPEN",
      assignedRole: "SELLER",
      source: "instagram_direct",
      priority: "Средний",
      unreadCount: 2,
      channel: "Instagram",
      messages: {
        create: [
          {
            authorType: "CLIENT",
            authorName: firstCustomer.name,
            body: "Здравствуйте, когда сможете отправить заказ?",
          },
          {
            authorType: "CLIENT",
            authorName: firstCustomer.name,
            body: "И будет ли трек-номер после отправки?",
          },
        ],
      },
    },
  });

  await prisma.inboxThread.create({
    data: {
      userId,
      customerId: secondCustomer.id,
      orderId: secondOrder?.id,
      subject: "WhatsApp: нужна помощь по оплате",
      preview: "Клиент просит повторно отправить реквизиты и подтвердить сумму.",
      status: "WAITING_CLIENT",
      assignedRole: "MANAGER",
      source: "whatsapp_business",
      priority: "Высокий",
      unreadCount: 0,
      channel: "WhatsApp",
      messages: {
        create: [
          {
            authorType: "CLIENT",
            authorName: secondCustomer.name,
            body: "Не вижу реквизиты, можете отправить еще раз?",
          },
          {
            authorType: "TEAM",
            authorName: "Aruzhan Manager",
            body: "Отправили счет повторно и закрепили сумму заказа в диалоге.",
          },
        ],
      },
    },
  });

  await prisma.inboxThread.create({
    data: {
      userId,
      customerId: firstCustomer.id,
      subject: "Kaspi: возврат и уточнение по статусу",
      preview: "Клиент сомневается, нужно ли оформлять новый заказ после возврата.",
      status: "OPEN",
      assignedRole: "ADMIN",
      source: "kaspi_chat",
      priority: "Средний",
      unreadCount: 1,
      channel: "Kaspi",
      messages: {
        create: [
          {
            authorType: "CLIENT",
            authorName: firstCustomer.name,
            body: "Если я делаю возврат, новый заказ оформить отдельно?",
          },
        ],
      },
    },
  });
}

export function getInboxRoleFilter(role: UserRole) {
  return {
    assignedRole: {
      in: getVisibleInboxRoles(role),
    },
  };
}
