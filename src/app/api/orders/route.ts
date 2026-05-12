import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { channelFromUi, orderStatusFromUi } from "@/lib/senim-db";
import { prisma } from "@/lib/prisma";
import {
  OrderStatus as UiOrderStatus,
  getRiskFromStatus,
  getShippingFromStatus,
} from "@/lib/senim-data";
import { serializeOrder } from "@/lib/senim-serializers";

type OrderBody = {
  id?: string;
  customer?: string;
  channel?: string;
  item?: string;
  amount?: number;
  status?: string;
  note?: string;
};

async function findOrCreateCustomer(userId: string, customerName: string, channel: string) {
  const normName = customerName.trim();

  let customer = await prisma.customer.findFirst({
    where: { userId, name: normName },
  });

  if (!customer) {
    customer = await prisma.customer.create({
      data: {
        userId,
        name: normName,
        source: channelFromUi(channel),
        preferredContact: channelFromUi(channel),
        segment: "Новый",
        tags: ["auto-created"],
        note: "Добавлен автоматически из заказа.",
      },
    });
  }

  return customer;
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

  const body = (await request.json()) as OrderBody;
  const customerName = body.customer?.trim() ?? "";
  const item = body.item?.trim() ?? "";
  const amount = Number(body.amount);
  const uiStatus = (body.status ?? "Новый") as UiOrderStatus;
  const channel = body.channel ?? "Instagram";
  const note = body.note?.trim() ?? "";

  if (!customerName || !item || !Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Некорректные данные заказа." }, { status: 400 });
  }

  const customer = await findOrCreateCustomer(user.id, customerName, channel);
  const currentCount = await prisma.order.count({ where: { userId: user.id } });

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      customerId: customer.id,
      publicId: `SF-${1043 + currentCount}`,
      channel: channelFromUi(channel),
      item,
      amount,
      status: orderStatusFromUi(uiStatus),
      shipping: getShippingFromStatus(uiStatus),
      risk: getRiskFromStatus(uiStatus),
      note: note || null,
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "orders",
    action: "created",
    entityType: "order",
    entityId: order.id,
    entityLabel: order.publicId,
    summary: `Создан заказ ${order.publicId} для ${order.customer?.name ?? customerName}.`,
  });

  return NextResponse.json(serializeOrder(order));
}

export async function GET(request: Request) {
  const user = await getAuthUser();

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("query") ?? "").trim();
  const status = url.searchParams.get("status") ?? "Все";
  const channel = url.searchParams.get("channel") ?? "Все";
  const sort = url.searchParams.get("sort") ?? "newest";

  const orders = await prisma.order.findMany({
    where: {
      userId: user.id,
      ...(status !== "Все" ? { status: orderStatusFromUi(status) } : {}),
      ...(channel !== "Все" ? { channel: channelFromUi(channel) } : {}),
      ...(query
        ? {
            OR: [
              { publicId: { contains: query, mode: "insensitive" } },
              { item: { contains: query, mode: "insensitive" } },
              { note: { contains: query, mode: "insensitive" } },
              { customer: { is: { name: { contains: query, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  const mapped = orders.map(serializeOrder);
  mapped.sort((a, b) => {
    if (sort === "amount_desc") return b.amount - a.amount;
    if (sort === "amount_asc") return a.amount - b.amount;
    const aTime = new Date(a.createdAt ?? 0).getTime();
    const bTime = new Date(b.createdAt ?? 0).getTime();
    return sort === "oldest" ? aTime - bTime : bTime - aTime;
  });

  return NextResponse.json({ orders: mapped });
}

export async function PATCH(request: Request) {
  const user = await getAuthUser();

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const body = (await request.json()) as OrderBody;
  const publicId = body.id ?? "";
  const uiStatus = (body.status ?? "Новый") as UiOrderStatus;

  const existingOrder = await prisma.order.findUnique({
    where: { publicId },
    select: {
      id: true,
      customerId: true,
      userId: true,
      channel: true,
    },
  });

  if (!existingOrder || existingOrder.userId !== user.id) {
    return NextResponse.json({ error: "Заказ не найден." }, { status: 404 });
  }

  const channel = body.channel ?? existingOrder.channel;
  let customerId = existingOrder.customerId;
  const customerName = body.customer?.trim();

  if (customerName) {
    const customer = await findOrCreateCustomer(user.id, customerName, channel);
    customerId = customer.id;
  }

  const order = await prisma.order.update({
    where: { publicId },
    data: {
      customerId,
      channel: channelFromUi(channel),
      item: body.item?.trim() ?? undefined,
      amount: Number.isFinite(Number(body.amount)) ? Number(body.amount) : undefined,
      status: orderStatusFromUi(uiStatus),
      shipping: getShippingFromStatus(uiStatus),
      risk: getRiskFromStatus(uiStatus),
      note: typeof body.note === "string" ? body.note.trim() || null : undefined,
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "orders",
    action: body?.status && !body?.item && body?.amount == null ? "changed_status" : "updated",
    entityType: "order",
    entityId: order.id,
    entityLabel: order.publicId,
    summary: `Обновлен заказ ${order.publicId}. Текущий статус: ${order.status}.`,
  });

  return NextResponse.json(serializeOrder(order));
}

export async function DELETE(request: Request) {
  const user = await getAuthUser();

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const url = new URL(request.url);
  const publicId = url.searchParams.get("id") ?? "";

  const existingOrder = await prisma.order.findUnique({
    where: { publicId },
    select: { userId: true },
  });

  if (!existingOrder || existingOrder.userId !== user.id) {
    return NextResponse.json({ error: "Заказ не найден." }, { status: 404 });
  }

  await prisma.order.delete({
    where: { publicId },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "orders",
    action: "deleted",
    entityType: "order",
    entityId: publicId,
    entityLabel: publicId,
    summary: `Удален заказ ${publicId}.`,
  });

  return NextResponse.json({ ok: true, id: publicId });
}
