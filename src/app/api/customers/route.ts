import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { canDeleteCustomers } from "@/lib/senim-access";
import { deleteCustomerFromStore, type CustomerDeleteSummary } from "@/lib/customer-delete";
import { channelFromUi } from "@/lib/senim-db";
import { prisma } from "@/lib/prisma";
import { CustomerSegment, parseTags } from "@/lib/senim-data";
import { serializeCustomer } from "@/lib/senim-serializers";

type CustomerBody = {
  id?: string;
  name?: string;
  phone?: string;
  source?: string;
  preferredContact?: string;
  city?: string;
  segment?: CustomerSegment;
  vip?: boolean;
  tags?: string[] | string;
  note?: string;
};

function normalizeTags(tags?: string[] | string) {
  if (Array.isArray(tags)) {
    return tags.map((tag) => tag.trim()).filter(Boolean);
  }

  if (typeof tags === "string") {
    return parseTags(tags);
  }

  return [];
}

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  return getSessionUserFromToken(token);
}

export async function POST(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json()) as CustomerBody;
  const name = body.name?.trim() ?? "";

  if (!name) {
    return NextResponse.json({ error: "Имя клиента обязательно." }, { status: 400 });
  }

  const customer = await prisma.customer.create({
    data: {
      userId: user.id,
      name,
      isArchived: false,
      phone: body.phone?.trim() || null,
      source: channelFromUi(body.source ?? "Instagram"),
      preferredContact: channelFromUi(body.preferredContact ?? body.source ?? "Instagram"),
      city: body.city?.trim() || null,
      segment: body.segment?.trim() || "Новый",
      vip: Boolean(body.vip),
      tags: normalizeTags(body.tags),
      note: body.note?.trim() || null,
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "customers",
    action: "created",
    entityType: "customer",
    entityId: customer.id,
    entityLabel: customer.name,
    summary: `Создан клиент ${customer.name}.`,
  });

  return NextResponse.json(serializeCustomer(customer));
}

export async function GET(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("query") ?? "").trim();
  const source = url.searchParams.get("source") ?? "Все";

  const customers = await prisma.customer.findMany({
    where: {
      userId: user.id,
      isArchived: false,
      ...(source !== "Все" ? { source: channelFromUi(source) } : {}),
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { phone: { contains: query, mode: "insensitive" } },
              { note: { contains: query, mode: "insensitive" } },
              { city: { contains: query, mode: "insensitive" } },
              { segment: { contains: query, mode: "insensitive" } },
              { tags: { has: query } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    customers: customers.map(serializeCustomer),
  });
}

export async function PATCH(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json()) as CustomerBody;
  const id = body.id?.trim() ?? "";
  const name = body.name?.trim() ?? "";

  if (!id) {
    return NextResponse.json({ error: "Не найден id клиента." }, { status: 400 });
  }

  if (!name) {
    return NextResponse.json({ error: "Имя клиента обязательно." }, { status: 400 });
  }

  const existingCustomer = await prisma.customer.findUnique({
    where: { id },
    select: { id: true, userId: true, isArchived: true },
  });

  if (!existingCustomer || existingCustomer.userId !== user.id || existingCustomer.isArchived) {
    return NextResponse.json({ error: "Клиент не найден." }, { status: 404 });
  }

  const customer = await prisma.customer.update({
    where: { id },
    data: {
      name,
      phone: body.phone?.trim() || null,
      source: channelFromUi(body.source ?? "Instagram"),
      preferredContact: channelFromUi(body.preferredContact ?? body.source ?? "Instagram"),
      city: body.city?.trim() || null,
      segment: body.segment?.trim() || "Новый",
      vip: Boolean(body.vip),
      tags: normalizeTags(body.tags),
      note: body.note?.trim() || null,
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "customers",
    action: "updated",
    entityType: "customer",
    entityId: customer.id,
    entityLabel: customer.name,
    summary: `Обновлен профиль клиента ${customer.name}.`,
  });

  return NextResponse.json(serializeCustomer(customer));
}

export async function DELETE(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canDeleteCustomers(user.role)) {
    return NextResponse.json(
      { error: "У этой роли нет прав на удаление клиентов." },
      { status: 403 },
    );
  }

  const url = new URL(request.url);
  const id = (url.searchParams.get("id") ?? "").trim();

  if (!id) {
    return NextResponse.json({ error: "Не найден id клиента." }, { status: 400 });
  }

  const result = await deleteCustomerFromStore(user.id, id);
  if (!result) {
    return NextResponse.json({ error: "Клиент не найден." }, { status: 404 });
  }

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "customers",
    action: "deleted",
    entityType: "customer",
    entityId: result.id,
    entityLabel: id,
    summary: `Клиент удален из базы. Отвязано заказов: ${result.detachedOrders}, обращений: ${result.detachedTickets}.`,
  });

  return NextResponse.json<CustomerDeleteSummary>(result);
}
