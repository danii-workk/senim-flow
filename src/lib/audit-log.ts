import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";

type AuditActor = {
  actorId?: string | null;
  actorType: "user" | "team" | "system";
  actorName: string;
  actorRole?: SessionUser["role"] | null;
};

type AuditLogInput = {
  userId: string;
  scope:
    | "orders"
    | "customers"
    | "team"
    | "support"
    | "inbox"
    | "settings"
    | "followups"
    | "touchpoints"
    | "integrations";
  action:
    | "created"
    | "updated"
    | "deleted"
    | "replied"
    | "changed_status"
    | "enabled"
    | "disabled"
    | "completed"
    | "intake";
  entityType: string;
  entityId?: string | null;
  entityLabel?: string | null;
  summary: string;
  actor: AuditActor;
};

export function getAuditActorFromSession(user: SessionUser): AuditActor {
  return {
    actorId: user.actorId,
    actorType: user.actorType,
    actorName: user.actorName,
    actorRole: user.role,
  };
}

export function getSystemAuditActor(actorName: string): AuditActor {
  return {
    actorType: "system",
    actorName,
    actorRole: null,
  };
}

export async function writeAuditLog(input: AuditLogInput) {
  return prisma.auditLog.create({
    data: {
      userId: input.userId,
      actorId: input.actor.actorId ?? null,
      actorType: input.actor.actorType,
      actorName: input.actor.actorName,
      actorRole: input.actor.actorRole ?? null,
      scope: input.scope,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      entityLabel: input.entityLabel ?? null,
      summary: input.summary,
    },
  });
}

export async function listAuditLogsForStore(userId: string, limit = 40) {
  return prisma.auditLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
