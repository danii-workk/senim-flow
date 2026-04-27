import { InboxItem, InboxPriority, InboxSnapshot, Napominka, Obrashenie, Order } from "@/lib/senim-data";

type BuildInboxParams = {
  orders: Order[];
  followUps: Napominka[];
  obrasheniya: Obrashenie[];
  now?: Date;
};

function priorityWeight(priority: InboxPriority) {
  if (priority === "high") return 3;
  if (priority === "medium") return 2;
  return 1;
}

function ticketPriorityToInbox(priority: Obrashenie["priority"]): InboxPriority {
  if (priority === "Высокий") return "high";
  if (priority === "Средний") return "medium";
  return "low";
}

export function buildInboxSnapshot(params: BuildInboxParams): InboxSnapshot {
  const now = params.now ?? new Date();

  const ticketItems: InboxItem[] = params.obrasheniya
    .filter((item) => item.status !== "Решено")
    .map((item) => ({
      id: item.id,
      kind: "ticket",
      priority: ticketPriorityToInbox(item.priority),
      title: item.subject,
      subtitle: item.message,
      statusLabel: item.status,
      customer: item.customer ?? item.contactName,
      orderId: item.order,
      createdAt: item.createdAt,
      note: item.internalNote,
      actionLabel: item.status === "Новое" ? "Взять в работу" : "Закрыть тикет",
      actionKind: item.status === "Новое" ? "ticket_in_progress" : "ticket_resolved",
    }));

  const followUpItems: InboxItem[] = params.followUps
    .filter((item) => !item.done)
    .map((item) => {
      const dueAt = new Date(item.dueAt);
      const isOverdue = dueAt.getTime() <= now.getTime();

      return {
        id: item.id,
        kind: "followup",
        priority: isOverdue ? "high" : "medium",
        title: item.title,
        subtitle: item.note || "Напоминание без дополнительного комментария.",
        statusLabel: isOverdue ? "Просрочено" : "Ждет выполнения",
        customer: item.customer,
        orderId: item.order,
        createdAt: item.dueAt,
        note: item.note,
        actionLabel: "Отметить готовым",
        actionKind: "followup_done",
      };
    });

  const paymentItems: InboxItem[] = params.orders
    .filter((item) => item.status === "Ожидает оплату")
    .map((item) => ({
      id: item.id,
      kind: "payment",
      priority: item.risk === "Высокий" || item.amount >= 30000 ? "high" : "medium",
      title: `Дожать оплату по заказу ${item.id}`,
      subtitle: item.item,
      statusLabel: item.status,
      customer: item.customer,
      orderId: item.id,
      amount: item.amount,
      createdAt: item.createdAt,
      note: item.note,
      actionLabel: "Отметить оплачено",
      actionKind: "payment_received",
    }));

  const returnItems: InboxItem[] = params.orders
    .filter((item) => item.status === "Возврат")
    .map((item) => ({
      id: item.id,
      kind: "return",
      priority: "high",
      title: `Разобрать возврат ${item.id}`,
      subtitle: item.item,
      statusLabel: item.status,
      customer: item.customer,
      orderId: item.id,
      amount: item.amount,
      createdAt: item.createdAt,
      note: item.note,
    }));

  const items = [...ticketItems, ...followUpItems, ...paymentItems, ...returnItems].sort(
    (left, right) =>
      priorityWeight(right.priority) - priorityWeight(left.priority) ||
      new Date(right.createdAt ?? 0).getTime() - new Date(left.createdAt ?? 0).getTime(),
  );

  return {
    total: items.length,
    high: items.filter((item) => item.priority === "high").length,
    overdue: followUpItems.filter((item) => item.statusLabel === "Просрочено").length,
    tickets: ticketItems.length,
    items,
  };
}
