import type {
  AuditLog as DbAuditLog,
  Customer as DbCustomer,
  CustomerTouchpoint as DbCustomerTouchpoint,
  FollowUpTask as DbFollowUpTask,
  InboxMessage as DbInboxMessage,
  InboxThread as DbInboxThread,
  IntegrationConnection as DbIntegrationConnection,
  Order as DbOrder,
  SupportTicket as DbSupportTicket,
  SupportTicketReply as DbSupportTicketReply,
  TeamMember as DbTeamMember,
} from "@prisma/client";
import { channelToUi, orderStatusToUi } from "@/lib/senim-db";
import {
  AuditLogEntry,
  Customer,
  InboxMessage,
  InboxThread,
  Integraciya,
  Kasanie,
  Napominka,
  Obrashenie,
  Order,
  TeamMemberProfile,
  TicketReply,
  getRiskFromStatus,
  getShippingFromStatus,
} from "@/lib/senim-data";

type OrderWithCustomer = DbOrder & {
  customer?: Pick<DbCustomer, "id" | "name"> | null;
};

type FollowUpWithLinks = DbFollowUpTask & {
  customer?: Pick<DbCustomer, "id" | "name"> | null;
  order?: Pick<DbOrder, "publicId"> | null;
};

type KasanieWithLinks = DbCustomerTouchpoint & {
  customer?: Pick<DbCustomer, "id" | "name"> | null;
  order?: Pick<DbOrder, "publicId"> | null;
};

type TicketWithLinks = DbSupportTicket & {
  customer?: Pick<DbCustomer, "id" | "name"> | null;
  order?: Pick<DbOrder, "publicId"> | null;
  replies?: DbSupportTicketReply[];
};

type InboxThreadWithLinks = DbInboxThread & {
  customer?: Pick<DbCustomer, "id" | "name"> | null;
  order?: Pick<DbOrder, "publicId"> | null;
  messages?: DbInboxMessage[];
};

export function serializeTicketReply(reply: DbSupportTicketReply): TicketReply {
  return {
    id: reply.id,
    authorType: (reply.authorType as TicketReply["authorType"]) ?? "admin",
    message: reply.message,
    createdAt: reply.createdAt.toISOString(),
  };
}

export function serializeCustomer(customer: DbCustomer): Customer {
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone ?? "",
    source: channelToUi(customer.source),
    preferredContact: channelToUi(customer.preferredContact),
    city: customer.city ?? "",
    segment: customer.segment as Customer["segment"],
    vip: customer.vip,
    tags: customer.tags,
    note: customer.note ?? "",
    createdAt: customer.createdAt.toISOString(),
  };
}

export function serializeOrder(order: OrderWithCustomer): Order {
  const uiStatus = orderStatusToUi(order.status);

  return {
    id: order.publicId,
    customerId: order.customerId ?? undefined,
    customer: order.customer?.name ?? "Без имени",
    channel: channelToUi(order.channel),
    item: order.item,
    amount: order.amount,
    status: uiStatus,
    shipping: order.shipping || getShippingFromStatus(uiStatus),
    risk: (order.risk as Order["risk"]) || getRiskFromStatus(uiStatus),
    note: order.note ?? "",
    createdAt: order.createdAt.toISOString(),
  };
}

export function serializeNapominka(napominka: FollowUpWithLinks): Napominka {
  return {
    id: napominka.id,
    title: napominka.title,
    note: napominka.note ?? "",
    kanal: channelToUi(napominka.kanal),
    dueAt: napominka.dueAt.toISOString(),
    done: napominka.done,
    customerId: napominka.customerId ?? undefined,
    customer: napominka.customer?.name ?? undefined,
    orderId: napominka.orderId ?? undefined,
    order: napominka.order?.publicId ?? undefined,
  };
}

