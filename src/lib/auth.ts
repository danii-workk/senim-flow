import crypto from "node:crypto";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "senim_session";
const SESSION_SECRET =
  process.env.SENIM_SESSION_SECRET ?? "senim-flow-dev-secret-change-me";
const DEMO_EMAIL = process.env.SENIM_ADMIN_EMAIL ?? "founder@senimflow.kz";
const DEMO_PASSWORD = process.env.SENIM_ADMIN_PASSWORD ?? "SenimFlow2026!";

type SessionPayload = {
  storeId: string;
  actorId: string;
  actorType: "user" | "team";
  issuedAt: number;
};

export type SessionUser = {
  id: string;
  actorId: string;
  actorName: string;
  actorType: "user" | "team";
  email: string;
  storeName: string;
  role: UserRole;
  profitMarginPercent: number;
  monthlyProfitGoal: number;
};

function sign(payload: string) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
}

export function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function getSessionCookieName() {
  return SESSION_COOKIE;
}

export function getDemoEmail() {
  return DEMO_EMAIL;
}

export function validateCredentialInput(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  if (!normalizedEmail || !normalizedPassword) {
    return { ok: false as const, message: "Введите email и пароль." };
  }

  if (normalizedEmail.length > 120 || normalizedPassword.length > 120) {
    return { ok: false as const, message: "Слишком длинный email или пароль." };
  }

  const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  if (!emailPattern.test(normalizedEmail)) {
    return { ok: false as const, message: "Некорректный email." };
  }

  return {
    ok: true as const,
    normalizedEmail,
    normalizedPassword,
  };
}

function mapOwnerSession(user: {
  id: string;
  email: string;
  storeName: string;
  role: UserRole;
  profitMarginPercent: number;
  monthlyProfitGoal: number;
}) {
  return {
    id: user.id,
    actorId: user.id,
    actorName: user.storeName,
    actorType: "user" as const,
    email: user.email,
    storeName: user.storeName,
    role: user.role,
    profitMarginPercent: user.profitMarginPercent,
    monthlyProfitGoal: user.monthlyProfitGoal,
  };
}

function mapTeamSession(member: {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  owner: {
    id: string;
    storeName: string;
    profitMarginPercent: number;
    monthlyProfitGoal: number;
  };
}) {
  return {
    id: member.owner.id,
    actorId: member.id,
    actorName: member.name,
    actorType: "team" as const,
    email: member.email,
    storeName: member.owner.storeName,
    role: member.role,
    profitMarginPercent: member.owner.profitMarginPercent,
    monthlyProfitGoal: member.owner.monthlyProfitGoal,
  };
}

export async function verifyCredentialsInDb(email: string, password: string) {
  const passwordHash = hashPassword(password);

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      storeName: true,
      role: true,
      profitMarginPercent: true,
      monthlyProfitGoal: true,
      passwordHash: true,
    },
  });

  if (user && safeEqual(user.passwordHash, passwordHash)) {
    return mapOwnerSession(user);
  }

  const teamMember = await prisma.teamMember.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      owner: {
        select: {
          id: true,
          storeName: true,
          profitMarginPercent: true,
          monthlyProfitGoal: true,
        },
      },
    },
  });

  if (!teamMember || !safeEqual(teamMember.passwordHash, passwordHash)) {
    return null;
  }

  return mapTeamSession(teamMember);
}

export async function getSessionUserFromToken(token?: string | null): Promise<SessionUser | null> {
  const session = parseSessionToken(token);
  if (!session) return null;

  if (session.actorType === "user") {
    const user = await prisma.user.findUnique({
      where: { id: session.actorId },
      select: {
        id: true,
        email: true,
        storeName: true,
        role: true,
        profitMarginPercent: true,
        monthlyProfitGoal: true,
      },
    });

    if (!user || user.id !== session.storeId) return null;
    return mapOwnerSession(user);
  }

  const member = await prisma.teamMember.findUnique({
    where: { id: session.actorId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      owner: {
        select: {
          id: true,
          storeName: true,
          profitMarginPercent: true,
          monthlyProfitGoal: true,
        },
      },
    },
  });

  if (!member || member.owner.id !== session.storeId) return null;
  return mapTeamSession(member);
}

export function createSessionToken(user: SessionUser) {
  const payload: SessionPayload = {
    storeId: user.id,
    actorId: user.actorId,
    actorType: user.actorType,
    issuedAt: Date.now(),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function parseSessionToken(token?: string | null): SessionPayload | null {
  if (!token) return null;

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;
  if (!safeEqual(signature, sign(encodedPayload))) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as SessionPayload;

    if (!payload.storeId || !payload.actorId || !payload.actorType) return null;
    if (typeof payload.issuedAt !== "number") return null;
    return payload;
  } catch {
    return null;
  }
}

export function verifyCredentials(email: string, password: string) {
  return safeEqual(email, DEMO_EMAIL.toLowerCase()) && safeEqual(password, DEMO_PASSWORD);
}
