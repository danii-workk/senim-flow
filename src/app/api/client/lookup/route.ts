import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRateLimitKey, takeRateLimit, withRateLimitHeaders } from "@/lib/rate-limit";
import { getRuntimeConfig } from "@/lib/runtime-config";
import { serializeOrder } from "@/lib/senim-serializers";

type LookupBody = {
  orderId?: string;
  phone?: string;
};

function normPhone(value: string) {
  return value.replace(/\D/g, "");
}

export async function POST(request: Request) {
  const runtime = getRuntimeConfig();
  if (runtime.rateLimitEnabled) {
    const lookupLimit = takeRateLimit({
      key: createRateLimitKey(request, "client-lookup"),
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });

    if (!lookupLimit.ok) {
      return withRateLimitHeaders(
        NextResponse.json(
          { error: "Слишком много проверок заказа. Подождите немного и попробуйте снова." },
          { status: 429 },
        ),
        lookupLimit,
      );
    }
  }

  const body = (await request.json().catch(() => null)) as LookupBody | null;
  const orderId = body?.orderId?.trim() ?? "";
  const phone = body?.phone?.trim() ?? "";

  if (!orderId || !phone) {
    return NextResponse.json(
      { error: "Укажи номер заказа и телефон, который использовался при оформлении." },
      { status: 400 },
    );
  }

  const order = await prisma.order.findUnique({
    where: { publicId: orderId },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
          city: true,
        },
      },
      user: {
        select: {
          storeName: true,
        },
      },
    },
  });

  if (!order || !order.customer) {
    return NextResponse.json({ error: "Заказ не найден." }, { status: 404 });
  }

  if (normPhone(order.customer.phone ?? "") !== normPhone(phone)) {
    return NextResponse.json(
      { error: "Телефон не совпадает с данными заказа." },
      { status: 403 },
    );
  }

  return NextResponse.json({
    order: serializeOrder(order),
    customer: {
      name: order.customer.name,
      city: order.customer.city ?? "",
    },
    store: {
      name: order.user.storeName,
    },
  });
}
