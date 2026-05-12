import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import {
  getSessionCookieName,
  getSessionUserFromToken,
  hashPassword,
  validateCredentialInput,
} from "@/lib/auth";
import { getAuditActorFromSession, writeAuditLog } from "@/lib/audit-log";
import { canManageTeam } from "@/lib/senim-access";
import { prisma } from "@/lib/prisma";
import { serializeTeamMember } from "@/lib/senim-serializers";

type TeamBody = {
  id?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  password?: string;
};

function isAllowedRole(role?: UserRole): role is "MANAGER" | "SELLER" {
  return role === "MANAGER" || role === "SELLER";
}

async function getAuthUser() {
  const token = (await cookies()).get(getSessionCookieName())?.value;
  return getSessionUserFromToken(token);
}

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canManageTeam(user.role)) {
    return NextResponse.json({ error: "Нет прав на просмотр команды." }, { status: 403 });
  }

  const members = await prisma.teamMember.findMany({
    where: { ownerId: user.id },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    teamMembers: members.map(serializeTeamMember),
  });
}

export async function POST(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canManageTeam(user.role)) {
    return NextResponse.json({ error: "Нет прав на управление командой." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as TeamBody | null;
  const name = body?.name?.trim() ?? "";
  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password?.trim() ?? "";
  const role = body?.role;

  if (!name || !email || !password || !isAllowedRole(role)) {
    return NextResponse.json(
      { error: "Нужны имя, email, пароль и роль manager/seller." },
      { status: 400 },
    );
  }

  const validation = validateCredentialInput(email, password);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.message }, { status: 400 });
  }

  const exists = await prisma.teamMember.findUnique({
    where: { email: validation.normalizedEmail },
    select: { id: true },
  });

  if (exists) {
    return NextResponse.json({ error: "Пользователь с таким email уже есть." }, { status: 409 });
  }

  const member = await prisma.teamMember.create({
    data: {
      ownerId: user.id,
      name,
      email: validation.normalizedEmail,
      role,
      passwordHash: hashPassword(validation.normalizedPassword),
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "team",
    action: "created",
    entityType: "team_member",
    entityId: member.id,
    entityLabel: member.email,
    summary: `Добавлен участник команды ${member.name} (${member.role}).`,
  });

  return NextResponse.json({
    teamMember: serializeTeamMember(member),
  });
}

export async function PATCH(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canManageTeam(user.role)) {
    return NextResponse.json({ error: "Нет прав на управление командой." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as TeamBody | null;
  const id = body?.id?.trim() ?? "";
  const name = body?.name?.trim() ?? "";
  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password?.trim() ?? "";
  const role = body?.role;

  if (!id || !name || !email || !isAllowedRole(role)) {
    return NextResponse.json(
      { error: "Нужны id, имя, email и роль manager/seller." },
      { status: 400 },
    );
  }

  const current = await prisma.teamMember.findFirst({
    where: {
      id,
      ownerId: user.id,
    },
    select: { id: true },
  });

  if (!current) {
    return NextResponse.json({ error: "Участник команды не найден." }, { status: 404 });
  }

  if (password) {
    const validation = validateCredentialInput(email, password);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.message }, { status: 400 });
    }
  } else {
    const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    if (!emailPattern.test(email)) {
      return NextResponse.json({ error: "Некорректный email." }, { status: 400 });
    }
  }

  const member = await prisma.teamMember.update({
    where: { id },
    data: {
      name,
      email,
      role,
      ...(password ? { passwordHash: hashPassword(password) } : {}),
    },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "team",
    action: "updated",
    entityType: "team_member",
    entityId: member.id,
    entityLabel: member.email,
    summary: `Обновлен профиль участника ${member.name}.`,
  });

  return NextResponse.json({
    teamMember: serializeTeamMember(member),
  });
}

export async function DELETE(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
  }

  if (!canManageTeam(user.role)) {
    return NextResponse.json({ error: "Нет прав на управление командой." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";

  if (!id) {
    return NextResponse.json({ error: "Нужен id участника." }, { status: 400 });
  }

  const current = await prisma.teamMember.findFirst({
    where: {
      id,
      ownerId: user.id,
    },
    select: { id: true },
  });

  if (!current) {
    return NextResponse.json({ error: "Участник команды не найден." }, { status: 404 });
  }

  await prisma.teamMember.delete({
    where: { id },
  });

  await writeAuditLog({
    userId: user.id,
    actor: getAuditActorFromSession(user),
    scope: "team",
    action: "deleted",
    entityType: "team_member",
    entityId: id,
    entityLabel: id,
    summary: "Удален участник команды.",
  });

  return NextResponse.json({ ok: true, id });
}
