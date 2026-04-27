import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeObrashenie } from "@/lib/senim-serializers";

type TicketLookupBody = {
  requestId?: string;
  phone?: string;
};

function normPhone(value: string) {
  return value.replace(/\D/g, "");
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as TicketLookupBody | null;
  const requestId = body?.requestId?.trim() ?? "";
  const phone = body?.phone?.trim() ?? "";

  if (!requestId || !phone) {
    return NextResponse.json(
      { error: "Укажите номер обращения и телефон." },
      { status: 400 },
    );
  }

  const obrashenie = await prisma.supportTicket.findUnique({
    where: { publicId: requestId },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
      order: {
        select: {
          publicId: true,
        },
      },
      user: {
        select: {
          storeName: true,
        },
      },
      replies: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!obrashenie) {
    return NextResponse.json({ error: "Обращение не найдено." }, { status: 404 });
  }

  const knownPhones = [
    obrashenie.contactPhone ?? "",
    obrashenie.customer?.phone ?? "",
  ]
    .map(normPhone)
    .filter(Boolean);

  if (!knownPhones.includes(normPhone(phone))) {
    return NextResponse.json(
      { error: "Телефон не совпадает с данными обращения." },
      { status: 403 },
    );
  }

  const serialized = serializeObrashenie(obrashenie);

  return NextResponse.json({
    store: {
      name: obrashenie.user.storeName,
    },
    obrashenie: {
      ...serialized,
      internalNote: "",
    },
  });
}
