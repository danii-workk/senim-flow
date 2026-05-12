import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { canManageIntegrations } from "@/lib/senim-access";
import { prisma } from "@/lib/prisma";
import { serializeIntegraciya } from "@/lib/senim-serializers";

const demoIntegrations = [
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

type IntegrationBody = {
  id?: string;
  accountLabel?: string;
  note?: string;
  isEnabled?: boolean;
};

async function getAuthUser() {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  return getSessionUserFromToken(token);
}

async function ensureIntegrations(userId: string) {
  const count = await prisma.integrationConnection.count({ where: { userId } });
  if (count > 0) return;

  await prisma.integrationConnection.createMany({
    data: demoIntegrations.map((item) => ({
      userId,
      ...item,
      isEnabled: false,
    })),
  });
}

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  await ensureIntegrations(user.id);

  const integracii = await prisma.integrationConnection.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    integracii: integracii.map(serializeIntegraciya),
  });
}

export async function PATCH(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canManageIntegrations(user.role)) {
    return NextResponse.json(
      { error: "У этой роли нет прав на изменение интеграций." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as IntegrationBody | null;
  const id = body?.id?.trim() ?? "";

  if (!id) {
    return NextResponse.json({ error: "Не найден id интеграции." }, { status: 400 });
  }

  const current = await prisma.integrationConnection.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!current || current.userId !== user.id) {
    return NextResponse.json({ error: "Интеграция не найдена." }, { status: 404 });
  }

  const isEnabled = Boolean(body?.isEnabled);
  const integraciya = await prisma.integrationConnection.update({
    where: { id },
    data: {
      accountLabel: body?.accountLabel?.trim() || null,
      note: body?.note?.trim() || null,
      isEnabled,
      status: isEnabled ? "Активно" : "Подготовка",
      lastSyncAt: isEnabled ? new Date() : null,
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "integrations",
    action: isEnabled ? "enabled" : "disabled",
    entityType: "integration",
    entityId: integraciya.id,
    entityLabel: integraciya.title,
    summary: isEnabled
      ? `Включена интеграция ${integraciya.title}.`
      : `Отключена интеграция ${integraciya.title}.`,
  });

  return NextResponse.json(serializeIntegraciya(integraciya));
}