export function serializeIntegraciya(integraciya: DbIntegrationConnection): Integraciya {
  return {
    id: integraciya.id,
    kod: integraciya.kod,
    title: integraciya.title,
    kanal: channelToUi(integraciya.kanal),
    status: integraciya.status,
    accountLabel: integraciya.accountLabel ?? "",
    webhookPath: integraciya.webhookPath ?? "",
    note: integraciya.note ?? "",
    isEnabled: integraciya.isEnabled,
    lastSyncAt: integraciya.lastSyncAt?.toISOString(),
  };
}

export function serializeKasanie(kasanie: KasanieWithLinks): Kasanie {
  return {
    id: kasanie.id,
    title: kasanie.title,
    note: kasanie.note ?? "",
    kanal: channelToUi(kasanie.kanal),
    customerId: kasanie.customerId,
    customer: kasanie.customer?.name ?? undefined,
    orderId: kasanie.orderId ?? undefined,
    order: kasanie.order?.publicId ?? undefined,
    direction: kasanie.direction === "incoming" ? "incoming" : "outgoing",
    source: kasanie.source,
    createdAt: kasanie.createdAt.toISOString(),
  };
}

export function serializeObrashenie(obrashenie: TicketWithLinks): Obrashenie {
  return {
    id: obrashenie.id,
    publicId: obrashenie.publicId,
    subject: obrashenie.subject,
    message: obrashenie.message,
    status: (obrashenie.status as Obrashenie["status"]) ?? "Новое",
    priority: (obrashenie.priority as Obrashenie["priority"]) ?? "Средний",
    contactName: obrashenie.contactName,
    contactPhone: obrashenie.contactPhone ?? "",
    contactEmail: obrashenie.contactEmail ?? "",
    source: obrashenie.source,
    internalNote: obrashenie.internalNote ?? "",
    customerId: obrashenie.customerId ?? undefined,
    customer: obrashenie.customer?.name ?? undefined,
    orderId: obrashenie.orderId ?? undefined,
    order: obrashenie.order?.publicId ?? undefined,
    createdAt: obrashenie.createdAt.toISOString(),
    resolvedAt: obrashenie.resolvedAt?.toISOString(),
    replies: (obrashenie.replies ?? []).map(serializeTicketReply),
  };
}

export function serializeInboxMessage(message: DbInboxMessage): InboxMessage {
  return {
    id: message.id,
    authorType: message.authorType,
    authorName: message.authorName ?? "",
    body: message.body,
    createdAt: message.createdAt.toISOString(),
  };
}

export function serializeInboxThread(thread: InboxThreadWithLinks): InboxThread {
  return {
    id: thread.id,
    subject: thread.subject,
    preview: thread.preview ?? "",
    status: thread.status,
    assignedRole: thread.assignedRole,
    source: thread.source,
    priority: (thread.priority as InboxThread["priority"]) ?? "РЎСЂРµРґРЅРёР№",
    unreadCount: thread.unreadCount,
    channel: channelToUi(thread.channel),
    customerId: thread.customerId ?? undefined,
    customer: thread.customer?.name ?? undefined,
    orderId: thread.orderId ?? undefined,
    order: thread.order?.publicId ?? undefined,
    lastMessageAt: thread.lastMessageAt.toISOString(),
    messages: (thread.messages ?? []).map(serializeInboxMessage),
  };
}

export function serializeTeamMember(member: DbTeamMember): TeamMemberProfile {
  return {
    id: member.id,
    email: member.email,
    name: member.name,
    role: member.role,
    createdAt: member.createdAt.toISOString(),
    updatedAt: member.updatedAt.toISOString(),
  };
}

export function serializeAuditLog(log: DbAuditLog): AuditLogEntry {
  return {
    id: log.id,
    scope: log.scope as AuditLogEntry["scope"],
    action: log.action as AuditLogEntry["action"],
    entityType: log.entityType,
    entityId: log.entityId ?? undefined,
    entityLabel: log.entityLabel ?? undefined,
    summary: log.summary,
    actorName: log.actorName,
    actorRole: log.actorRole ?? undefined,
    actorType: (log.actorType as AuditLogEntry["actorType"]) ?? "system",
    createdAt: log.createdAt.toISOString(),
  };
}
