import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildAnalyticsSnapshot } from "@/lib/senim-data";
import { serializeCustomer, serializeOrder } from "@/lib/senim-serializers";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  const [customers, orders] = await Promise.all([
    prisma.customer.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const analytics = buildAnalyticsSnapshot({
    customers: customers.map(serializeCustomer),
    orders: orders.map(serializeOrder),
    profitMarginPercent: user.profitMarginPercent,
    monthlyProfitGoal: user.monthlyProfitGoal,
  });

  return NextResponse.json({ analytics });
}
