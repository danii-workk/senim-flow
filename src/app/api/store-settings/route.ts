import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUserFromToken } from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { canManageSettings } from "@/lib/senim-access";
import { prisma } from "@/lib/prisma";

type StoreSettingsBody = {
  profitMarginPercent?: number;
  monthlyProfitGoal?: number;
};

export async function PATCH(request: Request) {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canManageSettings(user.role)) {
    return NextResponse.json(
      { error: "Смена настроек доступна только admin." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as StoreSettingsBody | null;
  const profitMarginPercent = Number(body?.profitMarginPercent);
  const monthlyProfitGoal = Number(body?.monthlyProfitGoal);

  if (
    !Number.isFinite(profitMarginPercent) ||
    profitMarginPercent < 1 ||
    profitMarginPercent > 95
  ) {
    return NextResponse.json(
      { error: "Маржа должна быть в диапазоне от 1% до 95%." },
      { status: 400 },
    );
  }

  if (!Number.isFinite(monthlyProfitGoal) || monthlyProfitGoal < 0) {
    return NextResponse.json(
      { error: "Цель по прибыли не может быть отрицательной." },
      { status: 400 },
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      profitMarginPercent: Math.round(profitMarginPercent),
      monthlyProfitGoal: Math.round(monthlyProfitGoal),
    },
    select: {
      profitMarginPercent: true,
      monthlyProfitGoal: true,
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "settings",
    action: "updated",
    entityType: "store_settings",
    entityId: user.id,
    entityLabel: user.storeName,
    summary: `Обновлены настройки прибыли: маржа ${updatedUser.profitMarginPercent}% и цель ${updatedUser.monthlyProfitGoal} KZT.`,
  });

  return NextResponse.json(updatedUser);
}
